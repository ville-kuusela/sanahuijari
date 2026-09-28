import { MAX_GUESSES, WORD_LENGTH } from "@/constants";
import { useState, useCallback, useEffect, useMemo } from "react";
import { loadPersistedState, usePersistGameState } from "./usePersistGameState";
import { allowedWords } from "@/constants/allowedWords";

export type LetterStatus = "correct" | "present" | "absent";

export interface EvaluatedGuess {
  letter: string;
  status: LetterStatus;
}

export type GameStatus = "playing" | "won" | "lost";

function evaluateGuess(guess: string, target: string): EvaluatedGuess[] {
  const result: EvaluatedGuess[] = guess.split("").map((letter) => ({
    letter,
    status: "absent",
  }));

  const targetUsed = Array(WORD_LENGTH).fill(false);
  const guessUsed = Array(WORD_LENGTH).fill(false);

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === target[i]) {
      result[i].status = "correct";
      targetUsed[i] = true;
      guessUsed[i] = true;
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessUsed[i]) continue;
    for (let j = 0; j < WORD_LENGTH; j++) {
      if (!targetUsed[j] && guess[i] === target[j]) {
        result[i].status = "present";
        targetUsed[j] = true;
        break;
      }
    }
  }

  return result;
};

const OTHER_STATUSES: Record<LetterStatus, LetterStatus[]> = {
  correct: ["present", "absent"],
  present: ["correct", "absent"],
  absent: ["correct", "present"],
};

function applyLie(evaluated: EvaluatedGuess[]): { display: EvaluatedGuess[]; lieIndex: number } {
  const lieIndex = Math.floor(Math.random() * WORD_LENGTH);
  const original = evaluated[lieIndex].status;
  const options = OTHER_STATUSES[original];
  const falseStatus = options[Math.floor(Math.random() * options.length)];

  const display = evaluated.map((cell, i) =>
    i === lieIndex ? { ...cell, status: falseStatus } : cell
  );

  return { display, lieIndex };
};

interface UseGameStateProps {
  targetWord: string;
  persist?: boolean;
};

interface ShownMessage {
  text: string;
  type?: 'win' | 'loss' | 'warning' | null;
}

