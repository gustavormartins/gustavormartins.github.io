import type { Metadata } from 'next';
import { LocalePage } from '@/components/SecondaryLocale';
import OpsLensView from './OpsLensView';
import OpsLensViewEn from './OpsLensViewEn';
export const metadata: Metadata = {
  title: 'Blohsh OpsLens — demonstração Python FastAPI',
  description: 'Envie eventos fictícios e explore indicadores reais calculados por uma API Python FastAPI: métricas de SLA, falhas e incidentes.',
  alternates: { canonical: '/opslens/' },
  openGraph: {
    title: 'Blohsh OpsLens — Python ao vivo no portfólio',
    description: 'Um dashboard para explorar respostas reais de uma API FastAPI usando somente dados sintéticos.',
    url: '/opslens/',
    type: 'website',
  },
};
export default function Page(){return <LocalePage pt={<OpsLensView/>} en={<OpsLensViewEn/>}/>}
