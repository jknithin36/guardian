import { db } from "@/db";
import { patients, medications } from "@/db/schema";
import { count, isNotNull, or, eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  UserMultiple02Icon,
  BedIcon,
  MedicineBottle01Icon,
} from "@hugeicons/core-free-icons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  const userId = session?.user.id;

  // Non-admins only count patients on their own caseload.
  const patientFilter =
    role === "admin"
      ? undefined
      : or(
          eq(patients.assignedDoctorId, userId!),
          eq(patients.assignedNurseId, userId!),
        );

  const [patientCount] = await db
    .select({ value: count() })
    .from(patients)
    .where(patientFilter);

  const [roomedCount] = await db
    .select({ value: count() })
    .from(patients)
    .where(
      role === "admin"
        ? isNotNull(patients.room)
        : or(
            eq(patients.assignedDoctorId, userId!),
            eq(patients.assignedNurseId, userId!),
          ),
    );

  // Medications belong to patients, so count only meds for visible patients.
  const visiblePatients = await db
    .select({ id: patients.id })
    .from(patients)
    .where(patientFilter);

  const visibleIds = visiblePatients.map((p) => p.id);

  const [medCount] =
    visibleIds.length === 0
      ? [{ value: 0 }]
      : await db
          .select({ value: count() })
          .from(medications)
          .where(inArray(medications.patientId, visibleIds));

  const stats = [
    {
      label: "Total Patients",
      value: patientCount.value,
      icon: UserMultiple02Icon,
    },
    {
      label: "Rooms Assigned",
      value: roomedCount.value,
      icon: BedIcon,
    },
    {
      label: "Active Prescriptions",
      value: medCount.value,
      icon: MedicineBottle01Icon,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Overview</h1>
        <p className="text-sm text-muted-foreground">
          A summary of your ward at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <HugeiconsIcon
                icon={stat.icon}
                className="size-5 text-muted-foreground"
                strokeWidth={1.5}
              />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
