"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import SpeciesCard from "./SpeciesCard";
import ObservationCard from "./ObservationCard";
import Comments from "./Comments";
import { useNickname } from "@/hooks/useNickname";
import { useAdmin } from "@/hooks/useAdmin";
import type { Observation, Species, SpeciesKind } from "@/types";

const MapPicker = dynamic(() => import("./MapPicker"), { ssr: false });

type Tab = "species" | "observations" | "map";

export default function HomePage() {
  const { nickname, setNickname } = useNickname();
  const { isAdmin, login, logout, loading: adminLoading, adminHeaders } = useAdmin();

  const [tab, setTab] = useState<Tab>("species");
  const [speciesFilter, setSpeciesFilter] = useState<"" | SpeciesKind>("");
  const [species, setSpecies] = useState<Species[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);

  const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(null);
  const [selectedObservation, setSelectedObservation] = useState<Observation | null>(null);

  const [showSpeciesForm, setShowSpeciesForm] = useState(false);
  const [showObservationForm, setShowObservationForm] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");

  const [obsLat, setObsLat] = useState<number | null>(null);
  const [obsLng, setObsLng] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadSpecies = useCallback(async () => {
    const q = speciesFilter ? `?kind=${speciesFilter}` : "";
    const res = await fetch(`/api/species${q}`);
    if (res.ok) setSpecies(await res.json());
  }, [speciesFilter]);

  const loadObservations = useCallback(async () => {
    const res = await fetch("/api/observations");
    if (res.ok) setObservations(await res.json());
  }, []);

  useEffect(() => {
    loadSpecies();
  }, [loadSpecies]);

  useEffect(() => {
    loadObservations();
  }, [loadObservations]);

  async function handleAdminLogin(e: FormEvent) {
    e.preventDefault();
    try {
      await login(adminPassword);
      setShowAdminLogin(false);
      setAdminPassword("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Ошибка");
    }
  }

  async function deleteSpecies(id: string) {
    if (!confirm("Удалить вид?")) return;
    await fetch(`/api/species/${id}`, { method: "DELETE", headers: adminHeaders() });
    await loadSpecies();
    setSelectedSpecies(null);
  }

  async function deleteObservation(id: string) {
    if (!confirm("Удалить наблюдение?")) return;
    await fetch(`/api/observations/${id}`, { method: "DELETE", headers: adminHeaders() });
    await loadObservations();
    setSelectedObservation(null);
  }

  async function handleSpeciesSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    setSubmitting(true);
    try {
      const form = new FormData(formEl);
      const res = await fetch("/api/species", { method: "POST", headers: adminHeaders(), body: form });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      formEl.reset();
      setShowSpeciesForm(false);
      await loadSpecies();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleObservationSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nickname.trim()) {
      alert("Укажите никнейм");
      return;
    }
    if (obsLat == null || obsLng == null) {
      alert("Отметьте точку на карте");
      return;
    }
    const formEl = e.currentTarget;
    setSubmitting(true);
    try {
      const form = new FormData(formEl);
      form.set("nickname", nickname);
      form.set("latitude", String(obsLat));
      form.set("longitude", String(obsLng));
      const res = await fetch("/api/observations", { method: "POST", body: form });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      formEl.reset();
      setObsLat(null);
      setObsLng(null);
      setShowObservationForm(false);
      await loadObservations();
      setTab("observations");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setSubmitting(false);
    }
  }

  const mapMarkers = observations.map((o) => ({
    id: o.id,
    lat: o.latitude,
    lng: o.longitude,
    label: `${o.nickname}: ${o.description.slice(0, 50)}`,
  }));

  return (
    <>
      <header className="header">
        <div className="container">
          <h1>🌿 BirdWatch</h1>
          <p>Наблюдения за птицами и животными в парке</p>
        </div>
      </header>

      <main className="container">
        {isAdmin && (
          <div className="admin-bar">
            <span>Режим администратора</span>
            <button type="button" className="secondary" onClick={logout}>
              Выйти
            </button>
          </div>
        )}

        <div className="nickname-bar">
          <label htmlFor="nickname" style={{ margin: 0 }}>
            Ваш никнейм:
          </label>
          <input
            id="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Как вас называть?"
            maxLength={40}
          />
          <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Сохраняется в cookies</span>
          {!isAdmin && (
            <button type="button" className="secondary" onClick={() => setShowAdminLogin(true)} style={{ marginLeft: "auto" }}>
              Вход админа
            </button>
          )}
        </div>

        <div className="tabs">
          <button type="button" className={`tab ${tab === "species" ? "active" : ""}`} onClick={() => setTab("species")}>
            Виды ({species.length})
          </button>
          <button type="button" className={`tab ${tab === "observations" ? "active" : ""}`} onClick={() => setTab("observations")}>
            Наблюдения ({observations.length})
          </button>
          <button type="button" className={`tab ${tab === "map" ? "active" : ""}`} onClick={() => setTab("map")}>
            Карта
          </button>
        </div>

        {tab === "species" && (
          <>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              <button type="button" className={`tab ${speciesFilter === "" ? "active" : ""}`} onClick={() => setSpeciesFilter("")}>
                Все
              </button>
              <button type="button" className={`tab ${speciesFilter === "BIRD" ? "active" : ""}`} onClick={() => setSpeciesFilter("BIRD")}>
                Птицы
              </button>
              <button type="button" className={`tab ${speciesFilter === "ANIMAL" ? "active" : ""}`} onClick={() => setSpeciesFilter("ANIMAL")}>
                Животные
              </button>
              <button type="button" onClick={() => setShowSpeciesForm(true)} style={{ marginLeft: "auto" }}>
                + Добавить вид
              </button>
            </div>
            {species.length === 0 ? (
              <p className="empty">Пока нет записей</p>
            ) : (
              <div className="grid">
                {species.map((s) => (
                  <SpeciesCard key={s.id} species={s} onOpen={setSelectedSpecies} onDelete={deleteSpecies} isAdmin={isAdmin} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "observations" && (
          <>
            <div style={{ marginBottom: "1rem" }}>
              <button type="button" onClick={() => setShowObservationForm(true)}>
                + Добавить наблюдение
              </button>
            </div>
            {observations.length === 0 ? (
              <p className="empty">Пока нет наблюдений — будьте первым!</p>
            ) : (
              <div className="grid">
                {observations.map((o) => (
                  <ObservationCard key={o.id} observation={o} onOpen={setSelectedObservation} onDelete={deleteObservation} isAdmin={isAdmin} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "map" && (
          <>
            <p className="map-hint">Все отмеченные наблюдения на карте парка</p>
            <MapPicker latitude={null} longitude={null} onSelect={() => {}} markers={mapMarkers} readOnly />
          </>
        )}
      </main>

      {/* Species detail modal */}
      {selectedSpecies && (
        <div className="modal-overlay" onClick={() => setSelectedSpecies(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setSelectedSpecies(null)}>
              ×
            </button>
            <h2>{selectedSpecies.name}</h2>
            <span className={`badge ${selectedSpecies.kind === "BIRD" ? "bird" : "animal"}`}>
              {selectedSpecies.kind === "BIRD" ? "Птица" : "Животное"}
            </span>
            {selectedSpecies.photoUrl && <img src={selectedSpecies.photoUrl} alt="" className="media-preview" />}
            <p style={{ marginTop: "1rem" }}>{selectedSpecies.description}</p>
            {selectedSpecies.wikiUrl && (
              <p style={{ marginTop: "0.5rem" }}>
                <a href={selectedSpecies.wikiUrl} target="_blank" rel="noopener noreferrer">
                  Читать в Википедии →
                </a>
              </p>
            )}
            <Comments speciesId={selectedSpecies.id} nickname={nickname} isAdmin={isAdmin} adminHeaders={adminHeaders} />
          </div>
        </div>
      )}

      {/* Observation detail modal */}
      {selectedObservation && (
        <div className="modal-overlay" onClick={() => setSelectedObservation(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <button type="button" className="modal-close" onClick={() => setSelectedObservation(null)}>
              ×
            </button>
            <h2>Наблюдение — {selectedObservation.nickname}</h2>
            <p className="coords">
              {selectedObservation.latitude.toFixed(6)}, {selectedObservation.longitude.toFixed(6)}
            </p>
            {selectedObservation.photoUrl && <img src={selectedObservation.photoUrl} alt="" className="media-preview" />}
            <p style={{ marginTop: "1rem" }}>{selectedObservation.description}</p>
            {selectedObservation.audioUrl && (
              <audio controls src={selectedObservation.audioUrl} className="media-preview" style={{ width: "100%" }} />
            )}
            {selectedObservation.videoUrl && (
              <video controls src={selectedObservation.videoUrl} className="media-preview" style={{ width: "100%" }} />
            )}
            <MapPicker
              latitude={selectedObservation.latitude}
              longitude={selectedObservation.longitude}
              onSelect={() => {}}
              readOnly
            />
            <Comments observationId={selectedObservation.id} nickname={nickname} isAdmin={isAdmin} adminHeaders={adminHeaders} />
          </div>
        </div>
      )}

      {/* Add species form */}
      {showSpeciesForm && (
        <div className="modal-overlay" onClick={() => setShowSpeciesForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Новый вид</h2>
            <form onSubmit={handleSpeciesSubmit}>
              <div className="form-group">
                <label>Название</label>
                <input name="name" required />
              </div>
              <div className="form-group">
                <label>Тип</label>
                <select name="kind" defaultValue="BIRD">
                  <option value="BIRD">Птица</option>
                  <option value="ANIMAL">Животное</option>
                </select>
              </div>
              <div className="form-group">
                <label>Описание</label>
                <textarea name="description" required />
              </div>
              <div className="form-group">
                <label>Ссылка на Википедию</label>
                <input name="wikiUrl" type="url" placeholder="https://ru.wikipedia.org/wiki/..." />
              </div>
              <div className="form-group">
                <label>Фото</label>
                <input name="photo" type="file" accept="image/*" />
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="submit" disabled={submitting}>
                  {submitting ? "Сохранение…" : "Создать"}
                </button>
                <button type="button" className="secondary" onClick={() => setShowSpeciesForm(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add observation form */}
      {showObservationForm && (
        <div className="modal-overlay" onClick={() => setShowObservationForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <h2>Новое наблюдение</h2>
            <form onSubmit={handleObservationSubmit}>
              <div className="form-group">
                <label>Никнейм</label>
                <input value={nickname} onChange={(e) => setNickname(e.target.value)} required placeholder="Ваш никнейм" />
              </div>
              <div className="form-group">
                <label>Вид (необязательно)</label>
                <select name="speciesId" defaultValue="">
                  <option value="">— Не выбран —</option>
                  {species.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Описание</label>
                <textarea name="description" required placeholder="Что вы увидели?" />
              </div>
              <div className="form-group">
                <label>Фото</label>
                <input name="photo" type="file" accept="image/*" />
              </div>
              <div className="form-group">
                <label>Аудио</label>
                <input name="audio" type="file" accept="audio/*" />
              </div>
              <div className="form-group">
                <label>Видео</label>
                <input name="video" type="file" accept="video/*" />
              </div>
              <div className="form-group">
                <label>Место на карте</label>
                <p className="map-hint">Кликните на карту, чтобы отметить место наблюдения</p>
                <MapPicker latitude={obsLat} longitude={obsLng} onSelect={(lat, lng) => { setObsLat(lat); setObsLng(lng); }} />
                {obsLat != null && (
                  <p className="coords">
                    Выбрано: {obsLat.toFixed(6)}, {obsLng!.toFixed(6)}
                  </p>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="submit" disabled={submitting}>
                  {submitting ? "Сохранение…" : "Опубликовать"}
                </button>
                <button type="button" className="secondary" onClick={() => setShowObservationForm(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin login */}
      {showAdminLogin && (
        <div className="modal-overlay" onClick={() => setShowAdminLogin(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Вход администратора</h2>
            <form onSubmit={handleAdminLogin}>
              <div className="form-group">
                <label>Пароль</label>
                <input type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required autoFocus />
              </div>
              <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginBottom: "1rem" }}>
                По умолчанию: <code>park-admin-2026</code> (см. файл .env)
              </p>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="submit" disabled={adminLoading}>
                  {adminLoading ? "Вход…" : "Войти"}
                </button>
                <button type="button" className="secondary" onClick={() => setShowAdminLogin(false)}>
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
