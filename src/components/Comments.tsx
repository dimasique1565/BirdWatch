"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Comment } from "@/types";

interface Props {
  speciesId?: string;
  observationId?: string;
  nickname: string;
  isAdmin: boolean;
  adminHeaders: () => HeadersInit;
}

export default function Comments({ speciesId, observationId, nickname, isAdmin, adminHeaders }: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const query = speciesId ? `speciesId=${speciesId}` : `observationId=${observationId}`;

  const load = useCallback(async () => {
    const res = await fetch(`/api/comments?${query}`);
    if (res.ok) setComments(await res.json());
  }, [query]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!nickname.trim()) {
      alert("Сначала укажите никнейм вверху страницы");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, text, speciesId, observationId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }
      setText("");
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Удалить комментарий?")) return;
    await fetch(`/api/comments?id=${id}`, { method: "DELETE", headers: adminHeaders() });
    await load();
  }

  return (
    <div className="comments-section">
      <h3>Комментарии ({comments.length})</h3>
      {comments.map((c) => (
        <div key={c.id} className="comment">
          <div className="comment-meta">
            {c.nickname} · {new Date(c.createdAt).toLocaleString("ru-RU")}
            {isAdmin && (
              <button type="button" className="danger" style={{ float: "right", padding: "0.2rem 0.5rem", fontSize: "0.75rem" }} onClick={() => handleDelete(c.id)}>
                Удалить
              </button>
            )}
          </div>
          <p>{c.text}</p>
        </div>
      ))}
      <form onSubmit={handleSubmit} style={{ marginTop: "1rem" }}>
        <div className="form-group">
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Ваш комментарий…" required />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Отправка…" : "Добавить комментарий"}
        </button>
      </form>
    </div>
  );
}
