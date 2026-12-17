'use client';
import { useEffect, useState } from 'react';
import { LiquidBackdrop } from '@/components/LiquidBackdrop';
import { motion } from 'motion/react';
import { PrintProfileButton } from '@/components/PrintProfileButton';
import '../app/recruiter-liquid.css';

type Lang='pt'|'en';
const copy={
 pt:{nav:'Portfólio',location:'Cataguases, MG · Currículo',intro:'Busco uma oportunidade júnior em desenvolvimento ou suporte Linux. Minha experiência profissional vem das operações da Energisa. Nos projetos pessoais, pratico programação e diagnóstico de sistemas.',experience:'Experiência e formação',energisa:'Jovem Aprendiz em Operações. Organizo informações de fornecedores, acompanho indicadores no Excel e trabalho com Power Apps e Power Automate.',degree:'Análise e Desenvolvimento de Sistemas',education:'Tecnólogo pela Universidade Estácio de Sá, concluído em dezembro de 2025.',senai:'Gestão Industrial · SENAI',training:'Aprendizagem profissional em processos e logística.',skills:'Competências demonstradas',ops:'O OpsLens recebe eventos, valida os dados e calcula atrasos por etapa.',opsLink:'Experimentar o painel',linux:'No Salinha, reuni testes e logs para diagnosticar falhas de AppImage em KDE e Wayland.',linuxLink:'Consultar o kit',blast:'No BlohshBlast, implementei encaixe de peças, pontuação e progressão.',blastLink:'Experimentar o jogo',contact:'Contato profissional',print:'Imprimir / salvar PDF'},
 en:{nav:'Portfolio',location:'Cataguases, MG, Brazil · Resume',intro:'Seeking a junior role in software development or Linux support. My professional experience comes from operations at Energisa. In personal projects, I practice programming and system diagnostics.',experience:'Experience and education',energisa:'Operations apprentice. I organize supplier information, track indicators in Excel, and work with Power Apps and Power Automate.',degree:'Systems Analysis and Development',education:'Technology degree from Universidade Estácio de Sá, completed in December 2025.',senai:'Industrial Management · SENAI',training:'Vocational apprenticeship in processes and logistics.',skills:'Demonstrated skills',ops:'OpsLens receives events, validates data and calculates delays at each stage.',opsLink:'Try the dashboard',linux:'In Salinha, I collected tests and logs to diagnose AppImage failures on KDE and Wayland.',linuxLink:'View the kit',blast:'In BlohshBlast, I implemented piece placement, scoring and progression.',blastLink:'Try the game',contact:'Professional contact',print:'Print / save PDF'}
};
export default function RecruiterProfile(){
 const [lang,setLang]=useState<Lang>('pt');
 const [hydrated,setHydrated]=useState(false),[reduced,setReduced]=useState(false),[paused,setPaused]=useState(false);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setReduced(m.matches);sync();setHydrated(true);m.addEventListener('change',sync);return()=>m.removeEventListener('change',sync)},[]);
 const motionDisabled=!hydrated||reduced||paused;
 useEffect(()=>{try{const q=new URLSearchParams(location.search).get('lang');const s=localStorage.getItem('blohsh-locale');if(q==='en'||q==='pt')setLang(q);else if(s==='en'||s==='pt')setLang(s)}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=lang==='en'?'en-US':'pt-BR'},[lang]);
 function change(next:Lang){setLang(next);try{localStorage.setItem('blohsh-locale',next);const u=new URL(location.href);u.searchParams.set('lang',next);history.replaceState(null,'',u)}catch{}}
 const c=copy[lang];
 const isEn=lang==='en';
 const experienceRows=[['Grupo Energisa · GPAN',c.energisa],[c.degree,c.education],[c.senai,c.training]];
 const evidenceRows=[{title:isEn?'Python and FastAPI':'Python e FastAPI',description:c.ops,link:c.opsLink,href:'/opslens/?lang='+lang,project:'OpsLens'},{title:isEn?'Linux and Bash':'Linux e Bash',description:c.linux,link:c.linuxLink,href:'https://github.com/gustavormartins/salinha-linux-compat-kit',project:'Salinha'},{title:'JavaScript',description:c.blast,link:c.blastLink,href:'/jogar/?lang='+lang,project:'BlohshBlast'}];
 return <div className="liquid-site liquid-recruiter" data-hydrated={hydrated?"true":"false"} data-motion={motionDisabled?"off":"on"}>
  <a className="skip" href="#cv-main">{isEn?'Skip to content':'Ir para o conteúdo'}</a>
  <header className="liquid-cv-header">
   <a className="liquid-cv-brand" href={'/?lang='+lang} aria-label={c.nav}>GM_  /  BLOHSH</a>
   <nav className="liquid-cv-nav" aria-label={c.nav}><a href={'/menu/?lang='+lang+'&from=%2Frecrutador%2F'}>{isEn?'Menu':'Menu'} +</a><a href={'/work/?lang='+lang}>{c.nav} ↗</a><a className="liquid-cv-local-nav" href="#experiencia">{isEn?'Experience':'Experiência'}</a><a className="liquid-cv-local-nav" href="#evidencias">{isEn?'Skills':'Competências'}</a></nav>
   <div className="liquid-lang" aria-label="Language / Idioma"><button type="button" aria-pressed={lang==='pt'} onClick={()=>change('pt')}>PT-BR</button><button type="button" aria-pressed={lang==='en'} onClick={()=>change('en')}>EN-US</button></div>
  </header>
  <main id="cv-main">
   <section className="liquid-cv-hero" aria-labelledby="cv-title">
    <div className="liquid-cv-art" aria-hidden="true"><LiquidBackdrop paused={motionDisabled}/></div>
    <motion.div className="liquid-cv-hero-copy" initial={false} animate={{opacity:1,y:0}} transition={{duration:motionDisabled?0:.5}}>
     <p className="liquid-cv-kicker">{c.location}</p>
     <h1 id="cv-title">GUSTAVO{' '}<br/>MARTINS<span>.</span></h1>
     <p className="liquid-cv-intro">{c.intro}</p>
     <div className="liquid-cv-actions"><PrintProfileButton label={c.print}/><a href="#evidencias">{isEn?'View evidence':'Ver evidências'} ↗</a></div>
    </motion.div>
    <div className="liquid-cv-hero-bottom"><span>BLOHSH / {isEn?'RESUME':'CURRÍCULO'}</span><button type="button" disabled={!hydrated||reduced} aria-pressed={paused||reduced} onClick={()=>setPaused(!paused)}>{paused||reduced?(isEn?'Play animation':'Reproduzir animação'):(isEn?'Pause animation':'Pausar animação')}</button></div>
   </section>
   <section id="experiencia" className="liquid-cv-experience">
    <div className="liquid-cv-section-head"><span>01 / {isEn?'BACKGROUND':'TRAJETÓRIA'}</span><h2>{c.experience}</h2></div>
    <dl className="liquid-cv-rows">{experienceRows.map(([title,description],i)=><div key={title} className="liquid-cv-row"><span className="liquid-cv-row-number" aria-hidden="true">0{i+1}</span><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
   </section>
   <section id="evidencias" className="liquid-cv-evidence">
    <div className="liquid-cv-section-head"><span>02 / {isEn?'SELECTED EVIDENCE':'EVIDÊNCIAS'}</span><h2>{c.skills}</h2></div>
    <dl className="liquid-cv-rows">{evidenceRows.map((item,i)=><div key={item.project} className="liquid-cv-row"><span className="liquid-cv-row-number" aria-hidden="true">0{i+1}</span><dt>{item.title}<small>{item.project}</small></dt><dd>{item.description}<a href={item.href}>{item.link} ↗</a></dd></div>)}</dl>
   </section>
  </main>
  <footer className="liquid-cv-footer"><div><p className="liquid-cv-kicker">03 / {isEn?'CONTACT':'CONTATO'}</p><h2>{c.contact}</h2><a href="mailto:gustavoromaom178@hotmail.com">gustavoromaom178@hotmail.com ↗</a></div><PrintProfileButton label={c.print}/><small>BLOHSH / 2026</small></footer>
 </div>
}
