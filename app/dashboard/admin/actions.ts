"use server";
import { db } from "@/db";
import { allowlist } from "@/db/schema";
import { requireAdmin } from "@/lib/auth-guards";
import { AddAccountInput, addAccountSchema } from "@/lib/schemas";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function addAccount(input: AddAccountInput) {
  await requireAdmin();
  const parsed = addAccountSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Invalid data. Please check the form." };
  }
  const email = parsed.data.email.toLowerCase();
  const role = parsed.data.role;
  const [existing] = await db
    .select()
    .from(allowlist)
    .where(eq(allowlist.email, email));
  if (existing) {
    return { error: "That email is already on the approved list." };
  }
  await db.insert(allowlist).values({ email, role });
  revalidatePath("/dashboard/admin");
  return { success: true };
}
