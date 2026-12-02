import { Suspense } from "react";
import { DutyDetail } from "@/components/domain/duties/DutyDetail";

interface DutyDetailPageProps {
  params: Promise<{ id: string }>;
}

async function DutyDetailContent({ params }: DutyDetailPageProps) {
  const { id } = await params;
  return <DutyDetail id={id} />;
}

export default function DutyDetailPage({ params }: DutyDetailPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando detalle del turno…</p>}>
      <DutyDetailContent params={params} />
    </Suspense>
  );
}
