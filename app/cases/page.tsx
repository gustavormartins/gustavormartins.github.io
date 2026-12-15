import type { Metadata } from 'next';
import { LocalePage } from '@/components/SecondaryLocale';
import CasesView from './CasesView';
import CasesViewEn from './CasesViewEn';
export const metadata: Metadata = {
  title: 'Estudos de caso',
  description: 'Projetos reais de Gustavo Martins: um puzzle web, um kit comunitário de diagnóstico Linux e um experimento de arquitetura Rust.',
};
export default function Page(){return <LocalePage pt={<CasesView/>} en={<CasesViewEn/>}/>}
