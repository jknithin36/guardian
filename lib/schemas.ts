import * as z from "zod";

export const roleValues = ["admin", "doctor", "nurse", "parent"] as const;
export const addAccountSchema = z.object({
  email: z.email("Enter a valid email address"),
  role: z.enum(roleValues, { message: "Select a role" }),
});
export type AddAccountInput = z.infer<typeof addAccountSchema>;

export const addPatientSchema = z.object({
  name: z.string().min(2, "Name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  room: z.string().optional(),
  condition: z.string().optional(),
  guardianEmail: z
    .union([z.email("Enter a valid email"), z.literal("")])
    .optional(),
});

export type AddPatientInput = z.infer<typeof addPatientSchema>;
