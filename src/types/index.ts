export type SpeciesKind = "BIRD" | "ANIMAL";

export interface Species {
  id: string;
  name: string;
  kind: SpeciesKind;
  description: string;
  photoUrl: string | null;
  wikiUrl: string | null;
  createdAt: string;
  _count?: { observations: number; comments: number };
}

export interface Observation {
  id: string;
  nickname: string;
  description: string;
  photoUrl: string | null;
  audioUrl: string | null;
  videoUrl: string | null;
  latitude: number;
  longitude: number;
  speciesId: string | null;
  species?: { id: string; name: string; kind: SpeciesKind } | null;
  createdAt: string;
  _count?: { comments: number };
}

export interface Comment {
  id: string;
  nickname: string;
  text: string;
  createdAt: string;
  speciesId?: string | null;
  observationId?: string | null;
}
