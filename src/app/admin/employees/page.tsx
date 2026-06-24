import { AppShell } from "@/components/layout/AppShell";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EmployeesClient } from "./EmployeesClient";

export default async function AdminEmployeesPage() {
  const employee = await requireAdmin();
  const supabase = await createClient();

  const { data: employees } = await supabase
    .from("employees")
    .select("*")
    .order("full_name");

  return (
    <AppShell employee={employee}>
      <EmployeesClient employees={employees ?? []} />
    </AppShell>
  );
}
