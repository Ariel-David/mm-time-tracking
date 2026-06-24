"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { deleteTimeReport } from "@/lib/actions/reports";

interface ReportActionsProps {
  reportId: string;
  approved: boolean;
}

export function ReportActions({ reportId, approved }: ReportActionsProps) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("למחוק את הדיווח? פעולה זו אפשרית רק לדיווח שלא אושר.")) {
      return;
    }

    const result = await deleteTimeReport(reportId);

    if (result?.error) {
      alert(result.error);
      return;
    }

    router.refresh();
  }

  if (approved) {
    return null;
  }

  return (
    <div className="mt-3 flex gap-2 sm:mt-0">
      <Link href={`/reports/${reportId}/edit`} className="flex-1 sm:flex-none">
        <Button type="button" variant="secondary" size="sm" className="w-full">
          עריכה
        </Button>
      </Link>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleDelete}
        className="flex-1 text-red-600 hover:bg-red-50 hover:text-red-700 sm:flex-none"
      >
        מחיקה
      </Button>
    </div>
  );
}