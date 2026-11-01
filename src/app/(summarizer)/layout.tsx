import "./summarizer.css";

export const metadata = {
	title: "Notes Summarizer | matta.dev",
	description: "Turn raw notes into a readable document.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
