"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FeedbackBanner } from "@/components/composed/FeedbackBanner/FeedbackBanner";
import { FormErrorSummary, type FormErrorItem } from "@/components/composed/FormErrorSummary/FormErrorSummary";
import { FormField } from "@/components/composed/FormField/FormField";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Hint } from "@/components/ui/Hint/Hint";
import { Input } from "@/components/ui/Input/Input";
import { useCreateRoute, useRoute, useUpdateRoute } from "@/hooks/routes/useRoutes";
import type { RoutePayload, RoutePointPayload } from "@/lib/types";
import { RouteActionLink } from "./RouteActionLink";
import { clearRouteDraft, emptyRouteDraft, readRouteDraft, writeRouteDraft } from "./routeDraft";

export interface RouteFormViewProps {
  id?: string;
}

type Axis = keyof RoutePointPayload;
type CoordinateErrors = Record<string, string>;

function coordinateKey(index: number, axis: Axis): string {
  return `${index}-${axis}`;
}

function coordinateError(raw: string, axis: Axis, index: number): string {
  const field = `La coordenada ${axis} de la parada ${index + 1}`;
  if (raw.trim() === "") return `${field} es obligatoria.`;
  if (!Number.isFinite(Number(raw))) return `${field} no es válida.`;
  return "";
}

