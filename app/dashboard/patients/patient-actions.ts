"use server";

import { db } from "@/db";
import { patients } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";
import { addPatientSchema, type AddPatientInput } from "@/lib/schemas";
import { revalidatePath } from "next/cache";

export async function addPatient(input: AddPatientInput) {
  await requireAdmin();

  const parsed = addPatientSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Please check the form and try again." };
  }

  const { name, dob, room, condition, guardianEmail } = parsed.data;

  await db.insert(patients).values({
    name: name.trim(),
    dob,
    room: room?.trim() || null,
    condition: condition?.trim() || null,
    guardianEmail: guardianEmail?.trim()
      ? guardianEmail.trim().toLowerCase()
      : null,
  });

  revalidatePath("/dashboard/patients");
  return { success: true };
}
