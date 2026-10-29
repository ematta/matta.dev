import { navigationLinks } from '@/lib/navigation.mjs';
const links = Object.fromEntries(navigationLinks.map((link) => [link.label, link.href]));
function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} className="link"><span className="link-label"><span className="link-dot" />{children}</span><span className="link-arrow" aria-hidden="true">→</span></a>;
}
export default function Home() {
  return <>
    <select id="theme-select" className="theme-select" aria-label="Select theme" defaultValue="terminal"><option value="light">Light</option><option value="dark">Dark</option><option value="papyrus">Papyrus</option><option value="terminal">Terminal</option></select>
    <div className="blob blob-1" /><div className="blob blob-2" /><div className="blob blob-3" /><div className="grid" /><div className="spotlight" id="spotlight" />
    <main className="container"><div className="hero"><div className="monogram"><img src="/startpage/me.jpeg" alt="Portrait of Enrique Matta" /></div><div className="greeting"><p id="headline-text"><span className="name">Enrique Matta</span></p></div></div><div className="divider" />
      <section className="link-section" aria-labelledby="personal-links-title"><h2 className="section-title" id="personal-links-title">Personal Links</h2><nav className="links" aria-label="Personal Links"><Link href={links.CV}>CV</Link><Link href="/startpage/pages.html">Papers</Link><Link href="https://github.com/ematta">GitHub</Link><Link href="https://linkedin.com/in/enriquematta">LinkedIn</Link></nav></section>
      <section className="link-section" aria-labelledby="apps-title"><h2 className="section-title" id="apps-title">Apps</h2><nav className="links" aria-label="Apps"><Link href={links.Talk}>Talk <span className="link-detail">P2P video conference</span></Link><Link href={links.Mindmap}>Mindmap</Link></nav></section>
      <section className="link-section school-section" aria-labelledby="school-title"><h2 className="section-title" id="school-title">School</h2><p className="school-name">Amberton University <span>Garland, TX</span></p><nav className="links" aria-label="School"><Link href={links['MGT 6705']}>MGT 6705</Link></nav></section>
      <div className="footer"><div className="footer-line" /><span className="footer-sig">matta.dev</span></div></main></>;
}
