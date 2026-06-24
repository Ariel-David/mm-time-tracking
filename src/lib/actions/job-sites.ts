"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createJobSite(formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const address = formData.get("address") as string;

  if (!name || !address) {
    return { error: "Name and address are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("job_sites").insert({
    name,
    address,
    active: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/job-sites");
  return { success: true };
}

export async function updateJobSite(jobSiteId: string, formData: FormData) {
  await requireAdmin();

  const name = formData.get("name") as string;
  const address = formData.get("address") as string;
  const active = formData.get("active") === "true";

  if (!name || !address) {
    return { error: "Name and address are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("job_sites")
    .update({ name, address, active })
    .eq("id", jobSiteId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/job-sites");
  revalidatePath("/reports");
  return { success: true };
}

export async function deactivateJobSite(jobSiteId: string) {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase
    .from("job_sites")
    .update({ active: false })
    .eq("id", jobSiteId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/job-sites");
  return { success: true };
}

export async function deleteJobSite(id: string) {
  const supabase = await createClient();

  const { data: existingReports, error: reportsError } = await supabase
    .from("time_reports")
    .select("id")
    .eq("job_site_id", id)
    .limit(1);

  if (reportsError) {
    return { error: "אירעה שגיאה בבדיקת דיווחים קיימים." };
  }

  if (existingReports && existingReports.length > 0) {
    return {
      error:
        "לא ניתן למחוק אתר עבודה שכבר קיימים עליו דיווחי שעות. אפשר להפוך אותו ללא פעיל במקום למחוק.",
    };
  }

  const { error } = await supabase.from("job_sites").delete().eq("id", id);

  if (error) {
    return { error: "אירעה שגיאה במחיקת אתר העבודה." };
  }

  return { success: true };
}