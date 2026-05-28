"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const PARK_CENTER: [number, number] = [55.7558, 37.6173];

const MapInner = dynamic(() => import("./MapPickerInner"), {
  ssr: false,
  loading: () => (
    <div className="map-container" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
      Загрузка карты…
    </div>
  ),
});

interface Props {
  latitude: number | null;
  longitude: number | null;
  onSelect: (lat: number, lng: number) => void;
  markers?: { id: string; lat: number; lng: number; label: string }[];
  readOnly?: boolean;
}

export default function MapPicker(props: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div className="map-container" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        Загрузка карты…
      </div>
    );
  }
  return <MapInner center={PARK_CENTER} {...props} />;
}
