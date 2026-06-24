"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { createEmployee, updateEmployee } from "@/lib/actions/employees";
import type { Employee } from "@/types/database";

interface EmployeeFormProps {
  employee?: Employee;
  onSuccess: () => void;
}

export function EmployeeForm({ employee, onSuccess }: EmployeeFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = employee
      ? await updateEmployee(employee.id, formData)
      : await createEmployee(formData);

    setLoading(false);

    if (result.error) {
      setError("אירעה שגיאה בשמירת העובד. יש לבדוק את הפרטים ולנסות שוב.");
      return;
    }

    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Input
        name="full_name"
        label="שם מלא"
        required
        defaultValue={employee?.full_name ?? ""}
      />

      {!employee && (
        <>
          <Input
            name="email"
            label="אימייל"
            type="email"
            required
            placeholder="name@example.com"
          />

          <Input
            name="password"
            label="סיסמה"
            type="password"
            required
            minLength={8}
            placeholder="לפחות 8 תווים"
          />
        </>
      )}

      {employee && (
        <Input
          name="email_display"
          label="אימייל"
          value={employee.email}
          disabled
          readOnly
        />
      )}

      <Input
        name="phone"
        label="טלפון"
        type="tel"
        defaultValue={employee?.phone ?? ""}
        placeholder="050-0000000"
      />

      <Select
        name="role"
        label="תפקיד"
        defaultValue={employee?.role ?? "employee"}
        options={[
          { value: "employee", label: "עובד" },
          { value: "admin", label: "מנהל" },
        ]}
      />

      {employee && (
        <Select
          name="active"
          label="סטטוס"
          defaultValue={employee.active ? "true" : "false"}
          options={[
            { value: "true", label: "פעיל" },
            { value: "false", label: "לא פעיל" },
          ]}
        />
      )}

      <div className="flex gap-3 pt-2">
        <Button type="submit" disabled={loading} className="w-full">
          {loading
            ? "שומר..."
            : employee
              ? "עדכון עובד"
              : "יצירת עובד"}
        </Button>
      </div>
    </form>
  );
}