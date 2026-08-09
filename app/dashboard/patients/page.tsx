import Link from "next/link";
import { db } from "@/db";
import { patients } from "@/db/schema";
import { calculateAge } from "@/lib/date";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { eq, or } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

export default async function PatientsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  const userId = session?.user.id;
  const userEmail = session?.user.email;

  let patientFilter;
  if (role === "admin") {
    patientFilter = undefined; // sees all
  } else if (role === "parent") {
    patientFilter = eq(patients.guardianEmail, userEmail!);
  } else {
    // doctor or nurse
    patientFilter = or(
      eq(patients.assignedDoctorId, userId!),
      eq(patients.assignedNurseId, userId!),
    );
  }

  const allPatients = await db.select().from(patients).where(patientFilter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Patients</h1>
          <p className="text-sm text-muted-foreground">
            {allPatients.length}{" "}
            {allPatients.length === 1 ? "patient" : "patients"} admitted
          </p>
        </div>
        {role === "admin" && (
          <Link href="/dashboard/patients/new" className={buttonVariants()}>
            Add patient
          </Link>
        )}
      </div>

      {allPatients.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon
                icon={UserMultiple02Icon}
                className="size-6"
                strokeWidth={1.5}
              />
            </EmptyMedia>
            <EmptyTitle>No patients yet</EmptyTitle>
            <EmptyDescription>
              Patients you admit will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Condition</TableHead>
                <TableHead>Age</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPatients.map((patient) => (
                <TableRow
                  key={patient.id}
                  className="relative cursor-pointer hover:bg-muted/50"
                >
                  <TableCell className="font-medium">
                    <Link
                      href={`/dashboard/patients/${patient.id}`}
                      className="absolute inset-0"
                    >
                      <span className="sr-only">View {patient.name}</span>
                    </Link>
                    {patient.name}
                  </TableCell>
                  <TableCell>
                    {patient.room ? (
                      <Badge variant="outline">{patient.room}</Badge>
                    ) : (
                      <span className="text-muted-foreground">Unassigned</span>
                    )}
                  </TableCell>
                  <TableCell>{patient.condition ?? "—"}</TableCell>
                  <TableCell>{calculateAge(patient.dob)} yrs</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
