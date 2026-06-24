import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { TimeReportForm } from "@/components/reports/TimeReportForm";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { TimeReport } from "@/types/database";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditReportPage({ params }: PageProps) {
  const employee = await requireAuth();
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: report }, { data: jobSites }] = await Promise.all([
    supabase
      .from("time_reports")
      .select("*")
      .eq("id", id)
      .eq("employee_id", employee.id)
      .single(),
    supabase
      .from("job_sites")
      .select("*")
      .eq("active", true)
      .order("name"),
  ]);

  if (!report) {
    redirect("/reports");
  }

  if (report.approved) {
    redirect("/reports");
  }

  return (
    <AppShell employee={employee}>
      <div className="mb-6">
        <Link
          href="/reports"
          className="text-sm font-medium text-cyan-700 hover:text-cyan-900"
        >
          חזרה לדיווחים שלי ←
        </Link>

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          עריכת דיווח שעות
        </h1>

        <p className="text-sm text-slate-500">
          ניתן לערוך רק דיווחים שעדיין לא אושרו
        </p>
      </div>

      <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <TimeReportForm
          jobSites={jobSites ?? []}
          report={report as TimeReport}
        />
      </div>
    </AppShell>
  );
}