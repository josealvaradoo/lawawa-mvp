"use client";

import { useContext } from "react";
import { AppStateContext } from "@/components/providers/AppStateProvider";

export function useAppState() {
  const value = useContext(AppStateContext);
  if (!value) {
    throw new Error("useAppState debe usarse dentro de AppStateProvider");
  }
  return value;
}
