import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { LiquidPortfolio } from '@/components/LiquidPortfolio';
import './liquid.css';

export default function Portfolio() {
  const animatedLogo = existsSync(join(process.cwd(), 'public', 'assets', 'blohsh-logo-transparente.webm'));
  return <LiquidPortfolio animatedLogo={animatedLogo} />;
}
