"use client";

import { useCallback, useEffect, useState } from "react";
import { ADMIN_COOKIE, getCookie } from "@/lib/cookies";

export function useAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsAdmin(!!getCookie(ADMIN_COOKIE));
  }, []);

  const login = useCallback(async (password: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ошибка входа");
      }
      setIsAdmin(true);
      return true;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    document.cookie = `${ADMIN_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    setIsAdmin(false);
  }, []);

  const adminHeaders = useCallback((): HeadersInit => {
    const password = getCookie(ADMIN_COOKIE);
    return password ? { "x-admin-password": password } : {};
  }, []);

  return { isAdmin, login, logout, loading, adminHeaders };
}
