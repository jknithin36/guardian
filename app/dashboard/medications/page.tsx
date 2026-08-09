import { db } from "@/db";
import { medications, patients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { HugeiconsIcon } from "@hugeicons/react";
import { MedicineBottle01Icon } from "@hugeicons/core-free-icons";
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

export default async function MedicationsPage() {
  const allMeds = await db
    .select({
      id: medications.id,
      name: medications.name,
      dosage: medications.dosage,
      frequency: medications.frequency,
      patientName: patients.name,
    })
    .from(medications)
    .innerJoin(patients, eq(medications.patientId, patients.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Medications</h1>
        <p className="text-sm text-muted-foreground">
          {allMeds.length}{" "}
          {allMeds.length === 1 ? "prescription" : "prescriptions"} across all
          patients
        </p>
      </div>

      {allMeds.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <HugeiconsIcon
                icon={MedicineBottle01Icon}
                className="size-6"
                strokeWidth={1.5}
              />
            </EmptyMedia>
            <EmptyTitle>No medications yet</EmptyTitle>
            <EmptyDescription>
              Prescriptions will appear here once added.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medication</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Dosage</TableHead>
                <TableHead>Frequency</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allMeds.map((med) => (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell>{med.patientName}</TableCell>
                  <TableCell>{med.dosage}</TableCell>
                  <TableCell>{med.frequency}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
