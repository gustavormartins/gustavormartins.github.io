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
    return <article key={p.id} id={p.id === 'opslens' ? 'python-lab' : 'blohshblast'} className="folio-project">
      <h3><button type="button" aria-expanded={expanded} aria-controls={'panel-' + p.id} onClick={() => setOpen(expanded ? null : p.id)}>
        <img className="film-thumb" src={'/filmes/' + p.id + '.webp'} alt="" width="160" height="104"/>
        <span className="folio-project-title"><small>{p.tools}</small><strong>{p.name}</strong><span>{p.summary}</span></span>
        <span className="folio-expand" aria-hidden="true">{expanded ? '−' : '+'}</span>
      </button></h3>
      <div id={'panel-' + p.id} hidden={!expanded}>{expanded && <div className="film-body">
        <figure><video controls playsInline preload="metadata" poster={'/filmes/' + p.id + '.webp'} aria-label={'Demonstração de ' + p.name} src={'/filmes/' + p.id + '.mp4'}/><figcaption>{p.caption}</figcaption></figure>
        <div><p>{p.detail}</p><a className="folio-primary" href={p.demo}>{p.action}</a><a className="folio-source" href={'https://github.com/gustavormartins/' + p.repo}>Ver código</a></div>
      </div>}</div>
    </article>;
  })}</div>;
}
