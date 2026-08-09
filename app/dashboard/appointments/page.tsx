import { db } from "@/db";
import { appointments, patients } from "@/db/schema";
import { eq, or, inArray, desc } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { formatDateTime } from "@/lib/date";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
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

const statusVariant: Record<string, "default" | "secondary" | "outline"> = {
  scheduled: "default",
  completed: "secondary",
  cancelled: "outline",
};

export default async function AppointmentsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  const userId = session?.user.id;
  const userEmail = session?.user.email;

  // Which patients can this user see?
  let patientFilter;
  if (role === "admin") {
    patientFilter = undefined;
  } else if (role === "parent") {
    patientFilter = eq(patients.guardianEmail, userEmail!);
  } else {
    patientFilter = or(
      eq(patients.assignedDoctorId, userId!),
      eq(patients.assignedNurseId, userId!),
    );
  }

  const visiblePatients = await db
    .select({ id: patients.id })
    .from(patients)
    .where(patientFilter);

  const visibleIds = visiblePatients.map((p) => p.id);

  const allAppointments =
    visibleIds.length === 0
      ? []
      : await db
          .select({
            id: appointments.id,
            scheduledAt: appointments.scheduledAt,
            type: appointments.type,
            status: appointments.status,
            patientName: patients.name,
          })
          .from(appointments)
          .innerJoin(patients, eq(appointments.patientId, patients.id))
          .where(inArray(appointments.patientId, visibleIds))
          .orderBy(desc(appointments.scheduledAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Appointments</h1>
        <p className="text-sm text-muted-foreground">
          {allAppointments.length}{" "}
          {allAppointments.length === 1 ? "appointment" : "appointments"}
        </p>
      </div>

      {allAppointments.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon
                icon={Calendar03Icon}
                className="size-6"
                strokeWidth={1.5}
              />
            </EmptyMedia>
            <EmptyTitle>No appointments</EmptyTitle>
            <EmptyDescription>
              Scheduled appointments will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allAppointments.map((appt) => (
                <TableRow key={appt.id}>
                  <TableCell className="font-medium">
                    {formatDateTime(appt.scheduledAt)}
                  </TableCell>
                  <TableCell>{appt.patientName}</TableCell>
                  <TableCell>{appt.type}</TableCell>
                  <TableCell>
                    <Badge
                      variant={statusVariant[appt.status] ?? "outline"}
                      className="capitalize"
                    >
                      {appt.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
