"use client";

import { useDailyWord } from "@/hooks/useDailyWord";

export default function Test() {
	const { word } = useDailyWord();

	return <div>Word of the day: {word}</div>;
}
