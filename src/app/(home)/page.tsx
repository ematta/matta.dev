import "./home.css";
import { navigationLinks } from "@/lib/navigation.mjs";
import HomeInteractions from "./HomeInteractions";

const links = Object.fromEntries(
	navigationLinks.map((link) => [link.label, link.href]),
);
function Link({ href, children }: { href: string; children: React.ReactNode }) {
	return (
		<a href={href} className="link">
			<span className="link-label">
				<span className="link-dot" />
				{children}
			</span>
			<span className="link-arrow" aria-hidden="true">
				→
			</span>
		</a>
	);
}
export default function Home() {
	return (
		<>
			<HomeInteractions />
			<select
				id="theme-select"
				className="theme-select"
				aria-label="Select theme"
				defaultValue="dark"
			>
				<option value="light">Light</option>
				<option value="dark">Dark</option>
				<option value="papyrus">Papyrus</option>
				<option value="terminal">Terminal</option>
			</select>
			<div className="blob blob-1" />
			<div className="blob blob-2" />
			<div className="blob blob-3" />
			<div className="grid" />
			<div className="spotlight" id="spotlight" />
			<main className="container">
				<div className="hero">
					<div className="monogram">
						{/* biome-ignore lint/performance/noImgElement: This local portrait is served as a static image. */}
						<img src="/images/me.jpeg" alt="Portrait of Enrique Matta" />
					</div>
					<div className="greeting">
						<p id="headline-text">
							<span className="name">Enrique Matta</span>
						</p>
					</div>
				</div>
				<div className="divider" />
				<section
					className="link-section"
					aria-labelledby="personal-links-title"
				>
					<h2 className="section-title" id="personal-links-title">
						Personal Links
					</h2>
					<nav className="links" aria-label="Personal Links">
						<Link href={links.CV}>CV</Link>
						<Link href="/papers">Papers</Link>
						<Link href="https://github.com/ematta">GitHub</Link>
						<Link href="https://linkedin.com/in/enriquematta">LinkedIn</Link>
					</nav>
				</section>
				<section className="link-section" aria-labelledby="apps-title">
					<h2 className="section-title" id="apps-title">
						Apps
					</h2>
					<nav className="links" aria-label="Apps">
						<Link href={links.Talk}>
							Talk <span className="link-detail">P2P video conference</span>
						</Link>
						<Link href={links.Mindmap}>Mindmap</Link>
						<Link href={links.Summarizer}>Summarizer</Link>
					</nav>
				</section>
				<div className="footer">
					<div className="footer-line" />
					<span className="footer-sig">matta.dev</span>
				</div>
			</main>
		</>
	);
}
