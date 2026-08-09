import "dotenv/config";
import { faker } from "@faker-js/faker";
import { db } from "../db";
import { patients, medications, appointments, notes } from "../db/schema";
import { user } from "../db/auth-schema";

// Deterministic output — same data every run
faker.seed(42);

const PEDIATRIC_CONDITIONS = [
  "Asthma",
  "Type 1 Diabetes",
  "Pneumonia",
  "Bronchiolitis",
  "Epilepsy",
  "Sickle Cell Anemia",
  "Gastroenteritis",
  "Fractured Arm",
  "Appendicitis",
  "Ear Infection",
  "Croup",
  "Eczema",
  "Post-op Recovery",
  "Observation",
  "Dehydration",
  "Migraine",
];

const MED_NAMES = [
  "Albuterol",
  "Amoxicillin",
  "Ibuprofen",
  "Acetaminophen",
  "Prednisone",
  "Insulin",
  "Cephalexin",
  "Azithromycin",
  "Ondansetron",
  "Ranitidine",
];

const DOSAGES = ["2.5mg", "5mg", "10mg", "125mg", "250mg", "4 units", "1 tsp"];

const FREQUENCIES = [
  "Once daily",
  "Twice daily",
  "Every 6 hours",
  "Every 8 hours",
  "Every 12 hours",
  "As needed",
];

const APPT_TYPES = [
  "Check-up",
  "Follow-up",
  "X-ray",
  "Blood test",
  "Endocrinology",
  "Physical therapy",
  "Vaccination",
  "Consultation",
];

const APPT_STATUSES = ["scheduled", "completed", "cancelled"] as const;

const PATIENT_COUNT = 100;
const PARENT_CHILD_COUNT = 4; // how many kids the single parent gets

async function main() {
  console.log("🌱 Seeding database...");

  // Read your REAL users — never modify them, just link patients to them
  const allUsers = await db.select().from(user);

  const doctors = allUsers.filter((u) => u.role === "doctor");
  const nurses = allUsers.filter((u) => u.role === "nurse");
  const parents = allUsers.filter((u) => u.role === "parent");

  const theParent = parents[0] ?? null;

  if (doctors.length === 0) {
    console.warn(
      "⚠️  No doctors found — patients will be unassigned to doctors.",
    );
  }
  if (!theParent) {
    console.warn(
      "⚠️  No parent found — no patients will be linked to a guardian.",
    );
  }

  let patientsCreated = 0;

  for (let i = 0; i < PATIENT_COUNT; i++) {
    const doctor = doctors.length ? faker.helpers.arrayElement(doctors) : null;
    const nurse = nurses.length ? faker.helpers.arrayElement(nurses) : null;

    // Only the first few patients get linked to your single real parent
    const guardianEmail =
      theParent && i < PARENT_CHILD_COUNT ? theParent.email : null;

    const [inserted] = await db
      .insert(patients)
      .values({
        name: faker.person.fullName(),
        dob: faker.date
          .birthdate({ min: 1, max: 17, mode: "age" })
          .toISOString()
          .split("T")[0], // "YYYY-MM-DD"
        room: `${faker.number.int({ min: 100, max: 499 })}${faker.helpers.arrayElement(["A", "B", ""])}`,
        condition: faker.helpers.arrayElement(PEDIATRIC_CONDITIONS),
        assignedDoctorId: doctor?.id ?? null,
        assignedNurseId: nurse?.id ?? null,
        guardianEmail,
      })
      .returning({ id: patients.id });

    patientsCreated++;

    // 1–3 medications
    const medCount = faker.number.int({ min: 1, max: 3 });
    for (let m = 0; m < medCount; m++) {
      await db.insert(medications).values({
        patientId: inserted.id,
        name: faker.helpers.arrayElement(MED_NAMES),
        dosage: faker.helpers.arrayElement(DOSAGES),
        frequency: faker.helpers.arrayElement(FREQUENCIES),
      });
    }

    // 0–3 appointments
    const apptCount = faker.number.int({ min: 0, max: 3 });
    for (let a = 0; a < apptCount; a++) {
      await db.insert(appointments).values({
        patientId: inserted.id,
        scheduledAt: faker.date.soon({ days: 30 }),
        type: faker.helpers.arrayElement(APPT_TYPES),
        status: faker.helpers.arrayElement(APPT_STATUSES),
      });
    }

    // 0–2 notes (authored by the assigned doctor, if any)
    if (doctor) {
      const noteCount = faker.number.int({ min: 0, max: 2 });
      for (let n = 0; n < noteCount; n++) {
        await db.insert(notes).values({
          patientId: inserted.id,
          authorId: doctor.id,
          authorName: doctor.name,
          authorRole: "doctor",
          content: faker.lorem.sentence({ min: 8, max: 16 }),
        });
      }
    }
  }

  console.log(
    `✅ Seeded ${patientsCreated} patients (+ meds, appointments, notes).`,
  );
  if (theParent) {
    console.log(
      `👨‍👩‍👧 ${PARENT_CHILD_COUNT} patients linked to parent: ${theParent.email}`,
    );
  }
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
