"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/composed/FormField/FormField";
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

export function RouteFormView({ id }: RouteFormViewProps) {
  const router = useRouter();
  const isEditing = Boolean(id);
  const createRoute = useCreateRoute();
  const updateRoute = useUpdateRoute();
  const routeQuery = useRoute(id ?? "");
  const [draft, setDraft] = useState<RoutePayload>(emptyRouteDraft);
  const [hydrated, setHydrated] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [seededId, setSeededId] = useState<string | null>(null);
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (isEditing) return;

    const syncFromStorage = () => {
      setDraft(readRouteDraft());
      setDirty(false);
      setHydrated(true);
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
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id, routeQuery.data, seededId]);

  if (isEditing && routeQuery.isLoading) {
    return <p className="p-8 text-sm text-text-secondary" role="status">Cargando ruta…</p>;
  }

  if (isEditing && routeQuery.isError) {
    return <p className="p-8 text-sm text-text-secondary" role="alert">No se pudo cargar la ruta.</p>;
  }

  const isPending = isEditing ? updateRoute.isPending : createRoute.isPending;
  const isError = isEditing ? updateRoute.isError : createRoute.isError;

  function close() {
    if (!isEditing) clearRouteDraft();
    router.push(isEditing ? `/routes/${id}` : "/routes");
  }

  function updatePoint(index: number, axis: keyof RoutePointPayload, rawValue: string) {
    const parsed = Number(rawValue);
    const value = Number.isFinite(parsed) ? parsed : 0;
    setDraft((current) => ({
      ...current,
      points: current.points.map((point, position) =>
        position === index ? { ...point, [axis]: value } : point,
      ),
    }));
    setDirty(true);
  }

  function removePoint(index: number) {
    setDraft((current) => ({
      ...current,
      points: current.points.filter((_, position) => position !== index),
    }));
    setDirty(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (name === "") {
      setNameError(true);
      return;
    }

    const payload: RoutePayload = { ...draft, name };
    const options = {
      onSuccess: () => {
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
            <Button type="submit" form="route-form" disabled={isPending}>
              {isEditing ? "Guardar cambios" : "Guardar ruta"}
            </Button>
          </>
        }
      >
        <form className="space-y-6" id="route-form" onSubmit={handleSubmit}>
          <FormField label="Nombre" schemaKey="name" hint="Nombre operativo de la ruta.">
            <Input
              label="Nombre"
              hideLabel
              name="name"
              value={draft.name}
              placeholder="Ej. Ruta Norte — Planta Valencia"
              error={nameError && draft.name.trim() === "" ? "El nombre de la ruta es obligatorio." : undefined}
              onChange={(event) => {
                setDraft((current) => ({ ...current, name: event.target.value }));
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
                {draft.points.map((point, index) => (
                  <li
                    className="grid grid-cols-2 gap-3 rounded-control border border-border-subtle bg-surface-canvas p-3"
                    key={`${index}-${point.x}-${point.y}`}
                  >
                    <FormField label="Coordenada x" schemaKey="x">
                      <Input
                        label="Coordenada x"
                        hideLabel
                        mono
                        type="number"
                        step="any"
                        value={String(point.x)}
                        onChange={(event) => updatePoint(index, "x", event.target.value)}
                      />
                    </FormField>
                    <FormField label="Coordenada y" schemaKey="y">
                      <Input
                        label="Coordenada y"
                        hideLabel
                        mono
                        type="number"
                        step="any"
                        value={String(point.y)}
                        onChange={(event) => updatePoint(index, "y", event.target.value)}
                      />
                    </FormField>
                    <Button
                      className="col-span-2 justify-self-start"
                      size="sm"
                      variant="ghost"
                      aria-label={`Eliminar parada ${index + 1}`}
                      onClick={() => removePoint(index)}
                    >
                      Eliminar parada {index + 1}
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {isPending ? <p className="text-xs text-text-secondary" role="status">Guardando ruta…</p> : null}
          {isError ? <p className="text-xs text-text-secondary" role="alert">No se pudo guardar la ruta.</p> : null}
        </form>
      </Drawer>
    </div>
  );
}

export default RouteFormView;
