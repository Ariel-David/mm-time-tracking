import { createClient } from "@/lib/supabase/server";
import type { Employee } from "@/types/database";
import { redirect } from "next/navigation";

export async function getCurrentEmployee(): Promise<Employee | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user.id)
    .single();

  return data as Employee | null;
}

export async function requireAuth(): Promise<Employee> {
  const employee = await getCurrentEmployee();
  if (!employee || !employee.active) {
    redirect("/login");
  }
  return employee;
}

export async function requireAdmin(): Promise<Employee> {
  const employee = await requireAuth();
  if (employee.role !== "admin") {
    redirect("/reports");
  }
  return employee;
}
