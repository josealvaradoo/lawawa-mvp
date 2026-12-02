"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Bounds, Center, OrbitControls, useGLTF } from "@react-three/drei";
import { Card } from "@/components/ui/Card/Card";
import { Hint } from "@/components/ui/Hint/Hint";

const MODEL_URL = "/models/lawawa_bus.glb";

function BusModel() {
  const { scene } = useGLTF(MODEL_URL);
  return <primitive object={scene} />;
}

export interface Vehicle3DPreviewProps {
  plate: string;
}

export function Vehicle3DPreview({ plate }: Vehicle3DPreviewProps) {
  return (
    <Card title="Vista 3D">
      <div
        role="img"
        aria-label={`Vista 3D del vehículo ${plate}`}
        className="h-64 w-full overflow-hidden rounded-control bg-surface-canvas"
      >
        <Canvas dpr={[1, 1.5]} camera={{ position: [16, 9, 18], fov: 40 }}>
          <ambientLight intensity={1.6} />
          <directionalLight position={[8, 12, 10]} intensity={2.2} />
          <directionalLight position={[-10, 6, -8]} intensity={0.9} />
          <Suspense fallback={null}>
            <Bounds fit clip observe margin={1.25}>
              <Center>
                <BusModel />
              </Center>
            </Bounds>
          </Suspense>
          <OrbitControls
            makeDefault
            enablePan={false}
            enableDamping
            minDistance={8}
            maxDistance={60}
            target={[0, 1, 0]}
          />
        </Canvas>
      </div>
      <Hint className="mt-3">Arrastra para girar el modelo y usa la rueda para acercarlo.</Hint>
    </Card>
  );
}

useGLTF.preload(MODEL_URL);
