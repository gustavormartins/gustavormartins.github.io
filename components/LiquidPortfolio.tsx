'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import gsap from 'gsap';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LiquidBackdrop } from './LiquidBackdrop';
import { ProjectTrailer, type TrailerKind } from './ProjectTrailer';
import { MenuDestinationIcon, type MenuDestination } from './MenuDestinationIcon';

type Locale = 'pt' | 'en';
type RouteDestination = 'home' | 'work' | 'about' | 'contact';
type MenuPreview = MenuDestination | RouteDestination;
export type LiquidView = 'home' | 'work' | 'about' | 'contact' | 'case' | 'menu';
type Copy = { category:string; title:[string,string]; description:string; status:string; evidence:string; limitation:string; labels:string[] };
type Project = { id:string; name:string; color:string; cover:string; accent:string; tech:string; pt:Copy; en:Copy; trailerKind:TrailerKind; demo?:string; repo?:string; caseHref?:string };
const root='https://github.com/gustavormartins/';
const projects:Project[]=[
 {id:'sales',name:'Blohsh Sales',color:'#39ff14',cover:'#101a12',accent:'#39ff14',tech:'Dados / Data · Automação / Automation',trailerKind:'concept',pt:{category:'Dados / automação',title:['Inteligência','comercial.'],description:'Mapeamento de estabelecimentos e oportunidades comerciais.',status:'Em desenvolvimento',evidence:'Painel de prospecção para comércios independentes de Cataguases; critérios de cobertura dos dados.',limitation:'Integrações e agente de IA em desenvolvimento. Não há resultados comerciais comprovados.',labels:['Mapeamento','Validação','Prospecção']},en:{category:'Data / automation',title:['Commercial','intelligence.'],description:'Mapping local businesses and commercial opportunities.',status:'In development',evidence:'Prospecting dashboard for independent businesses in Cataguases; data coverage criteria.',limitation:'Integrations and AI agent are in development. No verified commercial outcomes.',labels:['Mapping','Validation','Prospecting']}},
 {id:'opslens',name:'OpsLens',color:'#e4e9de',cover:'#101b16',accent:'#39ff14',tech:'Python · FastAPI · SQLite',trailerKind:'recording',demo:'/opslens/',repo:root+'gustavormartins.github.io/tree/main/labs/opslens',pt:{category:'Python / backend',title:['Eventos','em foco.'],description:'Processamento de eventos simulados: prazo, atraso e falha.',status:'Laboratório',evidence:'API Python com validação e cálculo de indicadores. MVP local usa SQLite; demonstração pública sem persistência.',limitation:'Dados sintéticos. Não é um serviço de produção. Disponibilidade da API externa pode variar.',labels:['No prazo','Atraso','Falha']},en:{category:'Python / backend',title:['Events','in focus.'],description:'Processing simulated events: on time, delayed and failed.',status:'Lab',evidence:'Python API with validation and metric calculation. Local MVP uses SQLite; public demo has no persistence.',limitation:'Synthetic data. Not a production service. External API availability may vary.',labels:['On time','Delayed','Failed']}},
 {id:'blast',name:'BlohshBlast',color:'#bfb9fa',cover:'#16142d',accent:'#c9bfff',tech:'JavaScript · TypeScript · Vite · PWA',trailerKind:'recording',demo:'/jogar/',repo:root+'blohshblast.github.io',caseHref:'/cases/#blohshblast',pt:{category:'Web / jogos',title:['Encaixe.','Combine.'],description:'Jogo web de encaixe de peças com lógica e pontuação.',status:'Demo existente',evidence:'Tabuleiro 8 × 8, encaixe, pontuação e progressão local. Migração para TypeScript e Vite.',limitation:'A demo incorporada usa o runtime JavaScript original; ranking local, não global.',labels:['Lógica','Pontuação','PWA']},en:{category:'Web / games',title:['Fit.','Combine.'],description:'Web block puzzle with game logic and scoring.',status:'Demo available',evidence:'8 × 8 board, placement rules, scoring and local progression. Migration to TypeScript and Vite.',limitation:'Embedded demo uses the original JavaScript runtime; rankings are local, not global.',labels:['Logic','Scoring','PWA']}},
 {id:'salinha',name:'Salinha Linux',color:'#d6e8bf',cover:'#0a160e',accent:'#a5f178',tech:'Bash · KDE · Wayland · AppImage',trailerKind:'source',repo:root+'salinha-linux-compat-kit',caseHref:'/cases/#salinha',pt:{category:'Linux / diagnóstico',title:['Diagnosticar.','Resolver.'],description:'Scripts e registros para investigar compatibilidade no Linux.',status:'Repositório',evidence:'Launcher Bash, seleção de backend, fallback de AppImage e coleta de logs.',limitation:'Kit de diagnóstico; não garante correção de todas as falhas em todos os ambientes.',labels:['AppImage','KDE','Wayland']},en:{category:'Linux / diagnostics',title:['Diagnose.','Resolve.'],description:'Scripts and logs for investigating Linux compatibility.',status:'Repository',evidence:'Bash launcher, backend selection, AppImage fallback and log collection.',limitation:'Diagnostic kit; does not guarantee a fix for every failure or environment.',labels:['AppImage','KDE','Wayland']}},
 {id:'blohshos',name:'BlohshOS',color:'#b8d3e7',cover:'#12212b',accent:'#a8d8ff',tech:'Fedora · Bash · Linux',trailerKind:'concept',pt:{category:'Linux / sistemas',title:['Meu sistema.','Meu fluxo.'],description:'Ambiente personalizado baseado em Fedora Linux.',status:'Experimental',evidence:'Personalização do ambiente, terminal e ferramentas de desenvolvimento.',limitation:'Projeto pessoal experimental; sem distribuição pública ou benchmark validado nesta página.',labels:['Fedora','Terminal','Workflow']},en:{category:'Linux / systems',title:['My system.','My workflow.'],description:'Customized environment based on Fedora Linux.',status:'Experimental',evidence:'Environment, terminal and development tools customization.',limitation:'Personal experiment; no public distribution or verified benchmark on this page.',labels:['Fedora','Terminal','Workflow']}},
 {id:'replica',name:'Replica',color:'#f1cfb7',cover:'#2c1d18',accent:'#ffd4b4',tech:'Rust · CI · Clippy',trailerKind:'source',repo:root+'Replica-audio-player',caseHref:'/cases/#replica',pt:{category:'Rust / desktop',title:['Som em','construção.'],description:'Experimento em Rust; reprodução de áudio ainda planejada.',status:'Experimental',evidence:'Estrutura inicial Rust e checagens de qualidade no CI.',limitation:'Interface GTK4 e reprodução de áudio ainda não implementadas.',labels:['Rust','CI','Roadmap']},en:{category:'Rust / desktop',title:['Sound in','the making.'],description:'Rust experiment; audio playback is still planned.',status:'Experimental',evidence:'Initial Rust structure and CI quality checks.',limitation:'GTK4 interface and audio playback are not implemented yet.',labels:['Rust','CI','Roadmap']}}
];
const ui={
 pt:{projects:'Projetos',about:'Sobre',resume:'Currículo',contact:'Contato',menu:'Menu',close:'Fechar',skip:'Pular para o conteúdo',hero:'Software, sistemas e automação.',explore:'Explorar projetos',selected:'Trabalhos selecionados',view:'Ver projeto',source:'Código-fonte',demo:'Experimentar demo',case:'Estudo de caso',concept:'Capa conceitual',status:'Status',evidence:'O que existe',limit:'Limites atuais',aboutTitle:'Do problema ao código.',aboutBody:'Tecnólogo em Análise e Desenvolvimento de Sistemas, com experiência em operações na Energisa e prática em projetos pessoais de software, automação e Linux. Busco oportunidades júnior em TI.',contactTitle:'Vamos conversar.',contactBody:'Disponível para oportunidades em desenvolvimento, infraestrutura e automação.',pause:'Pausar animação',play:'Reproduzir animação',back:'Voltar ao início'},
 en:{projects:'Projects',about:'About',resume:'Resume',contact:'Contact',menu:'Menu',close:'Close',skip:'Skip to content',hero:'Software, systems and automation.',explore:'Explore projects',selected:'Selected work',view:'View project',source:'Source code',demo:'Try demo',case:'Case study',concept:'Concept cover',status:'Status',evidence:'What exists',limit:'Current limitations',aboutTitle:'From problem to code.',aboutBody:'Systems Analysis and Development graduate with operations experience at Energisa and hands-on personal software, automation and Linux projects. Seeking junior IT roles.',contactTitle:'Let’s talk.',contactBody:'Open to software, infrastructure and automation opportunities.',pause:'Pause animation',play:'Play animation',back:'Back to top'}
};
function initialLocale():Locale {return 'pt'}
export function LiquidPortfolio({animatedLogo=false,view='home',projectId}:{animatedLogo?:boolean;view?:LiquidView;projectId?:string}){
 const router=useRouter();const menu=view==='menu';
 const initialProject=Math.max(0,projects.findIndex(p=>p.id===projectId));
 const [locale,setLocale]=useState<Locale>(initialLocale),[active,setActive]=useState(initialProject),[paused,setPaused]=useState(false);
 const [hoverDestination,setHoverDestination]=useState<MenuPreview|null>(null);
 const [focusDestination,setFocusDestination]=useState<MenuPreview|null>(null);
 const preview=hoverDestination??focusDestination;
 const destination=preview==='github'||preview==='linkedin'||preview==='resume'?preview:null;
 const routePreview=preview==='home'||preview==='work'||preview==='about'||preview==='contact'?preview:null;
 const [hydrated,setHydrated]=useState(false);const [reduced,setReduced]=useState(false);const rootRef=useRef<HTMLDivElement>(null);const videoRef=useRef<HTMLVideoElement>(null);const heroRef=useRef<HTMLElement>(null);const menuRef=useRef<HTMLDivElement>(null);const menuTrigger=useRef<HTMLButtonElement>(null);const [returnPath,setReturnPath]=useState('/');
 const selectedIndex=view==='case'?initialProject:active;
 const project=projects[selectedIndex],copy=project[locale],labels=ui[locale];
 const mainDestinations:{id:RouteDestination;label:string;href:string;detail:string}[]=[
  {id:'home',label:locale==='pt'?'Início':'Home',href:'/',detail:'BLOHSH / DIGITAL IDENTITY'},
  {id:'work',label:labels.projects,href:'/work/',detail:locale==='pt'?'06 / TRABALHOS SELECIONADOS':'06 / SELECTED WORK'},
  {id:'about',label:labels.about,href:'/about/',detail:'GUSTAVO MARTINS / SOFTWARE'},
  {id:'contact',label:labels.contact,href:'/contact/',detail:locale==='pt'?'VAMOS CONVERSAR':'LET’S TALK'}
 ];
 useEffect(()=>{const media=window.matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>setReduced(media.matches);sync();setHydrated(true);media.addEventListener('change',sync);return()=>media.removeEventListener('change',sync)},[]);
 const motionDisabled=!hydrated||paused||reduced;
 useEffect(()=>{
  try{
   const params=new URLSearchParams(location.search),q=params.get('lang'),s=localStorage.getItem('blohsh-locale');
   const lang=q==='en'||q==='pt'?q:s==='en'||s==='pt'?s:'pt';setLocale(lang);
   const selected=params.get('project');const found=projects.findIndex(p=>p.id===selected);
   if(view==='work'&&found>=0)setActive(found);
   if(view==='menu'){
    const from=params.get('from')||'/';
    // Only known internal paths may be used for a return destination.
    if(['/','/work/','/about/','/contact/','/recrutador/',...projects.map(p=>'/work/'+p.id+'/')].includes(from)){
     const u=new URL(from,location.origin);if(from==='/work/'&&found>=0)u.searchParams.set('project',projects[found].id);setReturnPath(u.pathname+u.search);
    }
   }
   if(view==='home'){
    const legacy:Record<string,string>={'#trabalhos':'/work/','#sobre':'/about/','#contato':'/contact/','#projeto':'/work/sales/','#python-lab':'/work/?project=opslens','#blohshblast':'/work/?project=blast'};
    if(legacy[location.hash]){const u=new URL(legacy[location.hash],location.origin);u.searchParams.set('lang',lang);router.replace(u.pathname+u.search)}
   }
   if(view!=='menu'&&sessionStorage.getItem('blohsh-menu-return')==='1'){sessionStorage.removeItem('blohsh-menu-return');requestAnimationFrame(()=>menuTrigger.current?.focus())}
  }catch{}
 },[view,router]);
 useEffect(()=>{document.documentElement.lang=locale==='pt'?'pt-BR':'en-US';},[locale]);
 const lightNav=view==='work';
 function localized(href:string){const [path,hash]=href.split('#');return path+(path.includes('?')?'&':'?')+'lang='+locale+(hash?'#'+hash:'');}
 function closeMenu(){try{sessionStorage.setItem('blohsh-menu-return','1')}catch{}router.replace(localized(returnPath))}
 function openMenu(){const path=view==='home'?'/':view==='case'?'/work/'+project.id+'/':view==='work'?'/work/':view==='about'?'/about/':'/contact/';const q=new URLSearchParams({lang:locale,from:path});if(view==='work')q.set('project',project.id);router.push('/menu/?'+q.toString())}
 useEffect(()=>{if(motionDisabled||!heroRef.current)return;const ctx=gsap.context(()=>{gsap.fromTo('[data-reveal]',{y:18,opacity:0},{y:0,opacity:1,duration:.65,stagger:.1,ease:'power3.out',clearProps:'transform,opacity'});},heroRef);return()=>ctx.revert()},[motionDisabled]);
 useEffect(()=>{const v=videoRef.current;if(!v)return;if(motionDisabled)v.pause();else v.play().catch(()=>{});},[motionDisabled]);
 useEffect(()=>{
  if(!menu)return
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  const frame=requestAnimationFrame(()=>menuRef.current?.querySelector<HTMLButtonElement>('.liquid-menu-close')?.focus());
  const keyboard=(e:KeyboardEvent)=>{
   if(e.key==='Escape'){e.preventDefault();closeMenu();return}
   if(e.key!=='Tab')return;
   const links=Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')??[]);
   if(!links.length)return;
   const first=links[0],last=links[links.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  };
  window.addEventListener('keydown',keyboard);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('keydown',keyboard);document.body.style.overflow=previous};
 },[menu,returnPath,locale]);
 function language(next:Locale){setLocale(next);try{localStorage.setItem('blohsh-locale',next);const u=new URL(location.href);u.searchParams.set('lang',next);history.replaceState(null,'',u)}catch{}}
 function select(i:number){if(i!==active)setActive(i)}
 const style={'--work-color':project.color,'--cover-color':project.cover,'--cover-accent':project.accent} as CSSProperties;
 return <div className="liquid-site liquid-routed" data-view={view} data-motion={motionDisabled?"off":"on"} data-hydrated={hydrated?"true":"false"} ref={rootRef} style={style}>
  {!menu&&<a className="skip" href="#conteudo">{labels.skip}</a>}
  {!menu&&<header className="liquid-header" data-tone={lightNav&&!menu?"light":"dark"} data-menu={menu?"open":"closed"} inert={menu}><Link href={localized("/")} className="liquid-brand" aria-label="Gustavo Martins Dev — Blohsh"><span>GM_  /  BLOHSH</span></Link><nav className="liquid-desktop" aria-label={labels.menu}><Link href={localized("/work/")}>{labels.projects}</Link><Link href={localized("/about/")}>{labels.about}</Link></nav><div className="liquid-controls"><div className="liquid-lang" aria-label="Language / Idioma"><button type="button" aria-pressed={locale==='pt'} onClick={()=>language('pt')}>PT-BR</button><button type="button" aria-pressed={locale==='en'} onClick={()=>language('en')}>EN-US</button></div><button ref={menuTrigger} className="liquid-menu-button" type="button" aria-expanded={menu} aria-controls={menu?"liquid-menu":undefined} onClick={openMenu}>{menu?labels.close+' ×':labels.menu+' +'}</button></div></header>}
  <AnimatePresence>
   {menu&&<motion.div key="fullscreen-menu" ref={menuRef} id="liquid-menu" className="liquid-menu" data-social-preview={destination??"none"} data-route-preview={routePreview??"none"} data-motion={motionDisabled?"off":"on"} role="dialog" aria-modal="true" aria-label={labels.menu}
    initial={false} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:motionDisabled?0:.5,ease:[.22,1,.36,1]}}>
    <motion.div className="liquid-menu-sculpture" aria-hidden="true" initial={motionDisabled?false:{x:'8%',opacity:0}} animate={{x:0,opacity:1}} exit={{opacity:0}} transition={{duration:motionDisabled?0:.5}}>
      <LiquidBackdrop paused={motionDisabled} variant="menu"/>
    </motion.div>
    <div className="liquid-menu-panel"/>
    <div className="liquid-menu-route-overlay" aria-hidden="true">
     {mainDestinations.map((item,i)=><div key={item.id} className="liquid-menu-route-mark" data-route={item.id} data-active={routePreview===item.id?'true':'false'}>
      <span className="liquid-menu-route-number">0{i+1}</span><div className="liquid-menu-route-caption"><span>{item.detail}</span><strong>{item.label}.</strong></div>
     </div>)}
    </div>
    <div className="liquid-menu-destination" aria-hidden="true">
      <div className="liquid-menu-destination-shade"/>
      {(["github","linkedin","resume"] as const).map((id)=><div key={id} className="liquid-menu-destination-mark" data-destination={id} data-active={destination===id?"true":"false"}><MenuDestinationIcon destination={id}/></div>)}
    </div>
    <header className="liquid-menu-top"><Link href={localized("/")} className="liquid-menu-brand"><b>gm_</b><span>GUSTAVO MARTINS / BLOHSH</span></Link><button className="liquid-menu-close" type="button" onClick={closeMenu}>{labels.close.toUpperCase()} ×</button></header>
    <motion.nav className="liquid-menu-links" aria-label={labels.menu} initial="closed" animate="open" exit="closed" variants={{closed:{},open:{transition:{staggerChildren:motionDisabled?0:.065,delayChildren:motionDisabled?0:.06}}}}>
      {mainDestinations.map((item,i)=>
        <motion.a key={item.id} href={localized(item.href)} data-route={item.id} data-preview={routePreview===item.id?'true':'false'}
         onPointerEnter={e=>{if(e.pointerType!=='touch')setHoverDestination(item.id)}} onPointerLeave={()=>setHoverDestination(null)}
         onFocus={()=>setFocusDestination(item.id)} onBlur={()=>setFocusDestination(null)}
         variants={{closed:{y:motionDisabled?0:24,opacity:0},open:{y:0,opacity:1,transition:{duration:motionDisabled?0:.32,ease:[.22,1,.36,1]}}}}><small>0{i+1}</small><span className="liquid-menu-route-label">{item.label}.<i aria-hidden="true">↗</i></span></motion.a>)}
    </motion.nav>
    <div className="liquid-menu-social">
      {([{id:'github',label:'GITHUB',href:'https://github.com/gustavormartins'},{id:'linkedin',label:'LINKEDIN',href:'https://www.linkedin.com/in/gustavoromaomartins2005/'},{id:'resume',label:labels.resume.toUpperCase(),href:'/recrutador/?lang='+locale}] as {id:MenuDestination;label:string;href:string}[]).map((item,i)=><span className="liquid-menu-social-item" key={item.id}>
       {i>0&&<span className="liquid-menu-social-separator" aria-hidden="true">/</span>}
       <a href={item.href} data-destination={item.id} data-preview={destination===item.id?"true":"false"}
        onPointerEnter={e=>{if(e.pointerType!=='touch')setHoverDestination(item.id)}} onPointerLeave={()=>setHoverDestination(null)}
        onFocus={()=>setFocusDestination(item.id)} onBlur={()=>setFocusDestination(null)}
        ><span className="liquid-menu-social-mark"><MenuDestinationIcon destination={item.id}/></span><span>{item.label}</span></a>
      </span>)}
    </div>
    <small className="liquid-menu-foot">BLOHSH — DIGITAL IDENTITY</small>
   </motion.div>}
  </AnimatePresence>
  {!menu&&<main id="conteudo" className="liquid-route-content">
   {view==='home'&&<section className="liquid-hero" id="inicio" ref={heroRef}>
    <LiquidBackdrop paused={motionDisabled||menu} />
    <div className="liquid-hero-content"><div className="liquid-logo" data-reveal>{animatedLogo?<video ref={videoRef} muted loop playsInline autoPlay={!motionDisabled} preload="metadata" poster="/assets/blohsh-logo.png" aria-label="Blohsh"><source src="/assets/blohsh-logo-transparente.webm" type="video/webm"/></video>:<img src="/assets/blohsh-logo.png" alt="Blohsh" width="320" height="320"/>}</div><h1 data-reveal>GUSTAVO MARTINS.</h1><p data-reveal>{labels.hero}</p><Link className="liquid-hero-cta" data-reveal href={localized("/work/")}>{labels.explore} <span aria-hidden="true">↗</span></Link></div>
    <div className="liquid-hero-bottom"><span>CATAGUASES / BRASIL</span><button type="button" onClick={()=>setPaused(!paused)} aria-pressed={paused||Boolean(reduced)} disabled={!hydrated||reduced}>{paused||reduced?labels.play:labels.pause}</button><span>BLOHSH © 2026</span></div>
   </section>}
   {view==='work'&&<section id="trabalhos" className="liquid-work" aria-label={labels.projects}>
    <div className="liquid-work-inner"><div className="liquid-index"><h2>{labels.projects}.<sup>(06)</sup></h2><div className="liquid-kicker">{labels.selected.toUpperCase()} / 2026</div><div className="liquid-list" aria-label={labels.projects}>{projects.map((p,i)=><button type="button" id={p.id==='opslens'?'python-lab':p.id==='blast'?'blohshblast':undefined} className="liquid-project-row" key={p.id} aria-pressed={i===active} onMouseEnter={()=>{if(matchMedia('(hover:hover) and (pointer:fine)').matches)select(i)}} onFocus={()=>select(i)} onClick={()=>select(i)}><span className="liquid-number">0{i+1}</span><strong>{p.name}</strong><span className="liquid-category">{p[locale].category}</span><span className="liquid-arrow" aria-hidden="true">↗</span></button>)}</div><div className="liquid-index-bottom"><span>{locale==='pt'?'PROJETO':'PROJECT'} / 0{active+1}</span><p>{copy.description}</p></div></div>
    <div className="liquid-feature" data-active-project={project.id}><div className="liquid-project-stage" aria-hidden="true"><LiquidBackdrop paused={motionDisabled} variant="projects"/></div><AnimatePresence mode="sync" initial={false}><motion.article key={project.id} className="liquid-cover" data-project={project.id} style={{backgroundColor:project.cover,"--cover-accent":project.accent} as CSSProperties} initial={motionDisabled?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:motionDisabled?0:.35}}><div className="liquid-cover-top"><span>BLOHSH  /  0{active+1}</span><img src="/assets/blohsh-logo.png" width="35" height="35" alt="" aria-hidden="true"/></div><span className="liquid-cover-status">{copy.status}</span><span className="liquid-watermark" aria-hidden="true">0{active+1}</span><h3>{copy.title[0]}<br/><em>{copy.title[1]}</em></h3><p>{copy.description}</p><div className="liquid-concepts">{copy.labels.map((s,i)=><div key={s}><span>{s}</span><b>0{i+1}</b></div>)}</div><div className="liquid-cover-bottom"><span>{project.id==='sales'?(locale==='pt'?'Dados · Automação':'Data · Automation'):project.id==='blast'?'TypeScript · Vite · PWA':project.id==='salinha'?'Bash · KDE · Wayland':project.id==='replica'?'Rust · CI':project.tech}</span><small>{labels.concept.toUpperCase()}</small></div></motion.article></AnimatePresence><div className="liquid-feature-footer"><div className="liquid-project-media-controls"><span>{(locale==='pt'?'Trailer disponível':'Trailer available').toUpperCase()}</span>{!reduced&&<button type="button" aria-pressed={paused} onClick={()=>setPaused(v=>!v)}>{paused?labels.play:labels.pause}</button>}</div><Link href={localized("/work/"+project.id+"/")}>{labels.view.toUpperCase()} ↗</Link></div></div></div>
   </section>}
   {view==='case'&&<section id="projeto" className="liquid-detail liquid-glass-case" data-case-project={project.id} style={{"--case-accent":project.accent,"--case-art":'url(/filmes/'+project.id+'-liquid.webp)'} as CSSProperties}>
    <div className="liquid-case-atmosphere" aria-hidden="true"/>
    <div className="liquid-case-container">
     <div className="liquid-case-top"><Link className="liquid-case-back" href={localized("/work/?project="+project.id)}><span aria-hidden="true">←</span> {labels.projects}</Link><span className="liquid-case-count">0{selectedIndex+1} <span>/</span> 0{projects.length}</span></div>
     <div className="liquid-case-hero">
      <div className="liquid-detail-head">
       <div className="liquid-case-meta"><span>{copy.category}</span><span className="liquid-case-status"><i aria-hidden="true"/>{copy.status}</span></div>
       <h1>{project.name}<span>.</span></h1>
       <p>{copy.description}</p>
       <ul className="liquid-case-tags" aria-label={locale==='pt'?'Tecnologias':'Technologies'}>{(project.id==='sales'?(locale==='pt'?'Dados · Automação':'Data · Automation'):project.tech).split(' · ').map(tech=><li key={tech}>{tech}</li>)}</ul>
       <div className="liquid-links liquid-case-actions">
        {project.demo&&<a className="liquid-case-primary" href={localized(project.demo)}>{labels.demo}<span aria-hidden="true"> ↗</span></a>}
        {project.repo&&<a className={!project.demo?'liquid-case-primary':'liquid-case-secondary'} href={project.repo} target="_blank" rel="noreferrer">{labels.source}<span aria-hidden="true"> ↗</span></a>}
        {project.caseHref&&<a className="liquid-case-secondary" href={localized(project.caseHref)}>{labels.case}<span aria-hidden="true"> ↗</span></a>}
        {!project.demo&&!project.repo&&!project.caseHref&&<a className="liquid-case-primary" href="#project-details">{locale==='pt'?'Sobre o projeto':'About the project'}<span aria-hidden="true"> ↓</span></a>}
       </div>
      </div>
      <div className="liquid-case-media"><ProjectTrailer key={project.id} id={project.id} name={project.name} kind={project.trailerKind} locale={locale}/></div>
     </div>
     <div className="liquid-detail-grid" id="project-details">
      <article className="liquid-case-card liquid-case-evidence"><div className="liquid-case-card-icon" aria-hidden="true">↳</div><h2>{labels.evidence}</h2><p>{copy.evidence}</p></article>
      <article className="liquid-case-card liquid-case-limit"><div className="liquid-case-card-icon" aria-hidden="true">◇</div><h2>{labels.limit}</h2><p>{copy.limitation}</p></article>
     </div>
     <nav className="liquid-case-neighbors" aria-label={locale==='pt'?'Navegação entre projetos':'Project navigation'}>
      {selectedIndex>0&&<Link className="liquid-case-neighbor" data-direction="previous" href={localized("/work/"+projects[selectedIndex-1].id+"/")}><img src={'/filmes/'+projects[selectedIndex-1].id+'-liquid.webp'} alt="" width="96" height="96" loading="lazy"/><span><small>{locale==='pt'?'Projeto anterior':'Previous project'}</small><strong>{projects[selectedIndex-1].name}</strong></span><b aria-hidden="true">←</b></Link>}
      {selectedIndex<projects.length-1&&<Link className="liquid-case-neighbor" data-direction="next" href={localized("/work/"+projects[selectedIndex+1].id+"/")}><img src={'/filmes/'+projects[selectedIndex+1].id+'-liquid.webp'} alt="" width="96" height="96" loading="lazy"/><span><small>{locale==='pt'?'Próximo projeto':'Next project'}</small><strong>{projects[selectedIndex+1].name}</strong></span><b aria-hidden="true">↗</b></Link>}
     </nav>
    </div>
   </section>}
   {view==='about'&&<section id="sobre" className="liquid-about"><div className="liquid-kicker">GM / BLOHSH</div><h2>{labels.aboutTitle}</h2><p>{labels.aboutBody}</p><Link href={localized("/recrutador/")}>{labels.resume} ↗</Link></section>}
  {view==='contact'&&<section id="contato" className="liquid-footer"><h2>{labels.contactTitle}</h2><p>{labels.contactBody}</p><div><a href="mailto:gustavoromaom178@hotmail.com">E-mail ↗</a><a href={'https://github.com/gustavormartins'}>GitHub ↗</a><a href="https://www.linkedin.com/in/gustavoromaomartins2005/">LinkedIn ↗</a></div><small>BLOHSH / 2026</small></section>}
  </main>}
 </div>
}
