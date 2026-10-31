import "./papers.css";

export const metadata = { title: "Papers | Enrique Matta" };

const papers = [
	{
		title: "Adjusting Leadership to the Situation",
		url: "https://pdfstorj.com/ematta/Gr_NGuzgK-/embed",
	},
	{
		title: "Mistakes to Learn From",
		url: "https://pdfstorj.com/ematta/-nGRPk5Upi/embed",
	},
	{
		title: "Morale Courage",
		url: "https://pdfstorj.com/ematta/FO017FpE3z/embed",
	},
	{
		title: "Servant Leadership as Exemplar Leadership",
		url: "https://pdfstorj.com/ematta/Bf369uWSyN/embed",
	},
	{
		title: "The Collective Servant",
		url: "https://pdfstorj.com/ematta/3a5Z-7gezz/embed",
	},
];

export default function Papers() {
	return (
		<main className="shell">
			<a className="back-link" href="/">
				← Back to home
			</a>
			<header className="hero">
				<div className="hero-topline">
					<span className="eyebrow">Research Archive</span>
					<span className="hero-count">5 manuscripts listed</span>
				</div>
				<div>
					<h1>Selected Papers</h1>
				</div>
			</header>
			<section aria-label="Paper archive">
				<ol className="paper-list">
					{papers.map((paper) => (
						<li className="paper-card" key={paper.title}>
							<span className="paper-index" aria-hidden="true" />
							<span className="paper-copy">
								<span className="paper-kicker">Manuscript / PDF</span>
								<span className="paper-title">{paper.title}</span>
								<span className="paper-detail">
									Archive file:
									<iframe
										src={paper.url}
										title={`${paper.title} PDF`}
										width="100%"
										height="600"
										style={{ border: "none" }}
									/>
								</span>
							</span>
						</li>
					))}
				</ol>
			</section>
		</main>
	);
}
