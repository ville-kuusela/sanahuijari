import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Sanahuijari",
	description:
		"Arvaatko päivän sanan, vaikka vihjeet yrittävätkin huijata sinua?",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="fi">
			<Analytics />
			<body className="overflow-auto">
				<div className="bg-linear-to-bl from-emerald-50 via-white to-amber-50 min-h-screen">
					{children}
				</div>
			</body>
		</html>
	);
}
