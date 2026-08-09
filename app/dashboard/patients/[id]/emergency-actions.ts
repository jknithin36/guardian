"use server";

import { Resend } from "resend";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";
import { db } from "@/db";
import { patients } from "@/db/schema";
import { user } from "@/db/auth-schema";
import { eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmergencyAlert(patientId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "Not authorized." };

  const role = session.user.role;
  if (role !== "nurse" && role !== "doctor" && role !== "admin") {
    return { error: "You do not have permission to send alerts." };
  }

  // Find the patient AND their assigned doctor's details
  const doctor = alias(user, "doctor");
  const [record] = await db
    .select({
      patientName: patients.name,
      condition: patients.condition,
      room: patients.room,
      assignedDoctorId: patients.assignedDoctorId,
      assignedNurseId: patients.assignedNurseId,
      doctorName: doctor.name,
      doctorEmail: doctor.email,
    })
    .from(patients)
    .leftJoin(doctor, eq(patients.assignedDoctorId, doctor.id))
    .where(eq(patients.id, patientId));

  if (!record) return { error: "Patient not found." };

  // Access check: admin, or assigned staff
  const isAdmin = role === "admin";
  const isAssigned =
    record.assignedDoctorId === session.user.id ||
    record.assignedNurseId === session.user.id;
  if (!isAdmin && !isAssigned) {
    return { error: "You are not assigned to this patient." };
  }

  if (!record.doctorEmail) {
    return { error: "No doctor is assigned to this patient." };
  }

  // AI drafts the message
  const { text } = await generateText({
    model: openai("gpt-4o-mini"),
    prompt: `Write a brief, urgent, professional email body (2-3 sentences) alerting a doctor that their patient needs immediate attention. 
Patient: ${record.patientName}. 
Room: ${record.room ?? "unassigned"}. 
Condition: ${record.condition ?? "not specified"}. 
Flagged by: ${session.user.name} (${role}). 
Do not include a subject line or signature — just the message body.`,
  });

  // Resend delivers it
  try {
    const { error } = await resend.emails.send({
      from: process.env.EMERGENCY_FROM_EMAIL!,
      to: [record.doctorEmail],
      subject: `🚨 Urgent: ${record.patientName} needs attention`,
      text: `${text}\n\n— Sent via Guardian by ${session.user.name}`,
    });

    if (error) {
      console.error("Resend error:", error);
      return { error: "Could not send the alert. Try again." };
    }

    return { success: true, sentTo: record.doctorName ?? record.doctorEmail };
  } catch (err) {
    console.error("Emergency alert error:", err);
    return { error: "Something went wrong sending the alert." };
  }
}
