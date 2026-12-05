"use client";

import { useState } from "react";
import styles from "./TextButton.module.css";

export default function DocxButton() {
	const [loading, setLoading] = useState(false);
	const [rateLimited, setRateLimited] = useState(false);

	async function download() {
		setLoading(true);
		setRateLimited(false);
		try {
			const response = await fetch("/cv/api/resume/docx");
			if (response.status === 429) {
				setRateLimited(true);
				return;
			}
			if (!response.ok) throw new Error(`Server error (${response.status})`);
			const url = URL.createObjectURL(await response.blob());
			const link = document.createElement("a");
			link.href = url;
			link.download = "Enrique-Matta-Rodriguez-Resume.docx";
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(url);
		} catch (error) {
			console.error("DOCX download failed:", error);
		} finally {
			setLoading(false);
		}
	}

	return (
		<>
			<button
				type="button"
				className={`${styles.button} no-print`}
				onClick={download}
				disabled={loading}
				aria-label="Download resume DOCX"
			>
				{loading ? "..." : "DOCX"}
			</button>
			{rateLimited && (
				<span role="alert">Too many downloads. Please wait and try again.</span>
			)}
		</>
	);
}
