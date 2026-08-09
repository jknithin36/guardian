"use client";

import { useState } from "react";
import { sendEmergencyAlert } from "./emergency-actions";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert01Icon } from "@hugeicons/core-free-icons";

export function EmergencyButton({ patientId }: { patientId: string }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const handleAlert = async () => {
    setSending(true);
    setMessage(null);
    const result = await sendEmergencyAlert(patientId);
    setSending(false);
    setConfirming(false);
    if (result.error) {
      setMessage(result.error);
      return;
    }
    setMessage(`Alert sent to ${result.sentTo}.`);
  };

  return (
    <div className="space-y-2">
      {!confirming ? (
        <Button variant="destructive" onClick={() => setConfirming(true)}>
          <HugeiconsIcon
            icon={Alert01Icon}
            className="size-4"
            strokeWidth={1.5}
          />
          Alert assigned doctor
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-sm">Send emergency alert?</span>
          <Button
            variant="destructive"
            onClick={handleAlert}
            disabled={sending}
          >
            {sending ? "Sending..." : "Confirm"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setConfirming(false)}
            disabled={sending}
          >
            Cancel
          </Button>
        </div>
      )}
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </div>
  );
}
