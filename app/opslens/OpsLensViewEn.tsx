import { LocaleSelector } from '@/components/SecondaryLocale';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Braces, Code2, Database, Gauge, ShieldCheck, Terminal } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { OpsLensLiveEn } from '@/components/OpsLensLiveEn';
import './opslens.css';



export default function OpsLensViewEn() {
  return (
    <div className="opslens-page">
      <a href="#simulador" className="skip">Skip to the demonstration</a>
      <header className="opslens-page-header">
        <div className="container opslens-page-header-inner">
          <BrandLogo lang="en"/>
          <nav aria-label="OpsLens navigation">
            <Link href="/?lang=en#python-lab"><ArrowLeft size={15} aria-hidden="true"/> PORTFOLIO</Link>
            <Link href="/recrutador/?lang=en">RECRUITER MODE <ArrowUpRight size={14} aria-hidden="true"/></Link>
          <LocaleSelector/></nav>
        </div>
      </header>
      <main>
        <section className="container opslens-hero">
          <span className="opslens-eyebrow"><span className="opslens-hero-dot"/> LIVE PYTHON / BACKEND DEMONSTRATION</span>
          <h1>Ops<span>Lens.</span></h1>
          <p className="opslens-hero-sub">It is not an animated chart. <em>It is a Python response.</em></p>
          <p className="opslens-hero-description">Simulate fictional process events and explore metrics calculated by a FastAPI API: SLA compliance, average duration and incidents. Select a scenario, send it to the backend and see actual execution results.</p>
          <div className="opslens-hero-chips"><span>PYTHON</span><span>FASTAPI</span><span>VALIDATION</span><span>HTTP / JSON</span><span>TESTS</span></div>
        </section>

        <section id="simulador" className="container opslens-main" aria-label="Simulator connected to the Python API">
          <OpsLensLiveEn/>
          <p className="opslens-main-note"><ShieldCheck size={16} aria-hidden="true"/> This demo accepts only predefined synthetic codes and scenarios. Do not send business or personal data. The public API does not persist information between requests.</p>
        </section>

        <section className="container opslens-explain">
          <div className="opslens-explain-head"><span>01 / WHAT IS HAPPENING</span><h2>From event<br/><em>to analysis.</em></h2><p>The browser organizes a fictional batch. Python validates each entry, applies OpsLens rules and returns metrics displayed by the dashboard.</p></div>
          <div className="opslens-architecture">
            <div><span>01</span><Braces size={23} aria-hidden="true"/><h3>JSON request</h3><p>A fictional event and the current list are sent via HTTP POST.</p></div>
            <div><span>02</span><Terminal size={23} aria-hidden="true"/><h3>FastAPI validation</h3><p>Pydantic restricts the schema, identifiers and batch size.</p></div>
            <div><span>03</span><Gauge size={23} aria-hidden="true"/><h3>SLA rules</h3><p>The Python engine calculates durations, SLA compliance and failures.</p></div>
            <div><span>04</span><Database size={23} aria-hidden="true"/><h3>Stateless response</h3><p>Metrics return to the visitor. Nothing is saved on the public server.</p></div>
          </div>

          <div className="opslens-source-panel">
            <div><span>BACKEND / AUDITABLE</span><h3>See the implementation.</h3><p>Public code shows the demo API, its tests and the original local MVP with SQLite. They are two environments with different purposes.</p></div>
            <div className="opslens-source-actions">
              <a href="https://github.com/gustavormartins/gustavormartins.github.io/blob/main/labs/opslens/opslens/demo_api.py" target="_blank" rel="noopener noreferrer"><Code2 size={16} aria-hidden="true"/> PUBLIC API SOURCE <ArrowUpRight size={15} aria-hidden="true"/></a>
              <a href="https://github.com/gustavormartins/gustavormartins.github.io/tree/main/labs/opslens" target="_blank" rel="noopener noreferrer">LOCAL MVP + TESTS <ArrowUpRight size={15} aria-hidden="true"/></a>
            </div>
          </div>
          <p className="opslens-disclosure">Limitations: this is a stateless calculation API accepting up to 12 synthetic events per request; there is no authentication, persistence, industrial integration, real telemetry or distributed rate limiting. Customer data would require authentication, quotas, data infrastructure and operational controls.</p>
        </section>
      </main>
      <footer className="opslens-page-footer"><div className="container"><Link href="/?lang=en">GM / BLOHSH</Link><span>PYTHON · PROCESSES · TESTS</span><Link href="/recrutador/?lang=en">VIEW TECHNICAL PROFILE <ArrowUpRight size={14} aria-hidden="true"/></Link></div></footer>
    </div>
  );
}
