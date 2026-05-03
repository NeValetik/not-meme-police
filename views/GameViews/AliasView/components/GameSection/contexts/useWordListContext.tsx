"use client";

import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { WORD_PACKS } from "../consts";
import { pickRandomWordFromWords } from "../utils/pickRandomFromPack";

export type WordStatus = "correct" | "skipped";

export interface WordEntry {
  id: string;
  word: string;
  status: WordStatus;
}

interface WordListContextValue {
  entries: WordEntry[];
  currentWord: string | null;
  pullNext: () => void;
  commitCurrent: (status: WordStatus) => void;
  toggleStatus: (id: string) => void;
  resetRound: () => void;
  score: number;
  correctCount: number;
  skippedCount: number;
}

const WordListContext = createContext<WordListContextValue | null>(null);

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export const WordListProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<WordEntry[]>([]);
  const [currentWord, setCurrentWord] = useState<string | null>(null);
  const remainingWords = useRef<Set<string>>(new Set(WORD_PACKS[0].words));

  const drawWord = useCallback(() => {
    if (remainingWords.current.size === 0) return null;
    const word = pickRandomWordFromWords(Array.from(remainingWords.current));
    remainingWords.current.delete(word);
    return word;
  }, []);

  const pullNext = useCallback(() => {
    setCurrentWord(drawWord());
  }, [drawWord]);

  const commitCurrent = useCallback(
    (status: WordStatus) => {
      if (!currentWord) return;
      setEntries((prev) => [
        ...prev,
        { id: createId(), word: currentWord, status },
      ]);
      setCurrentWord(drawWord());
    },
    [currentWord, drawWord]
  );

  const toggleStatus = useCallback((id: string) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: entry.status === "correct" ? "skipped" : "correct",
            }
          : entry
      )
    );
  }, []);

  const resetRound = useCallback(() => {
    setEntries([]);
    setCurrentWord(null);
  }, []);

  const correctCount = entries.filter((e) => e.status === "correct").length;
  const skippedCount = entries.filter((e) => e.status === "skipped").length;
  const score = correctCount - skippedCount;

  const value = useMemo<WordListContextValue>(
    () => ({
      entries,
      currentWord,
      pullNext,
      commitCurrent,
      toggleStatus,
      resetRound,
      score,
      correctCount,
      skippedCount,
    }),
    [
      entries,
      currentWord,
      pullNext,
      commitCurrent,
      toggleStatus,
      resetRound,
      score,
      correctCount,
      skippedCount,
    ]
  );

  return (
    <WordListContext.Provider value={value}>
      {children}
    </WordListContext.Provider>
  );
};

const useWordList = () => {
  const context = useContext(WordListContext);
  if (!context) {
    throw new Error("useWordList must be used within a WordListProvider");
  }
  return context;
};

export default useWordList;
