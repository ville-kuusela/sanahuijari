import { useEffect } from "react";
import type { EvaluatedGuess, GameStatus } from "./useGameState";

const STORAGE_KEY = "sanahuijari-game";

export interface PersistedState {
  date: string;
  evaluatedGuesses: EvaluatedGuess[][];
  displayGuesses: EvaluatedGuess[][];
  lieIndices: Record<number, number>;
  flaggedCells: Record<number, number>;
  allGreenLieRows: number[];
  submittedWords: string[];
  currentInput: string;
  gameStatus: GameStatus;
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function loadPersistedState(): Omit<PersistedState, "date"> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: PersistedState = JSON.parse(raw);
    if (parsed.date !== today()) return null; // stale — new day
    return parsed;
  } catch {
    return null;
  }
}

interface SaveArgs {
  evaluatedGuesses: EvaluatedGuess[][];
  displayGuesses: EvaluatedGuess[][];
  lieIndices: Record<number, number>;
  flaggedCells: Record<number, number>;
  allGreenLieRows: Set<number>;
  submittedWords: Set<string>;
  currentInput: string;
  gameStatus: GameStatus;
}

export function usePersistGameState(args: SaveArgs) {
  useEffect(() => {
    try {
      const payload: PersistedState = {
        date: today(),
        ...args,
        allGreenLieRows: Array.from(args.allGreenLieRows),
        submittedWords: Array.from(args.submittedWords),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Silently ignore storage errors (e.g. private browsing quota)
    }
  });
}