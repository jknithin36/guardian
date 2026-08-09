import { db } from "@/db";
import { appointments, medications, notes, patients } from "@/db/schema";
import { user } from "@/db/auth-schema";
import { desc, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getStaffByRole } from "@/lib/staff";
import { calculateAge, formatDateTime } from "@/lib/date";
import { AssignForm } from "./assign-form";
import { MedCleanup } from "./med-cleanup";
import { AddNoteForm } from "./add-note-form";
import { EmergencyButton } from "./emergency-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function PatientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const doctor = alias(user, "doctor");
  const nurse = alias(user, "nurse");

  const [patient] = await db
    .select({
      id: patients.id,
      name: patients.name,
      dob: patients.dob,
      room: patients.room,
      condition: patients.condition,
      assignedDoctorId: patients.assignedDoctorId,
      assignedNurseId: patients.assignedNurseId,
      guardianEmail: patients.guardianEmail,
      doctorName: doctor.name,
      nurseName: nurse.name,
    })
    .from(patients)
    .leftJoin(doctor, eq(patients.assignedDoctorId, doctor.id))
    .leftJoin(nurse, eq(patients.assignedNurseId, nurse.id))
    .where(eq(patients.id, id));

  if (!patient) {
    notFound();
  }

  const session = await auth.api.getSession({ headers: await headers() });
  const role = session?.user.role;
  const userId = session?.user.id;
  const userEmail = session?.user.email;

  const isAdmin = role === "admin";
  const isAssigned =
    patient.assignedDoctorId === userId || patient.assignedNurseId === userId;
  const isGuardian = patient.guardianEmail === userEmail;

  if (!isAdmin && !isAssigned && !isGuardian) {
    notFound();
  }

  const patientMeds = await db
    .select()
    .from(medications)
    .where(eq(medications.patientId, id));

  const patientAppointments = await db
    .select()
    .from(appointments)
    .where(eq(appointments.patientId, id))
    .orderBy(desc(appointments.scheduledAt));

  const patientNotes = await db
    .select()
    .from(notes)
    .where(eq(notes.patientId, id))
    .orderBy(desc(notes.createdAt));

  const doctors = isAdmin ? await getStaffByRole("doctor") : [];
  const nurses = isAdmin ? await getStaffByRole("nurse") : [];

  const isStaff = role === "admin" || role === "doctor" || role === "nurse";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{patient.name}</h1>
        <p className="text-sm text-muted-foreground">
          {calculateAge(patient.dob)} years old
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Room</p>
            <p className="font-medium">
              {patient.room ? (
                <Badge variant="outline">{patient.room}</Badge>
              ) : (
                "Unassigned"
              )}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Condition</p>
            <p className="font-medium">{patient.condition ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Date of Birth</p>
            <p className="font-medium">{patient.dob}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Doctor</p>
            <p className="font-medium">{patient.doctorName ?? "Unassigned"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Nurse</p>
            <p className="font-medium">{patient.nurseName ?? "Unassigned"}</p>
          </div>
        </CardContent>
      </Card>

      {isStaff && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base">Emergency</CardTitle>
          </CardHeader>
          <CardContent>
            <EmergencyButton patientId={patient.id} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Appointments</CardTitle>
        </CardHeader>
        <CardContent>
          {patientAppointments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No appointments scheduled.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patientAppointments.map((appt) => (
                  <TableRow key={appt.id}>
                    <TableCell className="font-medium">
                      {formatDateTime(appt.scheduledAt)}
                    </TableCell>
                    <TableCell>{appt.type}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {appt.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle>Assign care team</CardTitle>
          </CardHeader>
          <CardContent>
            <AssignForm
              patientId={patient.id}
              doctors={doctors}
              nurses={nurses}
              currentDoctorId={patient.assignedDoctorId ?? null}
              currentNurseId={patient.assignedNurseId ?? null}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Medications</CardTitle>
        </CardHeader>
        <CardContent>
          {patientMeds.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No medications prescribed.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medication</TableHead>
                  <TableHead>Dosage</TableHead>
                  <TableHead>Frequency</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patientMeds.map((med) => (
                  <TableRow key={med.id}>
                    <TableCell className="font-medium">{med.name}</TableCell>
                    <TableCell>{med.dosage}</TableCell>
                    <TableCell>{med.frequency}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {(role === "doctor" || role === "admin") && (
            <div className="mt-4 border-t pt-4">
              <p className="text-sm font-medium mb-3">
                Add medication (AI-assisted)
              </p>
              <MedCleanup patientId={patient.id} />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Clinical Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {patientNotes.length === 0 ? (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          ) : (
            patientNotes.map((note) => (
              <div key={note.id} className="rounded-lg border p-3">
                <div className="mb-1 flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {note.authorName}{" "}
                    <span className="text-xs font-normal text-muted-foreground capitalize">
                      ({note.authorRole})
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(note.createdAt)}
                  </p>
                </div>
                <p className="text-sm whitespace-pre-wrap">{note.content}</p>
              </div>
            ))
          )}

          {isStaff && <AddNoteForm patientId={patient.id} />}
        </CardContent>
      </Card>
    </div>
  );
}
