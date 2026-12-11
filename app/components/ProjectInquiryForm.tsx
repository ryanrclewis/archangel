"use client";

import { Suspense, lazy } from "react";

const SmartHomeInquiryForm = lazy(() =>
  import("./SmartHomeInquiryForm").then((mod) => ({ default: mod.SmartHomeInquiryForm })),
);

const BusinessSchoolItInquiryForm = lazy(() =>
  import("./BusinessSchoolItInquiryForm").then((mod) => ({
    default: mod.BusinessSchoolItInquiryForm,
  })),
);

export function ProjectInquiryForm({
  inquiryType,
  contactEmail,
}: {
  inquiryType: "smart-home" | "it-environments";
  contactEmail: string;
}) {
  return (
    <Suspense fallback={<div style={{ minHeight: "16rem" }} aria-busy="true" />}>
      {inquiryType === "smart-home" ? (
        <SmartHomeInquiryForm contactEmail={contactEmail} />
      ) : (
        <BusinessSchoolItInquiryForm contactEmail={contactEmail} />
      )}
    </Suspense>
  );
}
