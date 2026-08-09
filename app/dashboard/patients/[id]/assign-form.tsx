"use client";

import { useState } from "react";
import { assignCareTeam } from "./actions";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Staff = { id: string; name: string };

export function AssignForm({
  patientId,
  doctors,
  nurses,
  currentDoctorId,
  currentNurseId,
}: {
  patientId: string;
  doctors: Staff[];
  nurses: Staff[];
  currentDoctorId: string | null;
  currentNurseId: string | null;
}) {
  const [doctorId, setDoctorId] = useState(currentDoctorId ?? "");
  const [nurseId, setNurseId] = useState(currentNurseId ?? "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    await assignCareTeam(patientId, doctorId || null, nurseId || null);
    setSaving(false);
    setMessage("Care team updated.");
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Doctor</label>
          <Select
            value={doctorId}
            onValueChange={(value) => setDoctorId(value ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a doctor" />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((d) => (
                <SelectItem key={d.id} value={d.id}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-sm text-muted-foreground">Nurse</label>
          <Select
            value={nurseId}
            onValueChange={(value) => setNurseId(value ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a nurse" />
            </SelectTrigger>
            <SelectContent>
              {nurses.map((n) => (
                <SelectItem key={n.id} value={n.id}>
                  {n.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save care team"}
        </Button>
        {message && (
          <span className="text-sm text-muted-foreground">{message}</span>
        )}
      </div>
    </div>
  );
}
