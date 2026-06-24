"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { AdminReportEditForm } from "@/components/reports/AdminReportEditForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { approveTimeReport } from "@/lib/actions/reports";
import {
  calculateHours,
  formatHours,
  formatTime,
  formatDate,
} from "@/lib/time-utils";
import type { Employee, JobSite, TimeReportWithRelations } from "@/types/database";

interface AdminReportsClientProps {
  reports: TimeReportWithRelations[];
  employees: Employee[];
  jobSites: JobSite[];
  filters: {
    employee_id?: string;
    job_site_id?: string;
    date_from?: string;
    date_to?: string;
  };
}

export function AdminReportsClient({
  reports,
  employees,
  jobSites,
  filters,
}: AdminReportsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [editReport, setEditReport] = useState<TimeReportWithRelations | null>(null);

  function buildExportUrl() {
    const params = new URLSearchParams();
    if (filters.employee_id) params.set("employee_id", filters.employee_id);
    if (filters.job_site_id) params.set("job_site_id", filters.job_site_id);
    if (filters.date_from) params.set("date_from", filters.date_from);
    if (filters.date_to) params.set("date_to", filters.date_to);
    const qs = params.toString();
    return `/api/reports/export${qs ? `?${qs}` : ""}`;
  }

  function applyFilters(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();

    const employeeId = formData.get("employee_id") as string;
    const jobSiteId = formData.get("job_site_id") as string;
    const dateFrom = formData.get("date_from") as string;
    const dateTo = formData.get("date_to") as string;

    if (employeeId) params.set("employee_id", employeeId);
    if (jobSiteId) params.set("job_site_id", jobSiteId);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);

    startTransition(() => {
      router.push(`/admin/reports?${params.toString()}`);
    });
  }

  function clearFilters() {
    startTransition(() => {
      router.push("/admin/reports");
    });
  }

  async function handleApprove(id: string) {
    await approveTimeReport(id);
    router.refresh();
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">דוחות שעות</h1>
          <p className="text-sm text-slate-500">
            צפייה, אישור וייצוא של דיווחי שעות עובדים
          </p>
        </div>
        <a href={buildExportUrl()} download>
          <Button variant="secondary">ייצוא CSV</Button>
        </a>
      </div>

      <form
        onSubmit={applyFilters}
        className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <Select
          name="employee_id"
          label="עובד"
          defaultValue={filters.employee_id ?? ""}
          placeholder="כל העובדים"
          options={employees
            .filter((e) => e.active)
            .map((e) => ({ value: e.id, label: e.full_name }))}
        />

        <Select
          name="job_site_id"
          label="אתר עבודה"
          defaultValue={filters.job_site_id ?? ""}
          placeholder="כל אתרי העבודה"
          options={jobSites.map((s) => ({ value: s.id, label: s.name }))}
        />

        <Input
          name="date_from"
          label="מתאריך"
          type="date"
          defaultValue={filters.date_from ?? ""}
        />

        <Input
          name="date_to"
          label="עד תאריך"
          type="date"
          defaultValue={filters.date_to ?? ""}
        />

        <div className="flex items-end gap-2">
          <Button type="submit" disabled={isPending} className="flex-1">
            {isPending ? "מסנן..." : "סינון"}
          </Button>

          {searchParams.toString() && (
            <Button type="button" variant="ghost" onClick={clearFilters}>
              ניקוי
            </Button>
          )}
        </div>
      </form>

      {reports.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-500">לא נמצאו דיווחים שתואמים לסינון.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    תאריך
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    עובד
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    אתר עבודה
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    שעות
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    שעת התחלה וסיום
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                    סטטוס
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                    פעולות
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {reports.map((report) => {
                  const hours = calculateHours(
                    report.start_time,
                    report.end_time,
                    report.break_minutes
                  );

                  return (
                    <tr key={report.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">
                        {formatDate(report.work_date)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">
                        {report.employees.full_name}
                      </td>

                      <td className="px-4 py-3 text-sm text-slate-600">
                        {report.job_sites.name}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                        {formatHours(hours)} שעות
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                        {formatTime(report.start_time)} – {formatTime(report.end_time)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-sm">
                        <Badge variant={report.approved ? "success" : "warning"}>
                          {report.approved ? "מאושר" : "ממתין לאישור"}
                        </Badge>
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-left text-sm">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditReport(report)}
                        >
                          עריכה
                        </Button>

                        {!report.approved && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(report.id)}
                          >
                            אישור
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={!!editReport}
        onClose={() => setEditReport(null)}
        title="עריכת דיווח שעות"
        size="lg"
      >
        {editReport && (
          <AdminReportEditForm
            report={editReport}
            jobSites={jobSites}
            employees={employees}
            onSuccess={() => {
              setEditReport(null);
              router.refresh();
            }}
          />
        )}
      </Modal>
    </>
  );
}