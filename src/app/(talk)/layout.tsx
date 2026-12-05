import "./talk.css";
export const metadata = {
	title: "talk — video call",
	description: "1:1 ad-hoc WebRTC video call",
};
export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body>{children}</body>
		</html>
	);
}
