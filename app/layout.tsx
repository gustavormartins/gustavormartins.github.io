import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://gustavormartins.vercel.app'),
  title: { default: 'Gustavo Martins — Desenvolvimento e Linux', template: '%s | Gustavo Martins' },
  description: 'Projetos selecionados de engenharia de software, Linux e experiências digitais. Um portfólio com identidade Blohsh.',
  applicationName: 'BLOHSH / Gustavo Martins',
  keywords: ['desenvolvimento de software','Linux','Rust','JavaScript','Next.js','automação'],
  openGraph: { title: 'Gustavo Martins — Portfólio Blohsh', description: 'Projetos pessoais em Python, JavaScript e Linux, com demonstrações e código.', locale: 'pt_BR', type: 'website' },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#050807' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
