"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { JobSiteForm } from "@/components/job-sites/JobSiteForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { deactivateJobSite, deleteJobSite } from "@/lib/actions/job-sites";
import type { JobSite } from "@/types/database";

interface JobSitesClientProps {
  jobSites: JobSite[];
}

export function JobSitesClient({ jobSites }: JobSitesClientProps) {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const [editSite, setEditSite] = useState<JobSite | null>(null);

  async function handleDeactivate(id: string, name: string) {
    if (
      !confirm(
        `להשבית את אתר העבודה "${name}"? לאחר ההשבתה העובדים לא יוכלו לבחור אותו בדיווחים חדשים.`
      )
    ) {
      return;
    }

    await deactivateJobSite(id);
    router.refresh();
  }
  async function handleDelete(id: string, name: string) {
    if (
      !confirm(
        `למחוק את אתר העבודה "${name}"? פעולה זו אפשרית רק אם אין עליו דיווחי שעות קיימים.`
      )
    ) {
      return;
    }
  
    const result = await deleteJobSite(id);
  
    if (result?.error) {
      alert(result.error);
      return;
    }
  
    router.refresh();
  }
  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">אתרי עבודה</h1>
          <p className="text-sm text-slate-500">
            ניהול אתרי עבודה וכתובות לפרויקטים בשטח
          </p>
        </div>

        <Button onClick={() => setShowCreate(true)}>הוספת אתר עבודה</Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  שם אתר
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                  כתובת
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
              {jobSites.map((site) => (
                <tr key={site.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                    {site.name}
                  </td>

                  <td className="px-4 py-3 text-sm text-slate-600">
                    {site.address}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-sm">
                    <Badge variant={site.active ? "success" : "neutral"}>
                      {site.active ? "פעיל" : "לא פעיל"}
                    </Badge>
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-left text-sm">
  <div className="flex items-center justify-end gap-1">
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setEditSite(site)}
    >
      עריכה
    </Button>

    {site.active && (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDeactivate(site.id, site.name)}
      >
        השבתה
      </Button>
    )}

    <Button
      variant="ghost"
      size="sm"
      onClick={() => handleDelete(site.id, site.name)}
      className="text-red-600 hover:bg-red-50 hover:text-red-700"
    >
      מחיקה
    </Button>
  </div>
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
        title="הוספת אתר עבודה"
      >
        <JobSiteForm
          onSuccess={() => {
            setShowCreate(false);
            router.refresh();
          }}
        />
      </Modal>

      <Modal
        open={!!editSite}
        onClose={() => setEditSite(null)}
        title="עריכת אתר עבודה"
      >
        {editSite && (
          <JobSiteForm
            jobSite={editSite}
            onSuccess={() => {
              setEditSite(null);
              router.refresh();
            }}
          />
        )}
      </Modal>
    </>
  );
}