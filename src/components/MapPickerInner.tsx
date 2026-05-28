"use client";

import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

function ClickHandler({
  onSelect,
  readOnly,
}: {
  onSelect: (lat: number, lng: number) => void;
  readOnly?: boolean;
}) {
  useMapEvents({
    click(e) {
      if (!readOnly) onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

interface Props {
  center: [number, number];
  latitude: number | null;
  longitude: number | null;
  onSelect: (lat: number, lng: number) => void;
  markers?: { id: string; lat: number; lng: number; label: string }[];
  readOnly?: boolean;
}

export default function MapPickerInner({
  center,
  latitude,
  longitude,
  onSelect,
  markers = [],
  readOnly,
}: Props) {
  const zoom = latitude != null ? 15 : 13;

  return (
    <div className="map-container">
      <MapContainer center={latitude != null && longitude != null ? [latitude, longitude] : center} zoom={zoom} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onSelect={onSelect} readOnly={readOnly} />
        {latitude != null && longitude != null && (
          <Marker position={[latitude, longitude]}>
            <Popup>Выбранная точка</Popup>
          </Marker>
        )}
        {markers.map((m) => (
          <Marker key={m.id} position={[m.lat, m.lng]}>
            <Popup>{m.label}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
