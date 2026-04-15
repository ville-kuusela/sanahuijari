import { useEffect, useState } from "react";

function parseSingleColumnCsv(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim().toUpperCase())
    .filter((line) => line.length > 0);
}

export function useAllowedWords() {
  const [allowedWords, setAllowedWords] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  useEffect(() => {
    setStatus("loading");
    fetch("/words/allowed-words.csv")
      .then((r) => {
        if (!r.ok) throw new Error(r.statusText);
        return r.text();
      })
      .then((text) => {
        const words = parseSingleColumnCsv(text).slice(1); // skip header
        setAllowedWords(new Set(words));
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, []);

  return { allowedWords, status };
}
