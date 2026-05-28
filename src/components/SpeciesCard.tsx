"use client";

import type { Species } from "@/types";

interface Props {
  species: Species;
  onOpen: (s: Species) => void;
  onDelete?: (id: string) => void;
  isAdmin: boolean;
}

export default function SpeciesCard({ species, onOpen, onDelete, isAdmin }: Props) {
  const emoji = species.kind === "BIRD" ? "🐦" : "🦔";

  return (
    <article className="card">
      {species.photoUrl ? (
        <img src={species.photoUrl} alt={species.name} className="card-image" />
      ) : (
        <div className="card-image placeholder">{emoji}</div>
      )}
      <div className="card-body">
        <span className={`badge ${species.kind === "BIRD" ? "bird" : "animal"}`}>
          {species.kind === "BIRD" ? "Птица" : "Животное"}
        </span>
        <h3 className="card-title">{species.name}</h3>
        <p style={{ fontSize: "0.9rem", color: "var(--muted)" }}>
          {species.description.slice(0, 120)}
          {species.description.length > 120 ? "…" : ""}
        </p>
        <div className="card-actions">
          <button type="button" onClick={() => onOpen(species)}>
            Подробнее
          </button>
          {species.wikiUrl && (
            <a href={species.wikiUrl} target="_blank" rel="noopener noreferrer">
              <button type="button" className="secondary">
                Википедия
              </button>
            </a>
          )}
          {isAdmin && onDelete && (
            <button type="button" className="danger" onClick={() => onDelete(species.id)}>
              Удалить
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
