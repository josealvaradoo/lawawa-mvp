import { Suspense } from "react";
import { RouteDetailView } from "@/components/domain/routes/RouteDetailView";

export interface RouteDetailPageProps {
  params: Promise<{ id: string }>;
}

async function RouteDetailContent({ params }: RouteDetailPageProps) {
  const { id } = await params;
  return <RouteDetailView routeId={id} />;
}

export default function RouteDetailPage({ params }: RouteDetailPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando detalle de la ruta…</p>}>
      <RouteDetailContent params={params} />
    </Suspense>
  );
}
