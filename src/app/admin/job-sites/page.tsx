import { AppShell } from "@/components/layout/AppShell";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { JobSitesClient } from "./JobSitesClient";

export default async function AdminJobSitesPage() {
  const employee = await requireAdmin();
  const supabase = await createClient();

  const { data: jobSites } = await supabase
    .from("job_sites")
    .select("*")
    .order("name");

  return (
    <AppShell employee={employee}>
      <JobSitesClient jobSites={jobSites ?? []} />
    </AppShell>
  );
}
