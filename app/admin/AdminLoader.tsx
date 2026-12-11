"use client";

import { Suspense, lazy } from "react";

const AdminDashboard = lazy(() => import("./AdminDashboard"));

export function AdminLoader() {
  return (
    <Suspense fallback={<div style={{ minHeight: "60vh" }} aria-busy="true" />}>
      <AdminDashboard />
    </Suspense>
  );
}
