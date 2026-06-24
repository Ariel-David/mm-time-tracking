"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { createTimeReport, updateTimeReport } from "@/lib/actions/reports";
import type { JobSite, TimeReport } from "@/types/database";

interface TimeReportFormProps {
  jobSites: JobSite[];
  report?: TimeReport;
  onSuccess?: () => void;
}

export function TimeReportForm({ jobSites, report, onSuccess }: TimeReportFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeSites = jobSites.filter((s) => s.active);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = report
      ? await updateTimeReport(report.id, formData)
      : await createTimeReport(formData);

    setLoading(false);

    if (result.error) {
      setError("אירעה שגיאה בשמירת הדיווח. יש לבדוק את הפרטים ולנסות שוב.");
      return;
    }

    if (onSuccess) {
      onSuccess();
    } else {
      router.push("/reports");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Select
        name="job_site_id"
        label="אתר עבודה"
        required
        defaultValue={report?.job_site_id ?? ""}
        placeholder="בחירת אתר עבודה"
        options={activeSites.map((s) => ({ value: s.id, label: s.name }))}
      />

      <Input
        name="work_date"
        label="תאריך עבודה"
        type="date"
        required
        defaultValue={report?.work_date ?? new Date().toISOString().split("T")[0]}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
  name="start_time"
  label="שעת התחלה"
  type="text"
  inputMode="numeric"
  required
  placeholder="08:00"
  pattern="^([01]\d|2[0-3]):[0-5]\d$"
  defaultValue={report?.start_time?.slice(0, 5) ?? ""}
/>

<Input
  name="end_time"
  label="שעת סיום"
  type="text"
  inputMode="numeric"
  required
  placeholder="17:00"
  pattern="^([01]\d|2[0-3]):[0-5]\d$"
  defaultValue={report?.end_time?.slice(0, 5) ?? ""}
/>
      </div>

      <Input
        name="break_minutes"
        label="הפסקה בדקות"
        type="number"
        min={0}
        defaultValue={report?.break_minutes ?? 0}
      />

      <Textarea
        name="notes"
        label="הערות"
        placeholder="הערות נוספות על העבודה שבוצעה..."
        defaultValue={report?.notes ?? ""}
      />

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading
            ? "שומר..."
            : report
              ? "עדכון דיווח"
              : "שליחת דיווח"}
        </Button>

        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          className="flex-1"
        >
          ביטול
        </Button>
      </div>
    </form>
  );
}