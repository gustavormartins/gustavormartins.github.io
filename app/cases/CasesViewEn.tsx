import { LocaleSelector } from '@/components/SecondaryLocale';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { ArrowLeft, ArrowUpRight, Code2, Terminal } from 'lucide-react';



const cases = [
  {
    slug: 'blohshblast', number: '01', label: 'GAME DEVELOPMENT / WEB', title: 'BlohshBlast', accent: 'Blast.',
    status: 'FUNCTIONAL · EVOLVING',
    lead: 'An 8×8 puzzle that grew from a basic mechanic into an experiment in interface design, progression and gameplay.',
    aspects: [
      ['The challenge', 'Design an easy-to-learn experience with mouse and touch interaction and predictable piece placement rules.'],
      ['The implementation', '8×8 grid, drag and drop, local history, Classic/Zen/Hardcore/Daily modes, progression, skins, missions and PWA installation.'],
      ['Current limitations', 'Rankings and personal game data stay in the browser; there is no synchronized global leaderboard.']
    ],
    tags: ['JavaScript','CSS','Game Logic','PWA'],
    repo: 'https://github.com/gustavormartins/blohshblast.github.io'
  },
  {
    slug: 'salinha', number: '02', label: 'LINUX / TROUBLESHOOTING', title: 'Salinha Linux', accent: 'Compat Kit.',
    status: 'COMMUNITY TOOL',
    lead: 'A collection of scripts and documentation to investigate AppImage execution failures and record evidence on Linux with Wayland.',
    aspects: [
      ['The problem', 'FUSE, Vulkan and XWayland issues prevented consistent startup and made the cause difficult to identify.'],
      ['The approach', 'Bash launcher with backend selection, temporary AppImage extraction fallback, DNS/HTTPS checks and local logs.'],
      ['Current limitations', 'The kit documents diagnostic paths, but the original network service failure has not been confirmed resolved in every environment.']
    ],
    tags: ['Bash','Linux','AppImage','FUSE','XWayland'],
    repo: 'https://github.com/gustavormartins/salinha-linux-compat-kit'
  },
  {
    slug: 'replica', number: '03', label: 'RUST / DESKTOP ENGINEERING', title: 'Replica', accent: 'Audio Player.',
    status: 'BOOTSTRAP · IN DEVELOPMENT',
    lead: 'An architecture exercise for a native Linux audio application, focused on modularity, maintainability and quality from the first commit.',
    aspects: [
      ['The goal', 'Build a local-first player that can organize and play a media library with a native Linux experience.'],
      ['What exists', 'Rust bootstrap, CI pipeline, formatting, Clippy, tests and dependency auditing. The initial structure supports safe development.'],
      ['What remains', 'The GTK4/Libadwaita interface, playback, persistence and library management are not yet implemented; this is not a working player.']
    ],
    tags: ['Rust','Linux','CI / Clippy','GTK4 planned'],
    repo: 'https://github.com/gustavormartins/Replica-audio-player'
  }
];

export default function CasesViewEn() {
  return <div className="case-root">
    <a href="#conteudo" className="skip">Skip to content</a>
    <header className="site-header">
      <nav className="container nav-inner" aria-label="Main navigation">
        <BrandLogo lang="en" />
        <Link className="nav-action" href="/?lang=en#trabalhos"><ArrowLeft size={15}/> BACK TO PORTFOLIO</Link>
        <Link className="cases-back-mobile" href="/?lang=en#trabalhos"><ArrowLeft size={18}/> BACK</Link>
      <LocaleSelector/></nav>
    </header>
    <main id="conteudo" className="container">
      <div className="cases-hero"><span className="section-index">CASE STUDIES / 2026</span><h1>Code with<br/><em>context.</em></h1><p>A good project is more than a repository. Here are the decisions, limitations and lessons behind the work I chose to showcase.</p><nav className="case-nav" aria-label="Go to a case study">{cases.map(p=><a href={'#'+p.slug} key={p.slug}>{p.number} / {p.title}</a>)}</nav></div>
      {cases.map(p=><article className="case-section" id={p.slug} key={p.slug}>
        <span className="section-index">{p.number} / {p.label}</span>
        <h2 className="case-name">{p.title} <em>{p.accent}</em></h2>
        <span className="case-state">{p.status}</span>
        <p className="case-lead">{p.lead}</p>
        {p.slug === 'blohshblast' && <figure className="case-figure"><img src="/assets/projects/blohshblast-gameplay.png" width="1160" height="780" alt="Authentic BlohshBlast screenshot showing green blocks on the board during a game" loading="lazy"/><figcaption>REAL INTERFACE · CAPTURED FROM THE ORIGINAL CODE</figcaption></figure>}
        {p.slug === 'salinha' && <div className="linux-diagram case-diagram" aria-label="Documented steps of the Salinha launcher"><div className="linux-title"><Terminal size={14}/><span>Compatibility workflow</span><small>not a log trace</small></div><div className="linux-steps">{[['01','KDE / WAYLAND','Identify session'],['02','XWAYLAND','Select backend'],['03','APPIMAGE / FUSE','Execution fallback'],['04','LOGS / NETWORK','Log DNS and HTTPS']].map(([n,title,desc])=><div key={n} className="linux-step"><span>{n}</span><strong>{title}</strong><small>{desc}</small></div>)}</div></div>}
        {p.slug === 'replica' && <div className="case-replica-plan"><div className="case-replica-line"><span>NOW</span><strong>Rust bootstrap</strong><small>CI · Clippy · cargo-audit</small></div><div className="case-replica-line"><span>NEXT</span><strong>GTK4 &amp; Libadwaita</strong><small>Native interface</small></div><div className="case-replica-line"><span>LATER</span><strong>Playback &amp; SQLite</strong><small>Local audio library</small></div><p>TECHNICAL ROADMAP · FUTURE ITEMS ARE NOT COMPLETED FEATURES</p></div>}
        <div className="case-grid">{p.aspects.map(([title,description],i)=><div className="case-box" key={title}><span>{String(i+1).padStart(2,'0')} /</span><h3>{title}</h3><p>{description}</p></div>)}</div>
        <div className="chip-row">{p.tags.map(tag=><span key={tag}>{tag}</span>)}</div>
        <div className="case-outlinks">{p.slug === 'blohshblast' && <Link href="/jogar/?lang=en">▶ PLAY DEMO <ArrowUpRight size={14}/></Link>}<a href={p.repo} rel="noopener noreferrer" target="_blank"><Code2 size={16}/> VIEW REPOSITORY <ArrowUpRight size={14}/></a>{p.slug === 'salinha' && <a href="https://github.com/gustavormartins/salinha-linux-compat-kit/blob/main/RELATORIO-TECNICO.md" rel="noopener noreferrer" target="_blank">TECHNICAL REPORT <ArrowUpRight size={14}/></a>}</div>
      </article>)}
      <div className="cases-bottom"><span className="section-index">BEYOND THE CODE</span><h2>Documentation is also<br/><em>engineering.</em></h2><p>The history remains on GitHub. This selection focuses on lessons from each project without exposing private projects.</p><Link href="/?lang=en#contato" className="btn btn-primary">GET IN TOUCH <ArrowUpRight size={16}/></Link></div>
    </main>
    <footer className="site-footer"><div className="container footer-inner"><span>GM. / BLOHSH®</span><span>ENGINEERING / BUILDING IN PUBLIC</span><span>© 2026</span></div></footer>
  </div>;
}
