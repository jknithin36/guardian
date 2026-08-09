"use server";

import { db } from "@/db";
import { notes, patients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function addNote(patientId: string, content: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "Not authorized." };
  }

  const role = session.user.role;
  // Only staff can write notes (parents read-only)
  if (role !== "admin" && role !== "doctor" && role !== "nurse") {
    return { error: "You do not have permission to add notes." };
  }

  if (!content.trim()) {
    return { error: "Note cannot be empty." };
  }

  // Verify the writer actually has access to this patient
  const [patient] = await db
    .select({
      assignedDoctorId: patients.assignedDoctorId,
      assignedNurseId: patients.assignedNurseId,
    })
    .from(patients)
    .where(eq(patients.id, patientId));

  if (!patient) {
    return { error: "Patient not found." };
  }

  const isAdmin = role === "admin";
  const isAssigned =
    patient.assignedDoctorId === session.user.id ||
    patient.assignedNurseId === session.user.id;

  if (!isAdmin && !isAssigned) {
    return { error: "You are not assigned to this patient." };
  }

  await db.insert(notes).values({
    patientId,
    authorId: session.user.id,
    authorName: session.user.name,
    authorRole: role,
    content: content.trim(),
  });

  revalidatePath(`/dashboard/patients/${patientId}`);
  return { success: true };
}
