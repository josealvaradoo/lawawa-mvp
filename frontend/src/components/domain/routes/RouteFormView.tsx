"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FormField } from "@/components/composed/FormField/FormField";
import { Button } from "@/components/ui/Button/Button";
import { Drawer } from "@/components/ui/Drawer/Drawer";
import { Hint } from "@/components/ui/Hint/Hint";
import { Input } from "@/components/ui/Input/Input";
import { Toggle } from "@/components/ui/Toggle/Toggle";
import { useAppState } from "@/hooks/useAppState";
import type { CreateRouteInput, RoutePoint } from "@/lib/types";
import { RouteActionLink } from "./RouteActionLink";
import { clearRouteDraft, emptyRouteDraft, readRouteDraft, writeRouteDraft } from "./routeDraft";

export function RouteFormView() {
  const router = useRouter();
  const { addRoute } = useAppState();
  const [draft, setDraft] = useState<CreateRouteInput>(emptyRouteDraft);
  const [hydrated, setHydrated] = useState(false);
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDraft(readRouteDraft());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (hydrated) writeRouteDraft(draft);
  }, [draft, hydrated]);

  function close() {
    clearRouteDraft();
    router.push("/routes");
  }

  function updatePoint(index: number, axis: keyof RoutePoint, rawValue: string) {
    const parsed = Number(rawValue);
    const value = Number.isFinite(parsed) ? parsed : 0;
    setDraft((current) => ({
      ...current,
      points: current.points.map((point, position) =>
        position === index ? { ...point, [axis]: value } : point,
      ),
    }));
  }

  function removePoint(index: number) {
    setDraft((current) => ({
      ...current,
      points: current.points.filter((_, position) => position !== index),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    if (name === "") {
      setNameError(true);
      return;
    }
    addRoute({ ...draft, name });
    clearRouteDraft();
    router.push("/routes");
  }

  return (
    <div className="min-h-[70vh]">
      <Drawer
        open
        title="Nueva ruta"
        onClose={close}
        width="sm"
        footer={
          <>
            <Button variant="secondary" onClick={close}>Cancelar</Button>
            <Button type="submit" form="route-form">Guardar ruta</Button>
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
              onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            />
          </FormField>

          <section aria-label="Paradas" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-text-secondary">
                Paradas <span className="font-wawa-mono text-text-muted">points</span>
              </p>
              <RouteActionLink href="/routes/add-stop" variant="secondary">
                + Añadir parada
              </RouteActionLink>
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

          <FormField label="Activo" schemaKey="isActive" hint="La ruta estará disponible para nuevos turnos.">
            <div className="flex justify-end">
              <Toggle
                label="Activo"
                checked={draft.isActive}
                onChange={(next) => setDraft((current) => ({ ...current, isActive: next }))}
              />
            </div>
          </FormField>
        </form>
      </Drawer>
    </div>
  );
}

export default RouteFormView;
