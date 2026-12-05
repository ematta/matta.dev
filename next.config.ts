import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	output: "standalone",
	experimental: {
		agentUpgrade: "security",
	},
	serverExternalPackages: ["@react-pdf/renderer"],
	async redirects() {
		return [
			{ source: "/startpage", destination: "/", permanent: true },
			{ source: "/startpage/index.html", destination: "/", permanent: true },
			{
				source: "/startpage/pages.html",
				destination: "/papers",
				permanent: true,
			},
			{
				source: "/startpage/papers/:path*",
				destination: "/papers/:path*",
				permanent: true,
			},
		];
	},
};
export default nextConfig;
