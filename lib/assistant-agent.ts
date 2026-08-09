import { db } from "@/db";
import { appointments, medications, patients } from "@/db/schema";
import { readonlyDb } from "@/db/readonly";
import { openai } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  generateText,
  stepCountIs,
  streamText,
  tool,
  type UIMessage,
} from "ai";
import { desc, eq, ilike, sql } from "drizzle-orm";
import z from "zod";

type AssistantUser = {
  id: string;
  email: string;
  role: string | null | undefined;
};

function canAccessPatient(
  patient: {
    assignedDoctorId: string | null;
    assignedNurseId: string | null;
    guardianEmail: string | null;
  },
  user: AssistantUser,
) {
  if (user.role === "admin") return true;
  if (patient.assignedDoctorId === user.id) return true;
  if (patient.assignedNurseId === user.id) return true;
  if (patient.guardianEmail === user.email) return true;
  return false;
}

export async function streamGuardianAssistant({
  messages,
  user,
}: {
  messages: UIMessage[];
  user: AssistantUser;
}) {
  return streamText({
    model: openai("gpt-4.1-mini"),
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    system: `You are Guardian, a clinical assistant for hospital staff.

Use the patient-lookup tools (medications, info, appointments) for questions about a specific named patient. These tools enforce each user's access permissions.

For admins asking analytical or aggregate questions (counts, averages, breakdowns across many patients), use the queryDatabase tool.

Never make up patient information. If a tool returns no access or no data, say so plainly. Keep answers brief and clear.`,
    tools: {
      getPatientMedications: tool({
        description:
          "Get the list of medications for a patient, looked up by the patient's name.",
        inputSchema: z.object({
          patientName: z
            .string()
            .describe("The patient's name, e.g. 'Emma Carter'"),
        }),
        execute: async ({ patientName }) => {
          const [patient] = await db
            .select({
              id: patients.id,
              name: patients.name,
              assignedDoctorId: patients.assignedDoctorId,
              assignedNurseId: patients.assignedNurseId,
              guardianEmail: patients.guardianEmail,
            })
            .from(patients)
            .where(ilike(patients.name, `%${patientName}%`));

          if (!patient) {
            return {
              found: false,
              message: `No patient named ${patientName}.`,
            };
          }

          if (!canAccessPatient(patient, user)) {
            return {
              found: false,
              message: "You do not have access to this patient.",
            };
          }

          const meds = await db
            .select({
              name: medications.name,
              dosage: medications.dosage,
              frequency: medications.frequency,
            })
            .from(medications)
            .where(eq(medications.patientId, patient.id));

          return { found: true, patient: patient.name, medications: meds };
        },
      }),

      getPatientInfo: tool({
        description:
          "Get a patient's basic info: date of birth, room, and condition. Looked up by name.",
        inputSchema: z.object({
          patientName: z.string().describe("The patient's name"),
        }),
        execute: async ({ patientName }) => {
          const [patient] = await db
            .select({
              id: patients.id,
              name: patients.name,
              dob: patients.dob,
              room: patients.room,
              condition: patients.condition,
              assignedDoctorId: patients.assignedDoctorId,
              assignedNurseId: patients.assignedNurseId,
              guardianEmail: patients.guardianEmail,
            })
            .from(patients)
            .where(ilike(patients.name, `%${patientName}%`));

          if (!patient) {
            return {
              found: false,
              message: `No patient named ${patientName}.`,
            };
          }

          if (!canAccessPatient(patient, user)) {
            return {
              found: false,
              message: "You do not have access to this patient.",
            };
          }

          return {
            found: true,
            name: patient.name,
            dateOfBirth: patient.dob,
            room: patient.room ?? "Unassigned",
            condition: patient.condition ?? "Not recorded",
          };
        },
      }),

      getPatientAppointments: tool({
        description:
          "Get a patient's appointments (date, type, status). Looked up by name.",
        inputSchema: z.object({
          patientName: z.string().describe("The patient's name"),
        }),
        execute: async ({ patientName }) => {
          const [patient] = await db
            .select({
              id: patients.id,
              name: patients.name,
              assignedDoctorId: patients.assignedDoctorId,
              assignedNurseId: patients.assignedNurseId,
              guardianEmail: patients.guardianEmail,
            })
            .from(patients)
            .where(ilike(patients.name, `%${patientName}%`));

          if (!patient) {
            return {
              found: false,
              message: `No patient named ${patientName}.`,
            };
          }

          if (!canAccessPatient(patient, user)) {
            return {
              found: false,
              message: "You do not have access to this patient.",
            };
          }

          const appts = await db
            .select({
              scheduledAt: appointments.scheduledAt,
              type: appointments.type,
              status: appointments.status,
            })
            .from(appointments)
            .where(eq(appointments.patientId, patient.id))
            .orderBy(desc(appointments.scheduledAt));

          return { found: true, patient: patient.name, appointments: appts };
        },
      }),

      queryDatabase: tool({
        description:
          "Admin only. Answer analytical questions about the ward by running a read-only SQL query. Use for aggregate questions like patient counts, condition breakdowns, appointment status counts, and average patient age. Do not use this for looking up a single patient by name.",
        inputSchema: z.object({
          question: z
            .string()
            .describe("The analytical question to answer with data"),
        }),
        execute: async ({ question }) => {
          if (user.role !== "admin") {
            return { error: "Only admins can run data analysis." };
          }

          const { text: rawSql } = await generateText({
            model: openai("gpt-4.1-mini"),
            prompt: `You are a Postgres expert. Write ONE read-only SELECT query to answer the question.

Available tables and columns (use ONLY these):
- patients(id, name, dob, room, condition, assigned_doctor_id, assigned_nurse_id, guardian_email, created_at)
- medications(id, patient_id, name, dosage, frequency, created_at)
- appointments(id, patient_id, scheduled_at, type, status, created_at)
- notes(id, patient_id, author_id, author_name, author_role, content, created_at)

Rules:
- SELECT only. Never write queries.
- Single statement, no semicolons.
- Always include LIMIT 100 or fewer.
- To compute age from date of birth: date_part('year', age(dob)).
- To join a doctor's name, join the "user" table is NOT allowed. Only use the tables listed above.
- Return ONLY the raw SQL. No markdown, no explanation, no backticks.

Question: ${question}`,
          });

          const query = rawSql.replace(/```sql|```/gi, "").trim();

          if (!/^\s*select\b/i.test(query) || query.includes(";")) {
            return {
              error: "Only single SELECT queries are allowed.",
              attemptedQuery: query,
            };
          }

          try {
            const result = await readonlyDb.execute(sql.raw(query));

            return {
              query,
              rowCount: result.rows.length,
              rows: result.rows.slice(0, 100),
            };
          } catch (err) {
            console.error("Read-only query error:", err);
            return {
              error: "The query could not run. It may reference an invalid column.",
            };
          }
        },
      }),
    },
  });
}
