import { BrandLogo } from '@/components/BrandLogo';
import { FeaturedWork } from '@/components/FeaturedWork';
import './folio.css';

export default function Portfolio() {
  return <div className="folio">
    <a href="#sobre" className="skip">Pular para o conteúdo</a>
    <header><BrandLogo/><nav aria-label="Principal"><a href="#trabalhos">Projetos</a><a href="/recrutador/">Currículo</a><a href="#contato">Contato</a></nav></header>
    <main id="sobre">
      <section className="folio-intro"><div><p className="folio-location">Cataguases, MG</p><h1>Gustavo<br/>Martins<span>_</span></h1><p>Sou formado em Análise e Desenvolvimento de Sistemas. Na Energisa, trabalho com processos e indicadores. Fora de lá, escrevo APIs em Python, faço jogos para a web e mexo no Linux.</p></div>
        <div className="folio-print" aria-hidden="true"><img src="/assets/blohsh-logo.png" alt=""/><b>blohsh</b></div>
      </section>
      <section id="trabalhos"><div className="folio-heading"><h2>Projetos em destaque</h2><p>Abra um projeto para ver a demonstração.</p></div><FeaturedWork/></section>
      <section className="folio-more"><h2>Também no GitHub</h2>
        <a href="https://github.com/gustavormartins/salinha-linux-compat-kit"><strong>Salinha Linux Compat Kit</strong><span>Scripts Bash para investigar por que um AppImage não abre no KDE.</span></a>
        <a href="https://github.com/gustavormartins/Replica-audio-player"><strong>Replica Audio Player</strong><span>Projeto inicial em Rust com checagens de código no CI. A reprodução de áudio está planejada.</span></a>
      </section>
    </main>
    <footer id="contato"><div><h2>Contato</h2><p>Estou buscando minha primeira vaga júnior em TI.</p></div><nav aria-label="Contato profissional"><a className="folio-primary" href="mailto:gustavoromaom178@hotmail.com">Enviar e-mail</a><a href="https://www.linkedin.com/in/gustavoromaomartins2005/">LinkedIn</a><a href="https://github.com/gustavormartins">GitHub</a></nav></footer>
  </div>;
}
