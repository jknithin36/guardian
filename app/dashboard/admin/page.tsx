import { requireAdmin } from "@/lib/auth-guards";
import { AddAccountForm } from "./add-account-form";

export default async function AdminPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p className="text-sm text-muted-foreground">
          Add a staff or family account to the approved list.
        </p>
      </div>

      <AddAccountForm />
    </div>
  );
}
