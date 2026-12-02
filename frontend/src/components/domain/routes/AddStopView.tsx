"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { RouteActionLink } from "./RouteActionLink";

export function AddStopView() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/routes/new");
  }, [router]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Añadir parada"
        subtitle="Las paradas se agregan desde el formulario de ruta."
        action={<RouteActionLink href="/routes/new" variant="secondary">Ir al formulario</RouteActionLink>}
      />
      <FeedbackBanner tone="info">Redirigiendo al formulario de ruta…</FeedbackBanner>
    </div>
  );
}
