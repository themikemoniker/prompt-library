"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

type ReportPromptButtonProps = {
  promptId: string;
  disabled: boolean;
};

export function ReportPromptButton({ promptId, disabled }: ReportPromptButtonProps) {
  const [status, setStatus] = useState<string | null>(null);

  const handleReport = async () => {
    const reason = window.prompt("Tell us why this prompt should be reviewed:");
    if (!reason) return;
    const response = await fetch(`/api/prompts/${promptId}/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    if (response.ok) {
      setStatus("Thanks! We received your report.");
    } else {
      setStatus("Unable to submit report.");
    }
  };

  return (
    <div className="space-y-1 text-right">
      <Button variant="ghost" size="sm" onClick={handleReport} disabled={disabled}>
        Report prompt
      </Button>
      {status && <p className="text-xs text-muted-foreground">{status}</p>}
    </div>
  );
}
