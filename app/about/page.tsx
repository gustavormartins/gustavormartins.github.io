import type { Metadata } from 'next';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import '../liquid.css';
export const metadata: Metadata={title:"Sobre",alternates:{canonical:'/about/'}};
export default function Page(){return <LiquidPortfolio view="about"/>}
