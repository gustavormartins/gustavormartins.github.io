import type { Metadata } from 'next';
import { BrandLogo } from '@/components/BrandLogo';
import { PrintProfileButton } from '@/components/PrintProfileButton';
import '../folio.css';

export const metadata: Metadata = { title: 'Currículo de Gustavo Martins', alternates: {canonical:'/recrutador/'} };

export default function RecruiterProfile(){
  return <div className="folio cv"><header><BrandLogo/><nav aria-label="Navegação"><a href="/#trabalhos">Portfólio</a></nav></header>
    <main><p className="folio-location">Cataguases, MG · Currículo</p><h1>Gustavo Martins</h1>
    <p className="cv-intro">Busco uma oportunidade júnior em desenvolvimento ou suporte Linux. Minha experiência profissional vem das operações da Energisa. Nos projetos pessoais, pratico programação e diagnóstico de sistemas.</p>
    <section><h2>Experiência e formação</h2><dl>
      <dt>Grupo Energisa · GPAN</dt><dd>Jovem Aprendiz em Operações. Organizo informações de fornecedores, acompanho indicadores no Excel e trabalho com Power Apps e Power Automate.</dd>
      <dt>Análise e Desenvolvimento de Sistemas</dt><dd>Tecnólogo pela Universidade Estácio de Sá, concluído em dezembro de 2025.</dd>
      <dt>Gestão Industrial · SENAI</dt><dd>Aprendizagem profissional em processos e logística.</dd>
    </dl></section>
    <section id="evidencias"><h2>Competências demonstradas</h2><dl>
      <dt>Python e FastAPI</dt><dd>O OpsLens recebe eventos, valida os dados e calcula atrasos por etapa. <a href="/opslens/">Experimentar o painel</a></dd>
      <dt>Linux e Bash</dt><dd>No Salinha, reuni testes e logs para diagnosticar falhas de AppImage em KDE e Wayland. <a href="https://github.com/gustavormartins/salinha-linux-compat-kit">Consultar o kit</a></dd>
      <dt>JavaScript</dt><dd>No BlohshBlast, implementei encaixe de peças, pontuação e progressão. <a href="/jogar/">Experimentar o jogo</a></dd>
    </dl></section></main>
    <footer><div><h2>Contato profissional</h2><a href="mailto:gustavoromaom178@hotmail.com">gustavoromaom178@hotmail.com</a></div><PrintProfileButton/></footer>
  </div>;
}
