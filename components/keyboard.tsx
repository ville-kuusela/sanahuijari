"use client";

import type { LetterStatus } from "@/hooks/useGameState";
import { Delete } from "lucide-react";
import { cn } from "@/utils/cn";

const ROWS = [
	["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "Å"],
	["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
	["Poista", "Z", "X", "C", "V", "B", "N", "M", "Arvaa"],
];

const statusStyles: Record<LetterStatus, string> = {
	correct: "bg-green-500 text-white hover:bg-green-600 active:bg-green-600",
	present: "bg-yellow-400 text-white hover:bg-yellow-500 active:bg-yellow-500",
	absent: "bg-gray-500 text-white hover:bg-gray-600 active:bg-gray-600",
};

interface KeyboardProps {
	onLetter: (letter: string) => void;
	onDelete: () => void;
	onSubmit: () => void;
	letterStatuses: Record<string, LetterStatus>;
}

export default function Keyboard({
	onLetter,
	onDelete,
	onSubmit,
	letterStatuses,
}: KeyboardProps) {
	const handleKey = (key: string) => {
		if (key === "Poista") onDelete();
		else if (key === "Arvaa") onSubmit();
		else onLetter(key);
	};

	return (
		<div className="flex flex-col items-center gap-1.5 sm:gap-2 select-none w-full">
			{ROWS.map((row) => (
				<div
					key={row.toString()}
					className="flex flex-row items-center justify-between w-full sm:w-fit px-2 gap-1.5 sm:gap-1.5 min-w-xs"
				>
					{row.map((key) => {
						const isWide = key === "Arvaa" || key === "Poista";
						const status = letterStatuses[key];

						return (
							<button
								key={key}
								tabIndex={-1}
								type="button"
								onClick={() => handleKey(key)}
								className={cn(
									"h-13 rounded font-semibold text-sm transition-colors duration-75 cursor-pointer flex items-center justify-center",
									"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500",
									isWide ? "px-3 min-w-18 sm:min-w-16" : "w-full sm:w-10",
									status
										? statusStyles[status]
										: "bg-gray-200 hover:bg-gray-300 active:bg-gray-300 text-black",
								)}
							>
								{key === "Poista" ? <Delete size={22} /> : key}
							</button>
						);
					})}
				</div>
			))}
		</div>
	);
}
