"use client";

import { Frown, Trophy } from "lucide-react";
import Rows from "./rows";
import Keyboard from "./keyboard";
import { useGameState } from "@/hooks/useGameState";
import { useEffect } from "react";
import ReactConfetti from "react-confetti";
import { useWindowSize } from "react-use";

interface GameUIProps {
	targetWord: string;
	persist?: boolean;
	onGameFinished?: () => void;
}

export default function GameUI({
	targetWord,
	persist = false,
	onGameFinished,
}: GameUIProps) {
	const {
		displayGuesses,
		lieIndices,
		allGreenLieRows,
		currentInput,
		gameStatus,
		letterStatuses,
		flaggedCells,
		shownMessage,
		toggleFlag,
		addLetter,
		deleteLetter,
		submitGuess,
	} = useGameState({ targetWord, persist });

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (document.activeElement && document.activeElement !== document.body)
				return;
			if (e.key === "Enter") submitGuess();
			else if (e.key === "Backspace") deleteLetter();
			else if (/^[a-zA-ZäöåÄÖÅ]$/.test(e.key)) addLetter(e.key);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [addLetter, deleteLetter, submitGuess]);

	useEffect(() => {
		if (onGameFinished !== undefined && gameStatus !== "playing") {
			onGameFinished();
		}
	}, [gameStatus, onGameFinished]);

	const { height, width } = useWindowSize();

	return (
		<>
			{gameStatus === "won" && (
				<div className="fixed inset-0 overflow-hidden pointer-events-none z-99">
					<ReactConfetti
						gravity={0.15}
						recycle={false}
						height={height}
						width={width}
					/>
				</div>
			)}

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
		</>
	);
}