export function useGameState({ targetWord, persist }: UseGameStateProps) {
  const winMessage = `Voitit! Sana on ${targetWord.toUpperCase()}.`;
  const lossMessage = `Oikea sana oli ${targetWord.toUpperCase()}...`;

  const [evaluatedGuesses, setEvaluatedGuesses] = useState<EvaluatedGuess[][]>([]);
  const [displayGuesses, setDisplayGuesses] = useState<EvaluatedGuess[][]>([]);
  const [lieIndices, setLieIndices] = useState<Record<number, number>>({});
  const [flaggedCells, setFlaggedCells] = useState<Record<number, number>>({});
  const [allGreenLieRows, setAllGreenLieRows] = useState<Set<number>>(new Set());
  const [submittedWords, setSubmittedWords] = useState<Set<string>>(new Set());
  const [currentInput, setCurrentInput] = useState("");
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [shownMessage, setShownMessage] = useState<ShownMessage>({ text: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (persist) {
      const saved = loadPersistedState();
      if (saved) {
        setEvaluatedGuesses(saved.evaluatedGuesses);
        setDisplayGuesses(saved.displayGuesses);
        setLieIndices(saved.lieIndices);
        setFlaggedCells(saved.flaggedCells);
        setAllGreenLieRows(new Set(saved.allGreenLieRows));
        setSubmittedWords(new Set(saved.submittedWords));
        setCurrentInput(saved.currentInput);
        setGameStatus(saved.gameStatus);
        setShownMessage({
          text: saved.gameStatus === "won" ? winMessage : saved.gameStatus === "lost" ? lossMessage : "",
          type: saved.gameStatus === "won" ? "win" : saved.gameStatus === "lost" ? "loss" : null,
        });
      }
    }
    setLoading(false);
  }, [lossMessage, winMessage, persist]);

  usePersistGameState({
    evaluatedGuesses,
    displayGuesses,
    lieIndices,
    flaggedCells,
    allGreenLieRows,
    submittedWords,
    currentInput,
    gameStatus,
    enabled: persist && !loading,
  });

  const clearShownMessage = useCallback(() => {
    setShownMessage({ text: '', type: null })
  }, []);

  const addLetter = useCallback(
    (letter: string) => {
      if (gameStatus !== "playing") return;
      if (currentInput.length >= WORD_LENGTH) return;
      clearShownMessage();
      setCurrentInput((prev) => prev + letter.toUpperCase());
    },
    [gameStatus, currentInput.length, clearShownMessage]
  );

  const deleteLetter = useCallback(() => {
    if (gameStatus !== "playing") return;
    clearShownMessage();
    setCurrentInput((prev) => prev.slice(0, -1));
  }, [gameStatus, clearShownMessage]);

  const submitGuess = useCallback(() => {
    if (gameStatus !== "playing" || !targetWord) return;

    if (currentInput.length !== WORD_LENGTH) {
      setShownMessage({ text: 'Sanassa on oltava viisi kirjainta!', type: 'warning' })
      return;
    }

    if (allowedWords.size > 0 && !allowedWords.has(currentInput.toLowerCase())) {
      setShownMessage({ text: 'Sanaa ei löydy sanakirjasta!', type: 'warning' })
      return;
    }

    if (submittedWords.has(currentInput)) {
      setShownMessage({ text: 'Olet jo veikannut tätä sanaa!', type: 'warning' })
      return;
    }

    clearShownMessage();

    setSubmittedWords((prev) => new Set(prev).add(currentInput));

    const target = targetWord.toUpperCase();
    const isWin = currentInput === target;
    const trueEval = evaluateGuess(currentInput, target);
    let displayEval: EvaluatedGuess[];

    if (isWin) {
      displayEval = trueEval;
    } else {
      const { display, lieIndex } = applyLie(trueEval);
      displayEval = display;
      setLieIndices((prev) => ({ ...prev, [evaluatedGuesses.length]: lieIndex }));
    }

    if (!isWin && displayEval.every((cell) => cell.status === "correct")) {
      setAllGreenLieRows((prev) => new Set(prev).add(evaluatedGuesses.length));
    }

    const newTrue = [...evaluatedGuesses, trueEval];
    const newDisplay = [...displayGuesses, displayEval];

    setEvaluatedGuesses(newTrue);
    setDisplayGuesses(newDisplay);
    setCurrentInput("");

    if (currentInput === target) {
      setGameStatus("won");
      setShownMessage({
        text: winMessage,
        type: 'win',
      });
    } else if (newTrue.length >= MAX_GUESSES) {
      setGameStatus("lost");
      setShownMessage({
        text: lossMessage,
        type: 'loss',
      });
    }
  }, [gameStatus, targetWord, currentInput, evaluatedGuesses, displayGuesses, submittedWords, clearShownMessage, lossMessage, winMessage]);

  const toggleFlag = useCallback((rowIndex: number, colIndex: number) => {
    setFlaggedCells((prev) => {
      // Clicking the already-flagged cell removes it; clicking another cell in the same row moves the flag there.
      if (prev[rowIndex] === colIndex) {
        const next = { ...prev };
        delete next[rowIndex];
        return next;
      }
      return { ...prev, [rowIndex]: colIndex };
    });
  }, []);

  // Keyboard colours come from display guesses so the lie is consistent everywhere
  const letterStatuses = useMemo(() => {
    const result: Record<string, LetterStatus> = {};

    displayGuesses.forEach((row, rowIndex) => {
      const flaggedCol = flaggedCells[rowIndex];
      const flaggedLetter =
        flaggedCol !== undefined ? row[flaggedCol]?.letter : undefined;

      row.forEach((cell, colIndex) => {
        if (colIndex === flaggedCol) return;
        if (cell.letter === flaggedLetter && cell.status === "absent") return;

        const prev = result[cell.letter];
        if (
          !prev ||
          cell.status === "correct" ||
          (cell.status === "present" && prev === "absent")
        ) {
          result[cell.letter] = cell.status;
        }
      });
    });

    return result;
  }, [displayGuesses, flaggedCells]);
  return {
    displayGuesses,
    currentInput,
    gameStatus,
    letterStatuses,
    flaggedCells,
    lieIndices,
    allGreenLieRows,
    shownMessage,
    loading,
    addLetter,
    deleteLetter,
    submitGuess,
    toggleFlag,
  };
}
