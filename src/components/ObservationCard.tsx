"use client";

import type { Observation } from "@/types";

interface Props {
  observation: Observation;
  onOpen: (o: Observation) => void;
  onDelete?: (id: string) => void;
  isAdmin: boolean;
}

export default function ObservationCard({ observation, onOpen, onDelete, isAdmin }: Props) {
  return (
    <article className="card">
      {observation.photoUrl ? (
        <img src={observation.photoUrl} alt="" className="card-image" />
      ) : (
        <div className="card-image placeholder">📍</div>
      )}
      <div className="card-body">
        {observation.species && (
          <span className={`badge ${observation.species.kind === "BIRD" ? "bird" : "animal"}`}>
            {observation.species.name}
          </span>
        )}
        <h3 className="card-title">{observation.nickname}</h3>
        <p style={{ fontSize: "0.9rem" }}>
          {observation.description.slice(0, 100)}
          {observation.description.length > 100 ? "…" : ""}
        </p>
        <p className="coords">
          {observation.latitude.toFixed(5)}, {observation.longitude.toFixed(5)}
        </p>
        <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.8rem", color: "var(--muted)" }}>
          {observation.audioUrl && <span>🎵 Аудио</span>}
          {observation.videoUrl && <span>🎬 Видео</span>}
          {observation._count && <span>💬 {observation._count.comments}</span>}
        </div>
        <div className="card-actions">
          <button type="button" onClick={() => onOpen(observation)}>
            Открыть
          </button>
          {isAdmin && onDelete && (
            <button type="button" className="danger" onClick={() => onDelete(observation.id)}>
              Удалить
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
