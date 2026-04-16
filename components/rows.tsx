import { cells, rows } from "@/constants";
import type { EvaluatedGuess } from "@/hooks/useGameState";
import { cn } from "@/utils/cn";
import { Flag } from "lucide-react";

const statusStyles: Record<string, string> = {
	correct: "bg-green-500 border-green-500 text-white",
	present: "bg-yellow-400 border-yellow-400 text-white",
	absent: "bg-gray-500 border-gray-500 text-white",
};

interface RowsProps {
	displayGuesses: EvaluatedGuess[][];
	currentInput: string;
	flaggedCells: Record<number, number>;
	lieIndices: Record<number, number>;
	gameOver: boolean;
	allGreenLieRows: Set<number>;
	onToggleFlag: (row: number, col: number) => void;
}

export default function Rows({
	displayGuesses,
	currentInput,
	flaggedCells,
	lieIndices,
	gameOver,
	allGreenLieRows,
	onToggleFlag,
}: RowsProps) {
	return (
		<div className="flex flex-col gap-2 select-none">
			{rows.map((row) => {
				const evaluated = displayGuesses[row];
				const isCurrentRow = row === displayGuesses.length;

				return (
					<div key={row} className="flex flex-row items-center gap-2 relative">
						{cells.map((cell) => {
							let letter = "";
							let statusClass = "border-gray-300 bg-white";
							const isFlagged = flaggedCells[row] === cell;
							const isLie = gameOver && lieIndices[row] === cell;

							if (evaluated) {
								letter = evaluated[cell].letter;
								statusClass = statusStyles[evaluated[cell].status];
							} else if (isCurrentRow) {
								letter = currentInput[cell] ?? "";
								statusClass = letter
									? "border-gray-400 bg-white"
									: "border-gray-300 bg-white";
							}

							return (
								<div key={cell} className="relative">
									<div
										// Only guessed rows are clickable
										onClick={
											evaluated && !gameOver
												? () => {
														onToggleFlag(row, cell);
														// Blur the button so that (physical) keyboard keys work again.
														(document.activeElement as HTMLElement)?.blur();
													}
												: undefined
										}
										className={cn(
											"border-2 rounded-sm size-10 sm:size-12 flex items-center justify-center text-xl font-bold uppercase transition-colors",
											"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500",
											statusClass,
											evaluated && "cursor-pointer",
											isLie && "border-black border-3 border-dashed",
										)}
									>
										{letter}
										{isFlagged && (
											<span className="absolute top-0.75 right-0.75 text-sm leading-none">
												<Flag
													className="text-gray-900 fill-gray-900"
													size={12}
												/>
											</span>
										)}
									</div>
								</div>
							);
						})}

						{allGreenLieRows.has(row) && (
							<div className="absolute w-full flex items-end justify-end pointer-events-none">
								<span className="text-sm ml-1 relative left-15">Melkein!</span>
							</div>
						)}
					</div>
				);
			})}
		</div>
	);
}
