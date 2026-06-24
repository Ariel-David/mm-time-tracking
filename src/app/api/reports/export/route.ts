import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api-auth";
import { createClient } from "@/lib/supabase/server";
import { calculateHours, formatHours } from "@/lib/time-utils";
import type { TimeReportWithRelations } from "@/types/database";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (auth instanceof NextResponse) return auth;

  const supabase = await createClient();
  const { searchParams } = request.nextUrl;
  const employeeId = searchParams.get("employee_id");
  const jobSiteId = searchParams.get("job_site_id");
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");

  let query = supabase
    .from("time_reports")
    .select("*, employees(full_name, email), job_sites(name, address)")
    .order("work_date", { ascending: false });

  if (employeeId) query = query.eq("employee_id", employeeId);
  if (jobSiteId) query = query.eq("job_site_id", jobSiteId);
  if (dateFrom) query = query.gte("work_date", dateFrom);
  if (dateTo) query = query.lte("work_date", dateTo);

  const { data: reports, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const typedReports = (reports ?? []) as TimeReportWithRelations[];

  const headers = [
    "Date",
    "Employee",
    "Email",
    "Job Site",
    "Address",
    "Start Time",
    "End Time",
    "Break (min)",
    "Hours Worked",
    "Notes",
    "Approved",
    "Submitted At",
  ];

  const rows = typedReports.map((report) => {
    const hours = calculateHours(
      report.start_time,
      report.end_time,
      report.break_minutes
    );

    return [
      report.work_date,
      report.employees.full_name,
      report.employees.email,
      report.job_sites.name,
      report.job_sites.address,
      report.start_time.slice(0, 5),
      report.end_time.slice(0, 5),
      report.break_minutes.toString(),
      formatHours(hours),
      report.notes ?? "",
      report.approved ? "Yes" : "No",
      report.created_at,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  return new NextResponse(csvContent, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="time-reports-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}
