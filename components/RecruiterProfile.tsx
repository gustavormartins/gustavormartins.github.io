'use client';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/BrandLogo';
import { PrintProfileButton } from '@/components/PrintProfileButton';
import '../app/folio.css';

type Lang='pt'|'en';
const copy={
 pt:{nav:'Portfólio',location:'Cataguases, MG · Currículo',intro:'Busco uma oportunidade júnior em desenvolvimento ou suporte Linux. Minha experiência profissional vem das operações da Energisa. Nos projetos pessoais, pratico programação e diagnóstico de sistemas.',experience:'Experiência e formação',energisa:'Jovem Aprendiz em Operações. Organizo informações de fornecedores, acompanho indicadores no Excel e trabalho com Power Apps e Power Automate.',degree:'Análise e Desenvolvimento de Sistemas',education:'Tecnólogo pela Universidade Estácio de Sá, concluído em dezembro de 2025.',senai:'Gestão Industrial · SENAI',training:'Aprendizagem profissional em processos e logística.',skills:'Competências demonstradas',ops:'O OpsLens recebe eventos, valida os dados e calcula atrasos por etapa.',opsLink:'Experimentar o painel',linux:'No Salinha, reuni testes e logs para diagnosticar falhas de AppImage em KDE e Wayland.',linuxLink:'Consultar o kit',blast:'No BlohshBlast, implementei encaixe de peças, pontuação e progressão.',blastLink:'Experimentar o jogo',contact:'Contato profissional',print:'Imprimir / salvar PDF'},
 en:{nav:'Portfolio',location:'Cataguases, MG, Brazil · Resume',intro:'Seeking a junior role in software development or Linux support. My professional experience comes from operations at Energisa. In personal projects, I practice programming and system diagnostics.',experience:'Experience and education',energisa:'Operations apprentice. I organize supplier information, track indicators in Excel, and work with Power Apps and Power Automate.',degree:'Systems Analysis and Development',education:'Technology degree from Universidade Estácio de Sá, completed in December 2025.',senai:'Industrial Management · SENAI',training:'Vocational apprenticeship in processes and logistics.',skills:'Demonstrated skills',ops:'OpsLens receives events, validates data and calculates delays at each stage.',opsLink:'Try the dashboard',linux:'In Salinha, I collected tests and logs to diagnose AppImage failures on KDE and Wayland.',linuxLink:'View the kit',blast:'In BlohshBlast, I implemented piece placement, scoring and progression.',blastLink:'Try the game',contact:'Professional contact',print:'Print / save PDF'}
};
export default function RecruiterProfile(){
 const [lang,setLang]=useState<Lang>('pt');
 useEffect(()=>{try{const q=new URLSearchParams(location.search).get('lang');const s=localStorage.getItem('blohsh-locale');if(q==='en'||q==='pt')setLang(q);else if(s==='en'||s==='pt')setLang(s)}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=lang==='en'?'en-US':'pt-BR'},[lang]);
 function change(next:Lang){setLang(next);try{localStorage.setItem('blohsh-locale',next);const u=new URL(location.href);u.searchParams.set('lang',next);history.replaceState(null,'',u)}catch{}}
 const c=copy[lang];
 return <div className="folio cv"><header><BrandLogo/><nav aria-label={c.nav}><a href={'/?lang='+lang+'#trabalhos'}>{c.nav}</a><button type="button" aria-pressed={lang==='pt'} onClick={()=>change('pt')}>PT-BR</button><button type="button" aria-pressed={lang==='en'} onClick={()=>change('en')}>EN-US</button></nav></header>
 <main><p className="folio-location">{c.location}</p><h1>Gustavo Martins</h1>
 <p className="cv-intro">{c.intro}</p>
 <section><h2>{c.experience}</h2><dl><dt>Grupo Energisa · GPAN</dt><dd>{c.energisa}</dd><dt>{c.degree}</dt><dd>{c.education}</dd><dt>{c.senai}</dt><dd>{c.training}</dd></dl></section>
 <section id="evidencias"><h2>{c.skills}</h2><dl>
 <dt>{lang==='en'?'Python and FastAPI':'Python e FastAPI'}</dt><dd>{c.ops} <a href={'/opslens/?lang='+lang}>{c.opsLink}</a></dd>
 <dt>{lang==='en'?'Linux and Bash':'Linux e Bash'}</dt><dd>{c.linux} <a href="https://github.com/gustavormartins/salinha-linux-compat-kit">{c.linuxLink}</a></dd>
 <dt>JavaScript</dt><dd>{c.blast} <a href={'/jogar/?lang='+lang}>{c.blastLink}</a></dd></dl></section></main>
 <footer><div><h2>{c.contact}</h2><a href="mailto:gustavoromaom178@hotmail.com">gustavoromaom178@hotmail.com</a></div><PrintProfileButton label={c.print}/></footer></div>
}
