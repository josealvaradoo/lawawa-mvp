import { Suspense } from "react";
import { DutyEditView } from "@/components/domain/duties/DutyEditView";

interface DutyEditPageProps {
  params: Promise<{ id: string }>;
}

async function DutyEditContent({ params }: DutyEditPageProps) {
  const { id } = await params;
  return <DutyEditView id={id} />;
}

export default function DutyEditPage({ params }: DutyEditPageProps) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-text-secondary">Cargando formulario del turno…</p>}>
      <DutyEditContent params={params} />
    </Suspense>
  );
}
