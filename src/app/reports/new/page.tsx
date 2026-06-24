import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { TimeReportForm } from "@/components/reports/TimeReportForm";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function NewReportPage() {
  const employee = await requireAuth();
  const supabase = await createClient();

  const { data: jobSites } = await supabase
    .from("job_sites")
    .select("*")
    .eq("active", true)
    .order("name");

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
          דיווח שעות חדש
        </h1>

        <p className="text-sm text-slate-500">
          מילוי שעות עבודה עבור היום או עבור יום עבודה קודם
        </p>
      </div>

      <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {!jobSites || jobSites.length === 0 ? (
          <p className="text-sm text-slate-500">
            אין כרגע אתרי עבודה פעילים לבחירה. יש לפנות למנהל המערכת.
          </p>
        ) : (
          <TimeReportForm jobSites={jobSites} />
        )}
      </div>
    </AppShell>
  );
}