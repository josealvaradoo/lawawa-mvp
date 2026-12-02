"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/composed/PageHeader/PageHeader";
import { useToast } from "@/components/providers/ToastProvider";
import { Card } from "@/components/ui/Card/Card";
import type { RoutePayload, RoutePointPayload } from "@/lib/types";
import { RouteActionLink } from "./RouteActionLink";
import { StopPicker } from "./StopPicker";
import { readRouteDraft, writeRouteDraft } from "./routeDraft";

export function AddStopView() {
  const router = useRouter();
  const toast = useToast();
  const [point, setPoint] = useState<RoutePointPayload | null>(null);
  const [draft] = useState<RoutePayload>(() => readRouteDraft());

  const handlePointSelect = useCallback((nextPoint: RoutePointPayload) => {
    setPoint(nextPoint);
  }, []);

  function handleAddPoint() {
    if (!point) return;
    const currentDraft = readRouteDraft();
    writeRouteDraft({ ...currentDraft, points: [...currentDraft.points, point] });
    toast.success("Parada añadida a la ruta.");
    router.push("/routes/new");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Añadir parada"
        subtitle="Coloca el marcador en el mapa para definir la siguiente parada de la ruta."
        action={<RouteActionLink href="/routes/new" variant="secondary">Volver al formulario</RouteActionLink>}
      />

      <Card title="Ubicación de la parada">
        <StopPicker
          points={draft.points}
          selectedPoint={point}
          onPointSelect={handlePointSelect}
          onAdd={handleAddPoint}
          routeName={draft.name || "sin nombre"}
        />
      </Card>
    </div>
  );
}
