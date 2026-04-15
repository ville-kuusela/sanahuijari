"use client";

import Keyboard from "@/components/keyboard";
import Rows from "@/components/rows";
import { useGameState } from "@/hooks/useGameState";
import { useEffect, useState } from "react";
import { Trophy, Frown, Info } from "lucide-react";
import HelpModal from "@/components/helpModal";
import { possibleAnswers } from "@/constants/possibleAnswers";
import { pickDailyWord } from "@/utils/pick-daily-word";
import ReactConfetti from "react-confetti";
import { useWindowSize } from "react-use";

export default function Home() {
	const word = pickDailyWord(possibleAnswers);

	const [helpOpen, setHelpOpen] = useState<boolean>(false);

	const { height, width } = useWindowSize();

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
	} = useGameState({ targetWord: word });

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

	return (
		<>
			{gameStatus === "won" && (
				<ReactConfetti
					gravity={0.15}
					recycle={false}
					height={height}
					width={width}
				/>
			)}

			<div className="flex flex-col justify-center items-center gap-3.5 sm:gap-4 p-2 sm:p-8 pt-14 pb-8 relative max-w-4xl mx-auto">
				<div className="absolute top-4 right-4">
					<button
						type="button"
						onClick={() => setHelpOpen(true)}
						className="p-1 flex flex-row text-sm rounded-md items-center gap-1.25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500 text-gray-700 hover:text-gray-500 active:text-gray-500 transition-colors"
					>
						<Info size={18} /> Ohjeet
					</button>
				</div>

				{helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

				<div className="flex flex-col justify-center items-center gap-1 sm:gap-3 mb-1.5 sm:mb-3">
					<h1 className="text-2xl sm:text-2xl font-bold uppercase tracking-wider sm:tracking-widest">
						Sanahuijari
					</h1>
					<div className="text-sm">Päivän sana {getCurrentDate()}</div>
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
		</>
	);
}
