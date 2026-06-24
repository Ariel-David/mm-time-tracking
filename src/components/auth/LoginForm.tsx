"use client";

import { useState } from "react";
import { signIn } from "@/lib/actions/auth";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await signIn(formData);

    if (result?.error) {
      setError("פרטי ההתחברות שגויים. יש לבדוק אימייל וסיסמה ולנסות שוב.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" dir="rtl">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Input
        name="email"
        label="אימייל"
        type="email"
        required
        autoComplete="email"
        placeholder="name@example.com"
      />

      <Input
        name="password"
        label="סיסמה"
        type="password"
        required
        autoComplete="current-password"
        placeholder="הכניסי סיסמה"
      />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "מתחבר..." : "כניסה למערכת"}
      </Button>
    </form>
  );
}