"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signIn(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Authentication failed" };
  }

  const { data } = await supabase
    .from("employees")
    .select("role, active")
    .eq("user_id", user.id)
    .single();

  const employee = data as { role: string; active: boolean } | null;

  if (!employee || !employee.active) {
    await supabase.auth.signOut();
    return { error: "Your account is inactive. Contact your administrator." };
  }

  redirect(employee.role === "admin" ? "/admin/reports" : "/reports");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
