import { createContext, type ReactNode, use, useMemo, useState } from 'react';

type Session = {
  /** The name of the person who is signed in, or null. Forgotten when the app closes. */
  user: string | null;
  setUser: (user: string | null) => void;
};

const SessionContext = createContext<Session>({ user: null, setUser: () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const session = useMemo(() => ({ user, setUser }), [user]);
  return <SessionContext value={session}>{children}</SessionContext>;
}

export const useSession = () => use(SessionContext);
