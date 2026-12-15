'use client';
import './secondary-locale.css';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
type Lang='pt'|'en';
const LocaleContext=createContext<{lang:Lang;change:(lang:Lang)=>void}>({lang:'pt',change:()=>{}});
export function LocalePage({pt,en}:{pt:ReactNode;en:ReactNode}){
 const [lang,setLang]=useState<Lang>('pt');
 useEffect(()=>{try{const q=new URLSearchParams(location.search).get('lang');const saved=localStorage.getItem('blohsh-locale');if(q==='pt'||q==='en')setLang(q);else if(saved==='pt'||saved==='en')setLang(saved)}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=lang==='en'?'en-US':'pt-BR'},[lang]);
 function change(next:Lang){setLang(next);try{const url=new URL(location.href);url.searchParams.set('lang',next);history.replaceState(null,'',url);localStorage.setItem('blohsh-locale',next)}catch{}}
 return <LocaleContext.Provider value={{lang,change}}>{lang==='en'?en:pt}</LocaleContext.Provider>
}
export function LocaleSelector(){const {lang,change}=useContext(LocaleContext);return <div className="secondary-locale" role="group" aria-label={lang==='en'?'Language':'Idioma'}><button type="button" aria-pressed={lang==='pt'} onClick={()=>change('pt')}>PT-BR</button><button type="button" aria-pressed={lang==='en'} onClick={()=>change('en')}>EN-US</button></div>}
