"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAuth, requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createTimeReport(formData: FormData) {
  const employee = await requireAuth();

  const jobSiteId = formData.get("job_site_id") as string;
  const workDate = formData.get("work_date") as string;
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;
  const breakMinutes = parseInt(formData.get("break_minutes") as string) || 0;
  const notes = (formData.get("notes") as string) || null;

  if (!jobSiteId || !workDate || !startTime || !endTime) {
    return { error: "יש למלא את כל שדות החובה." };
  }

  if (endTime <= startTime) {
    return { error: "שעת הסיום חייבת להיות אחרי שעת ההתחלה." };
  }

  const supabase = await createClient();

  const { error } = await supabase.from("time_reports").insert({
    employee_id: employee.id,
    job_site_id: jobSiteId,
    work_date: workDate,
    start_time: startTime,
    end_time: endTime,
    break_minutes: breakMinutes,
    notes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/reports");
  revalidatePath("/admin/reports");

  return { success: true };
}

export async function updateTimeReport(reportId: string, formData: FormData) {
  const employee = await requireAuth();

  const jobSiteId = formData.get("job_site_id") as string;
  const workDate = formData.get("work_date") as string;
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;
  const breakMinutes = parseInt(formData.get("break_minutes") as string) || 0;
  const notes = (formData.get("notes") as string) || null;

  if (!jobSiteId || !workDate || !startTime || !endTime) {
    return { error: "יש למלא את כל שדות החובה." };
  }

  if (endTime <= startTime) {
    return { error: "שעת הסיום חייבת להיות אחרי שעת ההתחלה." };
  }

  const supabase = await createClient();

  const { data: report, error: fetchError } = await supabase
    .from("time_reports")
    .select("id, employee_id, approved")
    .eq("id", reportId)
    .single();

  if (fetchError || !report) {
    return { error: "הדיווח לא נמצא." };
  }

  if (report.employee_id !== employee.id) {
    return { error: "אין לך הרשאה לערוך את הדיווח הזה." };
  }

  if (report.approved) {
    return { error: "לא ניתן לערוך דיווח שכבר אושר." };
  }

  const { data: updatedRows, error: updateError } = await supabase
    .from("time_reports")
    .update({
      job_site_id: jobSiteId,
      work_date: workDate,
      start_time: startTime,
      end_time: endTime,
      break_minutes: breakMinutes,
      notes,
    })
    .eq("id", reportId)
    .eq("employee_id", employee.id)
    .eq("approved", false)
    .select("id");

  if (updateError) {
    return { error: updateError.message };
  }

  if (!updatedRows || updatedRows.length === 0) {
    return {
      error:
        "הדיווח לא עודכן. ייתכן שאין הרשאת עדכון בטבלת time_reports ב-Supabase.",
    };
  }

  revalidatePath("/reports");
  revalidatePath("/admin/reports");

  return { success: true };
}

export async function deleteTimeReport(reportId: string) {
  const employee = await requireAuth();
  const supabase = await createClient();

  const { data: report, error: fetchError } = await supabase
    .from("time_reports")
    .select("id, employee_id, approved")
    .eq("id", reportId)
    .single();

  if (fetchError || !report) {
    return { error: "הדיווח לא נמצא." };
  }

  if (report.employee_id !== employee.id) {
    return { error: "אין לך הרשאה למחוק את הדיווח הזה." };
  }

  if (report.approved) {
    return { error: "לא ניתן למחוק דיווח שכבר אושר." };
  }

  const { data: deletedRows, error: deleteError } = await supabase
    .from("time_reports")
    .delete()
    .eq("id", reportId)
    .eq("employee_id", employee.id)
    .eq("approved", false)
    .select("id");

  if (deleteError) {
    return { error: deleteError.message };
  }

  if (!deletedRows || deletedRows.length === 0) {
    return {
      error:
        "הדיווח לא נמחק. כנראה שאין הרשאת מחיקה בטבלת time_reports ב-Supabase.",
    };
  }

  revalidatePath("/reports");
  revalidatePath("/admin/reports");

  return { success: true };
}

export async function approveTimeReport(reportId: string) {
  await requireAdmin();

  const supabase = await createClient();

  const { error } = await supabase
    .from("time_reports")
    .update({ approved: true })
    .eq("id", reportId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/reports");
  revalidatePath("/reports");

  return { success: true };
}

export async function adminUpdateTimeReport(reportId: string, formData: FormData) {
  await requireAdmin();

  const jobSiteId = formData.get("job_site_id") as string;
  const workDate = formData.get("work_date") as string;
  const startTime = formData.get("start_time") as string;
  const endTime = formData.get("end_time") as string;
  const breakMinutes = parseInt(formData.get("break_minutes") as string) || 0;
  const notes = (formData.get("notes") as string) || null;
  const approved = formData.get("approved") === "true";

  if (!jobSiteId || !workDate || !startTime || !endTime) {
    return { error: "יש למלא את כל שדות החובה." };
  }

  if (endTime <= startTime) {
    return { error: "שעת הסיום חייבת להיות אחרי שעת ההתחלה." };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("time_reports")
    .update({
      job_site_id: jobSiteId,
      work_date: workDate,
      start_time: startTime,
      end_time: endTime,
      break_minutes: breakMinutes,
      notes,
      approved,
    })
    .eq("id", reportId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/reports");
  revalidatePath("/reports");

  return { success: true };
}