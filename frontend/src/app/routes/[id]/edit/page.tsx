import { Suspense } from "react";
import { RouteFormView } from "@/components/domain/routes/RouteFormView";

export interface RouteEditPageProps {
  params: Promise<{ id: string }>;
}

async function RouteEditContent({ params }: RouteEditPageProps) {
  const { id } = await params;
  return <RouteFormView id={id} />;
}

export default function RouteEditPage({ params }: RouteEditPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary" role="status">Cargando formulario de ruta…</p>}>
      <RouteEditContent params={params} />
    </Suspense>
  );
}
