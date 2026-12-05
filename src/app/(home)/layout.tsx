/* biome-ignore-all lint/security/noDangerouslySetInnerHtml: This static script initializes the saved theme before rendering. */
export const metadata = { title: "Enrique Matta" };
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" data-theme="dark" suppressHydrationWarning>
			<head>
				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){try{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')||'dark')}catch(e){}})()`,
					}}
				/>
			</head>
			<body>{children}</body>
		</html>
	);
}
