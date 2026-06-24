import { redirect } from "next/navigation";
import { getCurrentEmployee } from "@/lib/auth";

export default async function HomePage() {
  const employee = await getCurrentEmployee();

  if (!employee) {
    redirect("/login");
  }

  redirect(employee.role === "admin" ? "/admin/reports" : "/reports");
}
