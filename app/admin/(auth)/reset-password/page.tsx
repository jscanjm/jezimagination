import Link from "next/link";
import { ResetForm } from "@/components/admin/AuthForms";
import { getAdmin } from "@/lib/auth";

export default async function ResetPage() {
  const admin = await getAdmin();
  if (!admin)
    return (
      <div className="space-y-3 text-center">
        <h1 className="font-serif text-2xl text-espresso">Link expired</h1>
        <p className="text-sm text-muted">This reset link is invalid or has expired.</p>
        <Link href="/admin/forgot-password" className="btn-primary">Request a new link</Link>
      </div>
    );
  return <ResetForm />;
}
