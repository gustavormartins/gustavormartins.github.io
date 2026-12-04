'use client';

import { useState } from 'react';

const projects = [
  { id: 'opslens', name: 'Blohsh OpsLens', tools: 'Python / FastAPI', summary: 'Um painel que mostra onde uma operação atrasou.', detail: 'Enviei eventos fictícios de montagem para a API. Ela compara o tempo de cada etapa com o prazo e devolve os indicadores que aparecem no painel.', demo: '/opslens/', action: 'Testar o painel', repo: 'gustavormartins.github.io/tree/main/labs/opslens', caption: 'Uma operação no prazo, um atraso e uma falha atualizam o mesmo painel.' },
  { id: 'blast', name: 'BlohshBlast', tools: 'JavaScript / PWA', summary: 'Um jogo de encaixar peças em um tabuleiro de 8 × 8.', detail: 'Implementei as regras de encaixe, a pontuação e a progressão da partida em JavaScript. O jogo também tem suporte a instalação como PWA.', demo: '/jogar/', action: 'Jogar uma partida', repo: 'blohshblast.github.io', caption: 'Do menu à partida: as peças ocupam o tabuleiro e a pontuação muda a cada jogada.' }
];

export function FeaturedWork() {
  const [open, setOpen] = useState<string | null>(null);
  return <div className="folio-projects">{projects.map(p => {
    const expanded = open === p.id;
    return <article key={p.id} id={p.id === 'opslens' ? 'python-lab' : 'blohshblast'} className={'showcase' + (expanded ? ' enlarged' : '')}>
      <div className="showcase-copy"><small>{p.tools}</small><h3>{p.name}</h3><p>{p.summary}</p>
      <a className="folio-primary" href={p.demo}>{p.action}</a>
      <button type="button" aria-expanded={expanded} aria-controls={'notes-'+p.id} onClick={()=>setOpen(expanded ? null : p.id)}>{expanded ? 'Recolher projeto' : 'Ampliar projeto'}</button></div>
      <video controls playsInline preload="metadata" poster={'/filmes/'+p.id+'.webp'} src={'/filmes/'+p.id+'.mp4'} aria-label={'Demonstração de '+p.name}/>
      <div className="showcase-notes" id={'notes-'+p.id} hidden={!expanded}><p>{p.detail}</p><a href={'https://github.com/gustavormartins/'+p.repo}>Ver código no GitHub</a></div>
    </article>;
  })}</div>;
}
