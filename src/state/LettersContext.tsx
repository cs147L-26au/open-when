import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";

import { INITIAL_LETTERS, Letter } from "@/data/letters";

type LettersState = {
  letters: Letter[];
  getLetter: (id: string) => Letter | undefined;
  markOpened: (id: string) => void;
  deleteLetter: (id: string) => void;
  /** Puts every letter back the way it started, for running the next usability test. */
  resetDemo: () => void;
};

const LettersContext = createContext<LettersState | null>(null);

export function LettersProvider({ children }: { children: ReactNode }) {
  const [letters, setLetters] = useState<Letter[]>(INITIAL_LETTERS);

  const getLetter = useCallback((id: string) => letters.find((l) => l.id === id), [letters]);

  const markOpened = useCallback((id: string) => {
    setLetters((prev) => prev.map((l) => (l.id === id ? { ...l, status: "opened" } : l)));
  }, []);

  const deleteLetter = useCallback((id: string) => {
    setLetters((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const resetDemo = useCallback(() => setLetters(INITIAL_LETTERS), []);

  const value = useMemo(
    () => ({ letters, getLetter, markOpened, deleteLetter, resetDemo }),
    [letters, getLetter, markOpened, deleteLetter, resetDemo],
  );

  return <LettersContext.Provider value={value}>{children}</LettersContext.Provider>;
}

export function useLetters(): LettersState {
  const ctx = useContext(LettersContext);
  if (!ctx) throw new Error("useLetters must be used inside <LettersProvider>");
  return ctx;
}
