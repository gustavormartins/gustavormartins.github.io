import type { Metadata } from 'next';
import { LocalePage } from '@/components/SecondaryLocale';
import GameView from './GameView';
import GameViewEn from './GameViewEn';
export const metadata: Metadata = {
  title: 'Jogue BlohshBlast — demonstração interativa do projeto',
  description: 'Jogue o BlohshBlast original no próprio portfólio. Explore o tabuleiro 8×8, modos de jogo, pontuação e código-fonte.',
  alternates: { canonical: '/jogar/' },
  openGraph: {
    title: 'BlohshBlast — demonstração jogável',
    description: 'Interaja com o jogo real e conheça a engenharia por trás do projeto.',
    url: '/jogar/',
    type: 'website'
  }
};
export default function Page(){return <LocalePage pt={<GameView/>} en={<GameViewEn/>}/>}