export function RouteFormView({ id }: RouteFormViewProps) {
  const router = useRouter();
  const toast = useToast();
  const isEditing = Boolean(id);
  const createRoute = useCreateRoute();
  const updateRoute = useUpdateRoute();
  const routeQuery = useRoute(id ?? "");
  const [draft, setDraft] = useState<RoutePayload>(emptyRouteDraft);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [seededId, setSeededId] = useState<string | null>(null);
  const [nameError, setNameError] = useState("");
  const [coordinateInputs, setCoordinateInputs] = useState<Record<string, string>>({});
  const [coordinateErrors, setCoordinateErrors] = useState<CoordinateErrors>({});
  const [confirmingIndex, setConfirmingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (isEditing) return;

    const syncFromStorage = () => {
      setDraft(readRouteDraft());
      setDirty(false);
      setHydrated(true);
      setNameError("");
      setCoordinateInputs({});
      setCoordinateErrors({});
      setConfirmingIndex(null);
    };

    syncFromStorage();
    window.addEventListener("pageshow", syncFromStorage);
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") syncFromStorage();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("pageshow", syncFromStorage);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing && hydrated && dirty) writeRouteDraft(draft);
  }, [draft, dirty, hydrated, isEditing]);

  useEffect(() => {
    if (!id || !routeQuery.data || seededId === id) return;
    const route = routeQuery.data;
    const timer = window.setTimeout(() => {
      setDraft({
        name: route.name,
        points: route.points.map((point) => ({ x: point.x, y: point.y })),
      });
      setSeededId(id);
      setNameError("");
      setCoordinateInputs({});
      setCoordinateErrors({});
      setConfirmingIndex(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id, routeQuery.data, seededId]);

  if (isEditing && routeQuery.isLoading) {
    return (
      <div className="min-h-[70vh] p-8">
        <FeedbackBanner tone="loading">Cargando ruta…</FeedbackBanner>
      </div>
    );
  }

  if (isEditing && routeQuery.isError) {
    return (
      <div className="min-h-[70vh] p-8">
        <FeedbackBanner tone="error" onRetry={() => { void routeQuery.refetch?.(); }}>
          No se pudo cargar la ruta.
        </FeedbackBanner>
      </div>
    );
  }

  const isPending = isEditing ? updateRoute.isPending : createRoute.isPending;
  const isError = isEditing ? updateRoute.isError : createRoute.isError;
  const errorItems: FormErrorItem[] = [
    ...(nameError ? [{ id: "name", label: "Nombre", message: nameError }] : []),
    ...Object.entries(coordinateErrors).map(([key, message]) => {
      const [index, axis] = key.split("-");
      return {
        id: `point-${key}`,
        label: `Coordenada ${axis} de la parada ${Number(index) + 1}`,
        message,
      };
    }),
  ];

  function close() {
    if (!isEditing) clearRouteDraft();
    router.push(isEditing ? `/routes/${id}` : "/routes");
  }

  function updatePoint(index: number, axis: Axis, rawValue: string) {
    const key = coordinateKey(index, axis);
    setCoordinateInputs((current) => ({ ...current, [key]: rawValue }));
    setCoordinateErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });

    const parsed = Number(rawValue);
    if (rawValue.trim() === "" || !Number.isFinite(parsed)) return;

    setDraft((current) => ({
      ...current,
      points: current.points.map((point, position) =>
        position === index ? { ...point, [axis]: parsed } : point,
      ),
    }));
    setDirty(true);
  }

  function removePoint(index: number) {
    setDraft((current) => ({
      ...current,
      points: current.points.filter((_, position) => position !== index),
    }));
    setCoordinateInputs({});
    setCoordinateErrors({});
    setConfirmingIndex(null);
    setDirty(true);
  }

  function validateBeforeSave(): FormErrorItem[] {
    const items: FormErrorItem[] = [];
    const nextCoordinateErrors: CoordinateErrors = {};

    if (draft.name.trim() === "") {
      const message = "El nombre de la ruta es obligatorio.";
      items.push({ id: "name", label: "Nombre", message });
    }

    draft.points.forEach((point, index) => {
      (["x", "y"] as const).forEach((axis) => {
        const key = coordinateKey(index, axis);
        const raw = coordinateInputs[key] ?? String(point[axis]);
        const message = coordinateError(raw, axis, index);
        if (message === "") return;
        nextCoordinateErrors[key] = message;
        items.push({
          id: `point-${key}`,
          label: `Coordenada ${axis} de la parada ${index + 1}`,
          message,
        });
      });
    });

    setNameError(items.find((item) => item.id === "name")?.message ?? "");
    setCoordinateErrors(nextCoordinateErrors);
    return items;
  }

  function saveDraft() {
    if (validateBeforeSave().length > 0) return;

    const payload: RoutePayload = { ...draft, name: draft.name.trim() };
    const options = {
      onSuccess: () => {
        toast.success(isEditing ? "Ruta actualizada correctamente." : "Ruta creada correctamente.");
        if (!isEditing) clearRouteDraft();
        router.push(isEditing ? `/routes/${id}` : "/routes");
      },
    };

    if (isEditing && id) {
      updateRoute.mutate({ id, payload }, options);
    } else {
      createRoute.mutate(payload, options);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveDraft();
  }

  return (
    <div className="min-h-[70vh]">
      <Drawer
        open
        title={isEditing ? "Editar ruta" : "Nueva ruta"}
        onClose={close}
        width="sm"
        footer={
          <>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
            <Button type="submit" form="route-form" busy={isPending}>
              {isEditing ? "Guardar cambios" : "Guardar ruta"}
            </Button>
          </>
        }
      >
        <form className="space-y-6" id="route-form" onSubmit={handleSubmit} noValidate>
          <FormErrorSummary errors={errorItems} />

          <FormField label="Nombre" schemaKey="name" hint="Nombre operativo de la ruta." error={nameError}>
            <Input
              id="name"
              label="Nombre"
              hideLabel
              name="name"
              value={draft.name}
              placeholder="Ej. Ruta Norte — Planta Valencia"
              onChange={(event) => {
                setDraft((current) => ({ ...current, name: event.target.value }));
                setNameError("");
                setDirty(true);
              }}
            />
          </FormField>

          <section aria-label="Paradas" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-text-secondary">
                Paradas <span className="font-wawa-mono text-text-muted">points</span>
              </p>
              {isEditing ? null : (
                <RouteActionLink href="/routes/add-stop" variant="secondary">
                  + Añadir parada
                </RouteActionLink>
              )}
            </div>

            {draft.points.length === 0 ? (
              <Hint>Todavía no hay paradas. Añade la primera desde el mapa.</Hint>
            ) : (
              <ol className="space-y-3">
                {draft.points.map((point, index) => {
                  const xKey = coordinateKey(index, "x");
                  const yKey = coordinateKey(index, "y");
                  return (
                    <li
                      className="grid grid-cols-2 gap-3 rounded-control border border-border-subtle bg-surface-canvas p-3"
                      key={`${index}-${point.x}-${point.y}`}
                    >
                      <FormField label="Coordenada x" schemaKey="x">
                        <Input
                          id={`point-${xKey}`}
                          label="Coordenada x"
                          hideLabel
                          mono
                          type="number"
                          step="any"
                          value={coordinateInputs[xKey] ?? String(point.x)}
                          error={coordinateErrors[xKey]}
                          onChange={(event) => updatePoint(index, "x", event.target.value)}
                        />
                      </FormField>
                      <FormField label="Coordenada y" schemaKey="y">
                        <Input
                          id={`point-${yKey}`}
                          label="Coordenada y"
                          hideLabel
                          mono
                          type="number"
                          step="any"
                          value={coordinateInputs[yKey] ?? String(point.y)}
                          error={coordinateErrors[yKey]}
                          onChange={(event) => updatePoint(index, "y", event.target.value)}
                        />
                      </FormField>
                      {confirmingIndex === index ? (
                        <div
                          aria-label={`Confirmación para eliminar la parada ${index + 1}`}
                          className="col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-control border border-status-incident-text bg-status-incident-bg p-2 text-xs text-status-incident-text"
                          role="alert"
                        >
                          <span className="font-semibold">¿Eliminar esta parada?</span>
                          <div className="flex gap-2">
                            <Button size="sm" variant="secondary" onClick={() => setConfirmingIndex(null)}>
                              Cancelar
                            </Button>
                            <Button size="sm" onClick={() => removePoint(index)}>Confirmar</Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          className="col-span-2 justify-self-start"
                          size="sm"
                          variant="ghost"
                          aria-label={`Eliminar parada ${index + 1}`}
                          onClick={() => setConfirmingIndex(index)}
                        >
                          Eliminar parada {index + 1}
                        </Button>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          {isPending ? <FeedbackBanner tone="loading">Guardando ruta…</FeedbackBanner> : null}
          {isError ? (
            <FeedbackBanner tone="error" onRetry={saveDraft}>
              No se pudo guardar la ruta. Inténtalo de nuevo.
            </FeedbackBanner>
          ) : null}
        </form>
      </Drawer>
    </div>
  );
}

export default RouteFormView;
