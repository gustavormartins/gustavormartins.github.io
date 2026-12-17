import type { Metadata } from 'next';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import '../liquid.css';
export const metadata: Metadata={title:"Menu",alternates:{canonical:'/menu/'}};
export default function Page(){return <LiquidPortfolio view="menu"/>}
