import { notFound } from "next/navigation";
import { PageLayout } from "@/app/components/PageLayout";
import { AdminLoader } from "./AdminLoader";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const adminToken = process.env.ADMIN_LOCAL_TOKEN?.trim() ?? "";

  return (
    <PageLayout>
      <AdminLoader adminToken={adminToken} />
    </PageLayout>
  );
}
