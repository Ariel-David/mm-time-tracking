import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AdminReportsClient } from "./AdminReportsClient";
import type { TimeReportWithRelations } from "@/types/database";

interface PageProps {
  searchParams: Promise<{
    employee_id?: string;
    job_site_id?: string;
    date_from?: string;
    date_to?: string;
  }>;
}

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const employee = await requireAdmin();
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("time_reports")
    .select("*, employees(id, full_name, email), job_sites(id, name, address)")
    .order("work_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (params.employee_id) {
    query = query.eq("employee_id", params.employee_id);
  }
  if (params.job_site_id) {
    query = query.eq("job_site_id", params.job_site_id);
  }
  if (params.date_from) {
    query = query.gte("work_date", params.date_from);
  }
  if (params.date_to) {
    query = query.lte("work_date", params.date_to);
  }

  const [{ data: reports }, { data: employees }, { data: jobSites }] =
    await Promise.all([
      query,
      supabase.from("employees").select("*").order("full_name"),
      supabase.from("job_sites").select("*").order("name"),
    ]);

  return (
    <AppShell employee={employee}>
<Suspense fallback={<div className="text-slate-500">טוען דוחות...</div>}>        <AdminReportsClient
          reports={(reports ?? []) as TimeReportWithRelations[]}
          employees={employees ?? []}
          jobSites={jobSites ?? []}
          filters={{
            employee_id: params.employee_id,
            job_site_id: params.job_site_id,
            date_from: params.date_from,
            date_to: params.date_to,
          }}
        />
      </Suspense>
    </AppShell>
  );
}
