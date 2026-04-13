import { useEffect, useState } from "react";
import { pickDailyWord } from "@/utils/pick-daily-word";

// Parses a single-column CSV (one word per line, optional header)
function parseSingleColumnCsv(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

type Status = "idle" | "loading" | "success" | "error";

interface UseDailyWordResult {
  word: string | null;
  words: string[];
  status: Status;
  error: string | null;
}

const csvPath = '/words/possible-answers.csv';
const hasHeader = true;

export function useDailyWord(): UseDailyWordResult {
  const [words, setWords] = useState<string[]>([]);
  const [word, setWord] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  // Fetch and parse the CSV once on mount
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus("loading");
      try {
        const response = await fetch(csvPath);
        if (!response.ok) {
          throw new Error(`Failed to fetch "${csvPath}": ${response.statusText}`);
        }
        const text = await response.text();
        let parsed = parseSingleColumnCsv(text);

        if (hasHeader && parsed.length > 0) {
          parsed = parsed.slice(1);
        }

        if (parsed.length === 0) {
          throw new Error("Word list is empty.");
        }

        if (!cancelled) {
          setWords(parsed);
          setWord(pickDailyWord(parsed));
          setStatus("success");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
          setStatus("error");
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, []);

  return { word, words, status, error };
}