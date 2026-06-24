import { createClient } from "@/lib/supabase/server";
import type { Employee } from "@/types/database";
import { NextResponse } from "next/server";

export async function requireAdminApi(): Promise<
  { employee: Employee } | NextResponse
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user.id)
    .single();

  const employee = data as Employee | null;

  if (!employee?.active || employee.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return { employee };
}
