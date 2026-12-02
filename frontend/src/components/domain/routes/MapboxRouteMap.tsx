"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import mapboxgl, {
  type LineLayerSpecification,
  type Map as MapboxMap,
  type MapMouseEvent,
  type Marker,
} from "mapbox-gl";
import type { RoutePointPayload } from "@/lib/types";
import styles from "./RouteMap.module.css";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  ROUTE_LINE_SOURCE_ID,
  routeBounds,
  routePointFromLngLat,
  toLngLat,
  toLngLatSequence,
} from "./mapboxRouteGeometry";

export interface MapboxRouteMapProps {
  points: RoutePointPayload[];
  label: string;
  routeGeometry?: [number, number][] | null;
  selectedPoint?: RoutePointPayload | null;
  onPointSelect?: (point: RoutePointPayload) => void;
}

function cssToken(name: string): string {
  return getComputedStyle(document.body).getPropertyValue(name).trim() || "currentColor";
}

function markerElement(text: string, className: string): HTMLDivElement {
  const element = document.createElement("div");
  element.setAttribute("aria-hidden", "true");
  element.className = className;
  element.textContent = text;
  return element;
}

export default function MapboxRouteMap({
  points,
  label,
  routeGeometry = null,
  selectedPoint = null,
  onPointSelect,
}: MapboxRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapboxMap | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const drawRef = useRef<() => void>(() => {});
  const onPointSelectRef = useRef(onPointSelect);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    onPointSelectRef.current = onPointSelect;
  }, [onPointSelect]);

  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!token || !containerRef.current) {
      queueMicrotask(() => setHasError(true));
      return;
    }

    mapboxgl.accessToken = token;
    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/standard",
      center: DEFAULT_MAP_CENTER,
      zoom: DEFAULT_MAP_ZOOM,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");

    const handleLoad = () => drawRef.current();
    const handleError = () => setHasError(true);
    const handleClick = (event: MapMouseEvent) => {
      const callback = onPointSelectRef.current;
      if (callback) callback(routePointFromLngLat(event.lngLat.lng, event.lngLat.lat));
    };
    map.on("load", handleLoad);
    map.on("error", handleError);
    map.on("click", handleClick);

    return () => {
      map.off("load", handleLoad);
      map.off("error", handleError);
      map.off("click", handleClick);
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const draw = () => {
      markersRef.current.forEach((marker) => marker.remove());
      markersRef.current = points.map((point, index) =>
        new mapboxgl.Marker({ element: markerElement(String(index + 1), styles.numberedMarker) })
          .setLngLat(toLngLat(point))
          .addTo(map),
      );

      if (selectedPoint) {
        markersRef.current.push(
          new mapboxgl.Marker({ element: markerElement("P", styles.selectedMarker) })
            .setLngLat(toLngLat(selectedPoint))
            .addTo(map),
        );
      }

      if (map.getSource(ROUTE_LINE_SOURCE_ID)) {
        map.removeLayer(ROUTE_LINE_SOURCE_ID);
        map.removeSource(ROUTE_LINE_SOURCE_ID);
      }

      const lineCoordinates = routeGeometry?.length ? routeGeometry : toLngLatSequence(points);

      if (lineCoordinates.length > 1) {
        map.addSource(ROUTE_LINE_SOURCE_ID, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: lineCoordinates },
          },
        });
        const lineLayer: LineLayerSpecification = {
          id: ROUTE_LINE_SOURCE_ID,
          type: "line",
          source: ROUTE_LINE_SOURCE_ID,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: { "line-color": cssToken("--wawa-brand-primary"), "line-width": 3 },
        };
        map.addLayer(lineLayer);
      }

      const bounds = routeBounds(points);
      if (bounds) {
        map.fitBounds(bounds, { padding: 48, maxZoom: 13, duration: 0 });
      } else {
        map.easeTo({ center: DEFAULT_MAP_CENTER, zoom: DEFAULT_MAP_ZOOM, duration: 0 });
      }
    };

    drawRef.current = draw;

    if (!map.isStyleLoaded()) {
      map.once("style.load", draw);
      return () => {
        map.off("style.load", draw);
      };
    }

    draw();
  }, [points, routeGeometry, selectedPoint]);

  const placeCenterStop = useCallback(() => {
    const map = mapRef.current;
    if (!map || !onPointSelect) return;
    const center = map.getCenter();
    onPointSelect(routePointFromLngLat(center.lng, center.lat));
  }, [onPointSelect]);

  return (
    <div className="space-y-3">
      <div
        aria-label={label}
        className={`${styles.frame} ${styles.mapCanvas}`}
        ref={containerRef}
        role="img"
      />
      {hasError ? (
        <p className="text-xs text-text-secondary" role="status">
          El mapa no está disponible. Configura NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN.
        </p>
      ) : null}
      {onPointSelect ? (
        <button
          className="text-sm font-semibold text-brand-primary hover:underline"
          onClick={placeCenterStop}
          type="button"
        >
          Colocar parada en el centro del mapa
        </button>
      ) : null}
    </div>
  );
}
