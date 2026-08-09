"use client";

import { useState } from "react";
import { addNote } from "./note-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function AddNoteForm({ patientId }: { patientId: string }) {
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!content.trim() || saving) return;
    setSaving(true);
    setError(null);

    const result = await addNote(patientId, content);

    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setContent(""); // clear on success; revalidate refreshes the list
  };

  return (
    <div className="space-y-2 border-t pt-4">
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add a clinical note..."
        rows={3}
      />
      <div className="flex items-center gap-3">
        <Button onClick={handleSubmit} disabled={saving || !content.trim()}>
          {saving ? "Posting..." : "Post note"}
        </Button>
        {error && <span className="text-sm text-destructive">{error}</span>}
      </div>
    </div>
  );
}
