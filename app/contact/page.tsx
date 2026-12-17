import type { Metadata } from 'next';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import '../liquid.css';
export const metadata: Metadata={title:"Contato",alternates:{canonical:'/contact/'}};
export default function Page(){return <LiquidPortfolio view="contact"/>}
