import { possibleAnswers } from "@/constants/possibleAnswers";
import { pickDailyWord } from "@/utils/pick-daily-word";

export function useDailyWord() {
  return {
    word: pickDailyWord(possibleAnswers),
    words: possibleAnswers,
  };
}
