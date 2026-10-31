import Script from 'next/script';
export const metadata = { title: 'Enrique Matta' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-theme="dark" suppressHydrationWarning><head><link rel="stylesheet" href="/startpage/css/index.css" /><script dangerouslySetInnerHTML={{__html: `(function(){try{document.documentElement.setAttribute('data-theme',localStorage.getItem('theme')||'dark')}catch(e){}})()`}} /></head><body>{children}<Script src="/startpage/js/index.js" strategy="afterInteractive" /></body></html>;
}
