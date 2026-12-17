import type { Metadata } from 'next';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import '../liquid.css';
export const metadata: Metadata={title:"Projetos",alternates:{canonical:'/work/'}};
export default function Page(){return <LiquidPortfolio view="work"/>}
