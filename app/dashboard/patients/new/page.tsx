import { requireAdmin } from "@/lib/auth-guards";
import { AddPatientForm } from "../add-patient-form";

export default async function NewPatientPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Add Patient</h1>
        <p className="text-sm text-muted-foreground">
          Create a new patient record.
        </p>
      </div>
      <AddPatientForm />
    </div>
  );
}
