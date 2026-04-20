"use client";

import { FocusTrap } from "focus-trap-react";
import { X } from "lucide-react";

interface HelpModalProps {
	onClose: () => void;
}

export default function HelpModal({ onClose }: HelpModalProps) {
	return (
		<FocusTrap>
			<div
				className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 w-screen"
				onClick={onClose}
				onKeyDown={onClose}
			>
				<div
					className="bg-white rounded-xl shadow-xl max-w-md p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
					onClick={(e) => e.stopPropagation()}
					onKeyDown={(e) => e.stopPropagation()}
				>
					<div className="flex items-center justify-between gap-4">
						<h2 className="text-lg font-bold tracking-wide">Ohjeet</h2>
						<button
							onClick={onClose}
							type="button"
							className="text-gray-900 hover:text-gray-700 active:text-gray-700 duration-75 transition-colors text-2xl leading-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500"
						>
							<X size={22} />
						</button>
					</div>

					<p>
						Arvaa 5-kirjaiminen perusmuotoinen suomen kielen sana yhdeksällä
						veikkauksella! Jokaisen veikatun sanan kirjaimet värjäytyvät
						seuraavasti:
					</p>

					<div className="flex items-center gap-2">
						<div className="size-6 rounded-sm bg-green-500" />
						<p>Kirjain on oikeassa paikassa.</p>
					</div>

					<div className="flex items-center gap-2">
						<div className="size-6 rounded-sm bg-yellow-500" />
						<p>Kirjain on sanassa, mutta eri paikalla.</p>
					</div>

					<div className="flex items-center gap-2">
						<div className="size-6 rounded-sm bg-gray-500" />
						<p>Kirjainta ei ole sanassa.</p>
					</div>

					<p>
						Mutta varo! Jokaisessa veikkauksessa on{" "}
						<strong>yksi kirjain, jonka väri valehtelee</strong>. Yritä päätellä
						mitkä kirjaimet ovat valheellisia keksiäksesi sanan.
					</p>

					<p>
						Jos epäilet tiettyä kirjainta valheelliseksi, voit asettaa siihen lipun
						(🏴) klikkaamalla. Liput auttavat sinua havainnoillistamaan
						epäilemiäsi valheita.
					</p>

					<p>
						Päivän sana vaihtuu joka päivä, ja se on sama kaikille pelaajille.
						Kokeile myös loputonta tilaa, jossa voit arvuutella satunnaisia
						sanoja loputtomasti!
					</p>

					<button
						className="bg-gray-200 font-semibold hover:bg-gray-300 active:bg-gray-400 transition-colors duration-75 p-2 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-gray-500"
						type="button"
						onClick={onClose}
					>
						Pelaamaan!
					</button>
				</div>
			</div>
		</FocusTrap>
	);
}
