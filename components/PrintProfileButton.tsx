'use client';

import { Printer } from 'lucide-react';

export function PrintProfileButton({ label = 'IMPRIMIR / SALVAR PDF' }: { label?: string } = {}) {
  return (
    <button
      type="button"
      className="recruiter-button recruiter-button-secondary recruiter-print-button"
      onClick={() => window.print()}
      aria-label={label}
    >
      {label} <Printer size={17} aria-hidden="true" />
    </button>
  );
}
