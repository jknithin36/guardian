"use server";
import { generateText, Output } from "ai";
import { openai } from "@ai-sdk/openai";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import z, { success } from "zod";
import { db } from "@/db";
import { medications } from "@/db/schema";
import { revalidatePath } from "next/cache";
const medicationSchema = z.object({
  name: z.string().describe("The medication name, properly capitalized"),
  dosage: z
    .string()
    .describe("The dose amount, e.g. '5mg', '250mg', '4 units'"),
  frequency: z
    .string()
    .describe("How often it's taken, e.g. 'Every 8 hours', 'Once daily'"),
});
export async function cleanupMedication(rawText: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const role = session?.user.role;

  if (role !== "doctor" && role !== "admin") {
    return { error: "Not authorized." };
  }
  if (!rawText || rawText.trim().length < 3) {
    return { error: "Please enter a medication order." };
  }

  try {
    const { output } = await generateText({
      model: openai("gpt-4o-mini"),
      output: Output.object({ schema: medicationSchema }),
      prompt: `Extract the structured medication order from this text. If a field is unclear, make a reasonable clinical interpretation. Text: "${rawText}"`,
    });
    return {
      success: true,
      medication: output,
    };
  } catch {
    return { error: "Could not understand that. Try rephrasing." };
  }
}

export async function saveMedication(
  patientId: string,
  med: { name: string; dosage: string; frequency: string },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  if (role !== "doctor" && role !== "admin") {
    return { error: "Not authorized." };
  }

  if (!med.name.trim() || !med.dosage.trim() || !med.frequency.trim()) {
    return { error: "All fields are required" };
  }

  await db.insert(medications).values({
    patientId,
    name: med.name.trim(),
    dosage: med.dosage.trim(),
    frequency: med.frequency.trim(),
  });
  revalidatePath(`/dashbaord/patients/${patientId}`);
  return { success: true };
}
