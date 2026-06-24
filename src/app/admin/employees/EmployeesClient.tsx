"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EmployeeForm } from "@/components/employees/EmployeeForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { deactivateEmployee } from "@/lib/actions/employees";
import type { Employee } from "@/types/database";

interface EmployeesClientProps {
  employees: Employee[];
}

export function EmployeesClient({ employees }: EmployeesClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);

  async function handleDeactivate(id: string, name: string) {
    if (!confirm(`להשבית את העובד/ת ${name}? לאחר ההשבתה לא תהיה אפשרות להתחבר למערכת.`)) {
      return;
    }

    await deactivateEmployee(id);
    router.refresh();
  }

  function getRoleLabel(role: string) {
    if (role === "admin") return "מנהל";
    return "עובד";
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">עובדים</h1>
          <p className="text-sm text-slate-500">
            ניהול עובדים, פרטי התחברות והרשאות במערכת
          </p>
        </div>

        <Button onClick={() => setShowCreate(true)}>הוספת עובד</Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  שם
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  אימייל
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  טלפון
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  תפקיד
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  סטטוס
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                  פעולות
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                    {emp.full_name}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                    {emp.email}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                    {emp.phone || "—"}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                    {getRoleLabel(emp.role)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <Badge variant={emp.active ? "success" : "neutral"}>
                      {emp.active ? "פעיל" : "לא פעיל"}
                    </Badge>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-left text-sm">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditEmployee(emp)}
                    >
                      עריכה
                    </Button>

                    {emp.active && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeactivate(emp.id, emp.full_name)}
                      >
                        השבתה
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="הוספת עובד"
      >
        <EmployeeForm
          onSuccess={() => {
            setShowCreate(false);
            router.refresh();
          }}
        />
      </Modal>

      <Modal
        open={!!editEmployee}
        onClose={() => setEditEmployee(null)}
        title="עריכת עובד"
      >
        {editEmployee && (
          <EmployeeForm
            employee={editEmployee}
            onSuccess={() => {
              setEditEmployee(null);
              router.refresh();
            }}
          />
        )}
      </Modal>
    </>
  );
}