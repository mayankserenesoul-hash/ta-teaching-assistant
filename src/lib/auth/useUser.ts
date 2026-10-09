"use client";

import { useCallback, useEffect, useState } from "react";

export interface AccountUser {
  id: string;
  nickname: string;
  classNum: number | null;
}

export const AUTH_EVENT = "ta:auth";

interface State {
  loading: boolean;
  user: AccountUser | null;
  /** False when the site has no database set up (guest mode only). */
  accounts: boolean;
}

/** Who is logged in? Updates by itself after log in, sign up or log out. */
export function useUser(): State & { refresh: () => void } {
  const [state, setState] = useState<State>({ loading: true, user: null, accounts: true });

  const refresh = useCallback(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { user: AccountUser | null; accounts: boolean }) =>
        setState({ loading: false, user: data.user, accounts: data.accounts }),
      )
      .catch(() => setState({ loading: false, user: null, accounts: true }));
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(AUTH_EVENT, refresh);
    return () => window.removeEventListener(AUTH_EVENT, refresh);
  }, [refresh]);

  return { ...state, refresh };
}
