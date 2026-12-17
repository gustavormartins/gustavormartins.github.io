import { LocaleSelector } from '@/components/SecondaryLocale';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Code2, Gamepad2, Layers3, MousePointer2, ShieldCheck, Smartphone, Terminal } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { PlayableBlohshBlastEn } from '@/components/PlayableBlohshBlastEn';
import './game.css';



const facts = [
  { index: '01', name: 'Game logic', desc: 'Collision detection, piece placement and line clearing.' },
  { index: '02', name: 'Responsive interface', desc: 'Mouse, keyboard and touch controls; adaptation to smaller screens.' },
  { index: '03', name: 'Local progression', desc: 'Modes, missions, records and preferences stored in this browser.' }
];

export default function GameViewEn() {
  return (
    <div className="play-demo-page">
      <a className="skip" href="#demonstracao">Skip to playable demo</a>
      <header className="play-demo-header">
        <div className="container play-demo-header-inner">
          <BrandLogo lang="en"/>
          <nav aria-label="Demo navigation">
            <Link href="/?lang=en#trabalhos"><ArrowLeft size={15} aria-hidden="true"/> PORTFOLIO</Link>
            <Link href="/recrutador/?lang=en">RECRUITER MODE <ArrowUpRight size={14} aria-hidden="true"/></Link>
          <LocaleSelector/></nav>
        </div>
      </header>
      <main>
        <section className="container play-demo-intro">
          <div className="play-demo-intro-copy">
            <span className="play-demo-eyebrow"><span className="playable-led" aria-hidden="true"/> LIVE CODE / PROJECT 01</span>
            <h1>Blohsh<span>Blast.</span></h1>
            <p className="play-demo-subhead">A project to <em>play, not just watch.</em></p>
            <p className="play-demo-desc">A playable version of the original puzzle embedded in the portfolio. The board, pieces and score come from the actual game code. Choose a mode, try completing lines and see the logic working.</p>
            <div className="play-demo-tags"><span>HTML / CSS / JS</span><span>GAME LOGIC</span><span>TOUCH & KEYBOARD</span><span>PWA</span></div>
          </div>
          <div className="play-demo-intro-aside" aria-label="Demo details">
            <span>BUILD / 2026</span>
            <strong>8 × 8</strong>
            <small>GRID / PUZZLE ARCADE</small>
            <div><ShieldCheck size={15} aria-hidden="true"/> No registration. Progress is stored locally.</div>
          </div>
        </section>
        <section className="container play-demo-stage" aria-label="Try BlohshBlast">
          <PlayableBlohshBlastEn />
          <div className="play-demo-help">
            <div><MousePointer2 size={19} aria-hidden="true"/><span><strong>On desktop</strong> Drag a piece onto the board. Keyboard placement is also available.</span></div>
            <div><Smartphone size={19} aria-hidden="true"/><span><strong>On mobile</strong> Touch and drag a piece. Open the game in its own window to use the entire screen.</span></div>
            <div><Layers3 size={19} aria-hidden="true"/><span><strong>Rules</strong> Complete rows or columns to free up space. The game ends when no placements remain.</span></div>
          </div>
        </section>
        <section className="container play-demo-engineering">
          <div className="play-demo-section-head"><span>01 / UNDER THE HOOD</span><h2>More than<br/><em>just a little game.</em></h2><p>A technical demo that lets visitors experience real interactions and inspect the code implementing them.</p></div>
          <div className="play-demo-facts">
            {facts.map(fact=><article key={fact.index}><span>{fact.index} /</span><h3>{fact.name}</h3><p>{fact.desc}</p></article>)}
          </div>
          <div className="play-demo-actions">
            <a href="https://github.com/gustavormartins/blohshblast.github.io" target="_blank" rel="noopener noreferrer"><Code2 size={17} aria-hidden="true"/> INSPECT SOURCE <ArrowUpRight size={15} aria-hidden="true"/></a>
            <Link href="/cases/?lang=en#blohshblast"><Terminal size={17} aria-hidden="true"/> READ CASE STUDY <ArrowUpRight size={15} aria-hidden="true"/></Link>
          </div>
          <p className="play-demo-disclosure">This version uses the original BlohshBlast HTML/JavaScript runtime (October 7, 2026 code). The TypeScript layer is still being migrated in the repository. Rankings and records here are browser-local, not a synchronized public leaderboard.</p>
        </section>
      </main>
      <footer className="play-demo-footer">
        <div className="container"><Link href="/?lang=en">GUSTAVO MARTINS DEV / BLOHSH</Link><span>PLAY · INSPECT · EVALUATE</span><Link href="/recrutador/?lang=en"><Gamepad2 size={15} aria-hidden="true"/> BACK TO TECHNICAL PROFILE</Link></div>
      </footer>
    </div>
  );
}
