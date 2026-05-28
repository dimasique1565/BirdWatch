"use client";

import { useCallback, useEffect, useState } from "react";
import { getCookie, NICKNAME_COOKIE, setCookie } from "@/lib/cookies";

export function useNickname() {
  const [nickname, setNicknameState] = useState("");

  useEffect(() => {
    setNicknameState(getCookie(NICKNAME_COOKIE));
  }, []);

  const setNickname = useCallback((value: string) => {
    const trimmed = value.trim();
    setNicknameState(trimmed);
    if (trimmed) setCookie(NICKNAME_COOKIE, trimmed);
  }, []);

  return { nickname, setNickname };
}
