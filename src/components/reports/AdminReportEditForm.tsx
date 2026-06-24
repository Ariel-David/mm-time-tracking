"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { adminUpdateTimeReport } from "@/lib/actions/reports";
import type { Employee, JobSite, TimeReportWithRelations } from "@/types/database";

interface AdminReportEditFormProps {
  report: TimeReportWithRelations;
  jobSites: JobSite[];
  employees: Employee[];
  onSuccess: () => void;
}

export function AdminReportEditForm({
  report,
  jobSites,
  employees,
  onSuccess,
}: AdminReportEditFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await adminUpdateTimeReport(report.id, formData);

    setLoading(false);

    if (result.error) {
      setError("אירעה שגיאה בעדכון הדיווח. יש לבדוק את הפרטים ולנסות שוב.");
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

      <Select
        name="employee_id"
        label="עובד"
        disabled
        defaultValue={report.employee_id}
        options={employees.map((e) => ({ value: e.id, label: e.full_name }))}
      />

      <Select
        name="job_site_id"
        label="אתר עבודה"
        required
        defaultValue={report.job_site_id}
        options={jobSites.map((s) => ({ value: s.id, label: s.name }))}
      />

      <Input
        name="work_date"
        label="תאריך עבודה"
        type="date"
        required
        defaultValue={report.work_date}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          name="start_time"
          label="שעת התחלה"
          type="time"
          required
          defaultValue={report.start_time.slice(0, 5)}
        />

        <Input
          name="end_time"
          label="שעת סיום"
          type="time"
          required
          defaultValue={report.end_time.slice(0, 5)}
        />
      </div>

      <Input
        name="break_minutes"
        label="הפסקה בדקות"
        type="number"
        min={0}
        defaultValue={report.break_minutes}
      />

      <Textarea
        name="notes"
        label="הערות"
        defaultValue={report.notes ?? ""}
      />

      <Select
        name="approved"
        label="סטטוס"
        defaultValue={report.approved ? "true" : "false"}
        options={[
          { value: "false", label: "ממתין לאישור" },
          { value: "true", label: "מאושר" },
        ]}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="w-full">
          {loading ? "שומר..." : "שמירת שינויים"}
        </Button>
      </div>
    </form>
  );
}