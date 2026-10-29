import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Enrique Matta-Rodriguez | Software Engineering Manager",
  description:
    "Professional resume of Enrique Matta-Rodriguez — Software Engineering Manager with 14+ years of experience in production engineering, team leadership, and quality-driven development.",
  openGraph: {
    title: "Enrique Matta-Rodriguez | Software Engineering Manager",
    description:
      "Software Engineering Manager with 14+ years of experience in production engineering, team leadership, and quality-driven development.",
    type: "website",
    locale: "en_US",
  },
  metadataBase: new URL(process.env.PUBLIC_SITE_URL ?? "https://matta.dev"),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1626" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');document.documentElement.setAttribute('data-theme',t||'terminal')}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="terminal"
      
      suppressHydrationWarning
    >
      <head>
        <script
          suppressHydrationWarning
          {...{ dangerouslySetInnerHTML: { __html: themeScript } }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
