"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { Employee } from "@/types/database";
import { signOut } from "@/lib/actions/auth";

interface AppShellProps {
  employee: Employee;
  children: React.ReactNode;
}

export function AppShell({ employee, children }: AppShellProps) {
  const pathname = usePathname();
  const isAdmin = employee.role === "admin";

  const homeHref = isAdmin ? "/admin/reports" : "/reports";
  const isHomePage = pathname === homeHref;

  const navItems = isAdmin
    ? [
        { href: "/admin/reports", label: "דוחות שעות" },
        { href: "/admin/employees", label: "עובדים" },
        { href: "/admin/job-sites", label: "אתרי עבודה" },
      ]
    : [{ href: "/reports", label: "הדיווחים שלי" }];

  return (
    <div className="min-h-full bg-slate-50" dir="rtl">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-6">
              <Link href={homeHref} className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-950 p-1.5 shadow-sm">
                  <img
                    src="/logo.png"
                    alt="מ.מ אחזקות"
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    מ.מ אחזקות
                  </p>
                  <p className="hidden text-xs text-slate-500 sm:block">
                    עבודות איטום, חשמל ושיפוצים כלליים
                  </p>
                </div>
              </Link>

              <nav className="hidden items-center gap-1 sm:flex">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      pathname.startsWith(item.href)
                        ? "bg-cyan-50 text-cyan-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium text-slate-900">
                  {employee.full_name}
                </p>
                <p className="text-xs text-slate-500">
                  {employee.role === "admin" ? "מנהל" : "עובד"}
                </p>
              </div>

              <form action={signOut}>
                <button
                  type="submit"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  התנתקות
                </button>
              </form>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 overflow-x-auto sm:hidden">
            {!isHomePage && (
              <Link
                href={homeHref}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
              >
                חזרה לבית ←
              </Link>
            )}

            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  pathname.startsWith(item.href)
                    ? "bg-cyan-100 text-cyan-800"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {!isHomePage && (
            <div className="mt-4 hidden sm:block">
              <Link
                href={homeHref}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 hover:text-slate-900"
              >
                חזרה לדף הבית ←
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}