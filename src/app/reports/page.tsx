import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ReportActions } from "@/components/reports/ReportActions";
import { requireAuth } from "@/lib/auth";
import { calculateHours, formatHours, formatTime, formatDate } from "@/lib/time-utils";
import { createClient } from "@/lib/supabase/server";
import type { TimeReportWithRelations } from "@/types/database";

export default async function EmployeeReportsPage() {
  const employee = await requireAuth();
  const supabase = await createClient();

  const { data: reports } = await supabase
    .from("time_reports")
    .select("*, job_sites(id, name, address)")
    .eq("employee_id", employee.id)
    .order("work_date", { ascending: false })
    .order("created_at", { ascending: false });

  const typedReports = (reports ?? []) as (TimeReportWithRelations & {
    job_sites: { id: string; name: string; address: string };
  })[];

  return (
    <AppShell employee={employee}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">הדיווחים שלי</h1>
          <p className="text-sm text-slate-500">
            צפייה בדיווחי שעות והוספת דיווח עבודה יומי
          </p>
        </div>

        <Link href="/reports/new">
          <Button>דיווח חדש</Button>
        </Link>
      </div>

      {typedReports.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-500">עדיין לא קיימים דיווחי שעות.</p>

          <Link href="/reports/new" className="mt-4 inline-block">
            <Button>יצירת דיווח ראשון</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* תצוגת מובייל - כרטיסים */}
          <div className="space-y-3 sm:hidden">
            {typedReports.map((report) => {
              const hours = calculateHours(
                report.start_time,
                report.end_time,
                report.break_minutes
              );

              return (
                <div
                  key={report.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {formatDate(report.work_date)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {report.job_sites.name}
                      </p>
                    </div>

                    <Badge variant={report.approved ? "success" : "warning"}>
                      {report.approved ? "מאושר" : "ממתין לאישור"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">שעות</p>
                      <p className="font-semibold text-slate-900">
                        {formatHours(hours)} שעות
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">זמן עבודה</p>
                      <p className="font-semibold text-slate-900">
                        {formatTime(report.start_time)} – {formatTime(report.end_time)}
                      </p>
                    </div>
                  </div>

                  {report.break_minutes > 0 && (
                    <p className="mt-3 text-xs text-slate-500">
                      הפסקה: {report.break_minutes} דקות
                    </p>
                  )}

                  {report.notes && (
                    <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                      {report.notes}
                    </p>
                  )}

                  <ReportActions
                    reportId={report.id}
                    approved={report.approved}
                  />
                </div>
              );
            })}
          </div>

          {/* תצוגת מחשב - טבלה */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      תאריך
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      אתר עבודה
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      שעות
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      שעות עבודה
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      סטטוס
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                      הערות
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                      פעולות
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {typedReports.map((report) => {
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

                        <td className="px-4 py-3 text-sm text-slate-900">
                          {report.job_sites.name}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                          {formatHours(hours)} שעות
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                          {formatTime(report.start_time)} – {formatTime(report.end_time)}
                          {report.break_minutes > 0 && (
                            <span className="mr-1 text-slate-400">
                              ({report.break_minutes} דקות הפסקה)
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-sm">
                          <Badge variant={report.approved ? "success" : "warning"}>
                            {report.approved ? "מאושר" : "ממתין לאישור"}
                          </Badge>
                        </td>

                        <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-500">
                          {report.notes || "—"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 text-left text-sm">
                          <ReportActions
                            reportId={report.id}
                            approved={report.approved}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}