import "./mindmap.css";
export const metadata = {
	title: "Mindmap | matta.dev",
	description: "A space to connect your ideas.",
};
const themeScript = `(function(){try{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')||'dark')}catch(e){}})()`;
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" data-theme="dark" suppressHydrationWarning>
			<head>
				<script>{themeScript}</script>
			</head>
			<body>{children}</body>
		</html>
	);
}
