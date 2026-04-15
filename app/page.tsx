"use client";

import Keyboard from "@/components/keyboard";
import Rows from "@/components/rows";
import { useDailyWord } from "@/hooks/useDailyWord";
import { useAllowedWords } from "@/hooks/useAllowedWords";
import { useGameState } from "@/hooks/useGameState";
import { useEffect, useState } from "react";
import { Trophy, Frown, Info } from "lucide-react";
import HelpModal from "@/components/helpModal";

export default function Home() {
	const { word, status: wordStatus, error } = useDailyWord();
	const { allowedWords } = useAllowedWords();

	const [helpOpen, setHelpOpen] = useState<boolean>(false);

	const {
		displayGuesses,
		currentInput,
		gameStatus,
		letterStatuses,
		flaggedCells,
		lieIndices,
		shownMessage,
		allGreenLieRows,
		toggleFlag,
		addLetter,
		deleteLetter,
		submitGuess,
	} = useGameState({ targetWord: word, allowedWords });

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Enter") submitGuess();
			else if (e.key === "Backspace") deleteLetter();
			else if (/^[a-zA-ZäöåÄÖÅ]$/.test(e.key)) addLetter(e.key);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [addLetter, deleteLetter, submitGuess]);

	const getCurrentDate = () => {
		const date = new Date();
		return date.toLocaleDateString("fi-FI");
	};

	if (wordStatus === "loading") {
		return (
			<div className="flex items-center justify-center min-h-screen text-gray-500">
				Ladataan...
			</div>
		);
	}

	if (wordStatus === "error") {
		return (
			<div className="flex items-center justify-center min-h-screen text-red-500">
				Virhe: {error}
			</div>
		);
	}

	return (
		<div className="flex flex-col justify-center items-center gap-3.5 sm:gap-4 p-8 min-h-screen relative max-w-4xl mx-auto">
			<div className="absolute top-4 right-4">
				<button
					type="button"
					onClick={() => setHelpOpen(true)}
					className="p-1 flex flex-row text-sm items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500 text-black hover:text-gray-700 transition-colors"
				>
					<Info size={18} /> Ohjeet
				</button>
			</div>

			<div className="flex flex-col justify-center items-center gap-2.5 sm:gap-3 mb-1.5 sm:mb-3">
				{helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

				<h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wider sm:tracking-widest">
					Sanahuijari
				</h1>
				<div className="text-base">Päivän sana {getCurrentDate()}</div>
			</div>

			<Rows
				displayGuesses={displayGuesses}
				currentInput={currentInput}
				flaggedCells={flaggedCells}
				onToggleFlag={toggleFlag}
				lieIndices={lieIndices}
				gameOver={gameStatus !== "playing"}
				allGreenLieRows={allGreenLieRows}
			/>

			<div className="h-5 flex items-center justify-center gap-2">
				{shownMessage.type === "win" && (
					<Trophy size={18} className="text-yellow-500" />
				)}
				{shownMessage.type === "loss" && (
					<Frown size={18} className="text-neutral-900" />
				)}
				<p className="text-nowrap">{shownMessage.text}</p>
			</div>

			<Keyboard
				onLetter={addLetter}
				onDelete={deleteLetter}
				onSubmit={submitGuess}
				letterStatuses={letterStatuses}
			/>
		</div>
	);
}
