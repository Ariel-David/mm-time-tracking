"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { createJobSite, updateJobSite } from "@/lib/actions/job-sites";
import type { JobSite } from "@/types/database";

interface JobSiteFormProps {
  jobSite?: JobSite;
  onSuccess: () => void;
}

export function JobSiteForm({ jobSite, onSuccess }: JobSiteFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = jobSite
      ? await updateJobSite(jobSite.id, formData)
      : await createJobSite(formData);

    setLoading(false);

    if (result.error) {
      setError("אירעה שגיאה בשמירת אתר העבודה. יש לבדוק את הפרטים ולנסות שוב.");
      return;
    }

    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Input
        name="name"
        label="שם אתר העבודה"
        required
        placeholder="לדוגמה: בניין משרדים ירושלים"
        defaultValue={jobSite?.name ?? ""}
      />

      <Input
        name="address"
        label="כתובת"
        required
        placeholder="לדוגמה: רחוב הרצל 10, ירושלים"
        defaultValue={jobSite?.address ?? ""}
      />

      {jobSite && (
        <Select
          name="active"
          label="סטטוס"
          defaultValue={jobSite.active ? "true" : "false"}
          options={[
            { value: "true", label: "פעיל" },
            { value: "false", label: "לא פעיל" },
          ]}
        />
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="w-full">
          {loading
            ? "שומר..."
            : jobSite
              ? "עדכון אתר עבודה"
              : "יצירת אתר עבודה"}
        </Button>
      </div>
    </form>
  );
}