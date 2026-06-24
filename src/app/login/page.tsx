import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div
      className="flex min-h-full flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-white px-4"
      dir="rtl"
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
        <div className="mx-auto mb-5 flex h-32 w-32 items-center justify-center">
  <img
    src="/logo.png"
    alt="מ.מ אחזקות"
    className="h-full w-full object-contain"
  />
</div>

          <h1 className="text-3xl font-bold text-slate-900">
            מ.מ אחזקות
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            מערכת דיווח שעות לעובדי שטח
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          {params.error === "inactive" && (
            <div className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              החשבון שלך אינו פעיל. יש לפנות למנהל המערכת.
            </div>
          )}

          <LoginForm />
        </div>
      </div>
    </div>
  );
}