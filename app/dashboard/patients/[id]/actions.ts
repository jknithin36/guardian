"use server";

import { db } from "@/db";
import { patients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth-guards";
import { revalidatePath } from "next/cache";

export async function assignCareTeam(
  patientId: string,
  doctorId: string | null,
  nurseId: string | null,
) {
  await requireAdmin();

  await db
    .update(patients)
    .set({
      assignedDoctorId: doctorId,
      assignedNurseId: nurseId,
    })
    .where(eq(patients.id, patientId));

  revalidatePath(`/dashboard/patients/${patientId}`);

  return { success: true };
}
