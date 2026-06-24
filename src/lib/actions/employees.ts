"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { UserRole } from "@/types/database";

export async function createEmployee(formData: FormData) {
  await requireAdmin();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("full_name") as string;
  const phone = (formData.get("phone") as string) || null;
  const role = (formData.get("role") as UserRole) || "employee";

  if (!email || !password || !fullName) {
    return { error: "Email, password, and full name are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const adminClient = createAdminClient();

  const { data: authUser, error: authError } =
    await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (authError) {
    return { error: authError.message };
  }

  const { error: dbError } = await adminClient.from("employees").insert({
    user_id: authUser.user.id,
    email,
    full_name: fullName,
    phone,
    role,
    active: true,
  });

  if (dbError) {
    await adminClient.auth.admin.deleteUser(authUser.user.id);
    return { error: dbError.message };
  }

  revalidatePath("/admin/employees");
  return { success: true };
}

export async function updateEmployee(employeeId: string, formData: FormData) {
  await requireAdmin();

  const fullName = formData.get("full_name") as string;
  const phone = (formData.get("phone") as string) || null;
  const role = formData.get("role") as UserRole;
  const active = formData.get("active") === "true";

  if (!fullName) {
    return { error: "Full name is required." };
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient
    .from("employees")
    .update({ full_name: fullName, phone, role, active })
    .eq("id", employeeId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/employees");
  return { success: true };
}

export async function deactivateEmployee(employeeId: string) {
  await requireAdmin();

  const adminClient = createAdminClient();

  const { data: employee } = await adminClient
    .from("employees")
    .select("user_id")
    .eq("id", employeeId)
    .single();

  if (!employee) {
    return { error: "Employee not found." };
  }

  const { error } = await adminClient
    .from("employees")
    .update({ active: false })
    .eq("id", employeeId);

  if (error) {
    return { error: error.message };
  }

  await adminClient.auth.admin.signOut(employee.user_id, "global");

  revalidatePath("/admin/employees");
  return { success: true };
}
