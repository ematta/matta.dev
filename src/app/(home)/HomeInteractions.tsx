"use client";

import { useEffect } from "react";

export default function HomeInteractions() {
	useEffect(() => {
		const spotlight = document.getElementById("spotlight");
		const headline = document.getElementById("headline-text");
		const themeSelect = document.getElementById(
			"theme-select",
		) as HTMLSelectElement | null;
		if (themeSelect)
			themeSelect.value =
				document.documentElement.getAttribute("data-theme") || "dark";
		const changeTheme = () => {
			if (!themeSelect) return;
			document.documentElement.setAttribute("data-theme", themeSelect.value);
			try {
				localStorage.setItem("theme", themeSelect.value);
			} catch {}
		};
		const fitHeadline = () => {
			if (!headline) return;
			headline.style.fontSize = "";
			let size = Number.parseFloat(getComputedStyle(headline).fontSize);
			while (headline.scrollWidth > headline.clientWidth && size > 12) {
				size = Math.max(12, size - 0.25);
				headline.style.fontSize = `${size}px`;
			}
		};
		const moveSpotlight = (event: MouseEvent) => {
			spotlight?.style.setProperty("--mx", `${event.clientX}px`);
			spotlight?.style.setProperty("--my", `${event.clientY}px`);
		};
		themeSelect?.addEventListener("change", changeTheme);
		document.addEventListener("mousemove", moveSpotlight);
		window.addEventListener("load", fitHeadline);
		window.addEventListener("resize", fitHeadline);
		fitHeadline();
		return () => {
			themeSelect?.removeEventListener("change", changeTheme);
			document.removeEventListener("mousemove", moveSpotlight);
			window.removeEventListener("load", fitHeadline);
			window.removeEventListener("resize", fitHeadline);
		};
	}, []);
	return null;
}
