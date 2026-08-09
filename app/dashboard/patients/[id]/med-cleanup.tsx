"use client";

import { useState } from "react";
import { cleanupMedication, saveMedication } from "./med-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { HugeiconsIcon } from "@hugeicons/react";
import { SparklesIcon } from "@hugeicons/core-free-icons";
type Extracted = { name: string; dosage: string; frequency: string };

export function MedCleanup({ patientId }: { patientId: string }) {
  const [rawText, setRawText] = useState("");
  const [extracted, setExtracted] = useState<Extracted | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const handleExtract = async () => {
    setLoading(true);
    setError(null);
    setExtracted(null);

    const result = await cleanupMedication(rawText);

    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setExtracted(result.medication ?? null);
  };

  const handleSave = async () => {
    if (!extracted) return;
    setSaving(true);
    setError(null);

    const result = await saveMedication(patientId, extracted);

    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // Clear everything on success
    setExtracted(null);
    setRawText("");
  };
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Textarea
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="e.g. give albuterol 5mg every 8 hours"
          rows={2}
        />
        <Button onClick={handleExtract} disabled={loading || !rawText.trim()}>
          <HugeiconsIcon
            icon={SparklesIcon}
            className="size-4"
            strokeWidth={1.5}
          />
          {loading ? "Reading..." : "Parse with AI"}
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>

      {extracted && (
        <div className="rounded-lg border p-4 space-y-3">
          <p className="text-sm text-muted-foreground">
            Review and edit before saving:
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Name</label>
              <Input
                value={extracted.name}
                onChange={(e) =>
                  setExtracted({ ...extracted, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Dosage</label>
              <Input
                value={extracted.dosage}
                onChange={(e) =>
                  setExtracted({ ...extracted, dosage: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Frequency</label>
              <Input
                value={extracted.frequency}
                onChange={(e) =>
                  setExtracted({ ...extracted, frequency: e.target.value })
                }
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save medication"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setExtracted(null)}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>{" "}
        </div>
      )}
    </div>
  );
}
