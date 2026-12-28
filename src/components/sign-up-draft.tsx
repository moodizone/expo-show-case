import { createContext, type ReactNode, use, useMemo, useState } from 'react';

type Draft = { name: string; username: string; phone: string };

const DraftContext = createContext({
  draft: { name: '', username: '', phone: '' } as Draft,
  updateDraft: (_values: Partial<Draft>) => {},
});

/**
 * What the sign-up screens have collected so far. The password is left out on purpose: a real app
 * would send it to the server and not keep it.
 */
export function SignUpDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({ name: '', username: '', phone: '' });
  const value = useMemo(
    () => ({
      draft,
      updateDraft: (values: Partial<Draft>) => setDraft((old) => ({ ...old, ...values })),
    }),
    [draft],
  );
  return <DraftContext value={value}>{children}</DraftContext>;
}

export const useSignUpDraft = () => use(DraftContext);
