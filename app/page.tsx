"use client";

import { useState } from "react";
import { Info, Plus, Square, SquareCheckBig } from "lucide-react";
import HelpModal from "@/components/helpModal";
import { possibleAnswers } from "@/constants/possibleAnswers";
import { pickDailyWord } from "@/utils/pick-daily-word";
import GameUI from "@/components/gameUI";
import { pickRandomWord } from "@/utils/pick-random-word";

export default function Home() {
	const dailyWord = pickDailyWord(possibleAnswers);

	const [helpOpen, setHelpOpen] = useState<boolean>(false);
	const [isEndless, setIsEndless] = useState(false);
	const [endlessWord, setEndlessWord] = useState(() =>
		pickRandomWord(possibleAnswers),
	);
	const [endlessKey, setEndlessKey] = useState(0);
	const [gameFinished, setGameFinished] = useState(false);

	const getCurrentDate = () => {
		const date = new Date();
		return date.toLocaleDateString("fi-FI");
	};

	const handleNewGame = () => {
		setEndlessWord(pickRandomWord(possibleAnswers));
		setEndlessKey((k) => k + 1);
		setGameFinished(false);
		(document.activeElement as HTMLElement)?.blur();
	};

	const handleToggleMode = () => {
		setIsEndless((prev) => !prev);
		if (isEndless) {
			handleNewGame();
		}
		(document.activeElement as HTMLElement)?.blur();
	};

	const openHelpModal = () => {
		setHelpOpen(true);
		(document.activeElement as HTMLElement)?.blur();
	};

	const onGameFinished = () => {
		setGameFinished(true);
	};

	return (
		<div className="flex flex-col justify-center items-center gap-3.5 sm:gap-4 p-2 sm:p-8 pt-16 pb-8 relative max-w-4xl mx-auto">
			<div className="absolute top-4 right-4 flex flex-row items-center gap-4">
				<button
					type="button"
					onClick={openHelpModal}
					className="p-1 flex flex-row text-sm rounded-md items-center gap-1.25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500 hover:text-gray-600 active:text-gray-600 transition-colors"
				>
					<Info size={18} /> Ohjeet
				</button>

				<button
					type="button"
					onClick={handleToggleMode}
					className="p-1 flex flex-row text-sm rounded-md items-center gap-1.25 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500 hover:text-gray-600 active:text-gray-600 transition-colors"
				>
					{isEndless ? <SquareCheckBig size={18} /> : <Square size={18} />}{" "}
					Loputon tila
				</button>
			</div>
			{helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
			<div className="flex flex-col justify-center items-center gap-1 sm:gap-2 mb-1.5 sm:mb-2">
				<h1 className="text-2xl sm:text-2xl font-bold uppercase tracking-wider sm:tracking-widest relative left-0.5">
					Sanahuijari
				</h1>
				<div className="text-sm sm:text-base">
					{isEndless ? (
						<button
							type="button"
							onClick={handleNewGame}
							className={`flex flex-row items-center gap-1 h-6 cursor-pointer hover:text-gray-700 transition-colors ${gameFinished && "animate-wiggle"}`}
						>
							<Plus size={14} /> Uusi sana
						</button>
					) : (
						`Päivän sana ${getCurrentDate()}`
					)}
				</div>
			</div>
			{isEndless ? (
				<GameUI
					key={endlessKey}
					targetWord={endlessWord}
					persist={false}
					onGameFinished={onGameFinished}
				/>
			) : (
				<GameUI key="daily" targetWord={dailyWord ?? ""} persist={true} />
			)}
		</div>
	);
}
