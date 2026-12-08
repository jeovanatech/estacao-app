'use client';

import { useEffect, useState } from 'react';
import { Icon } from './icons';

type Tema = 'sistema' | 'claro' | 'escuro';
const NEXT: Record<Tema, Tema> = { sistema: 'claro', claro: 'escuro', escuro: 'sistema' };
const LABEL: Record<Tema, string> = { sistema: 'Tema: automático', claro: 'Tema: claro', escuro: 'Tema: escuro' };
const ICON: Record<Tema, string> = { sistema: 'auto', claro: 'sol', escuro: 'lua' };

/** Alterna entre automático (segue o aparelho), claro e escuro. Troca só variáveis de cor: custo zero. */
export function ThemeToggle() {
  const [tema, setTema] = useState<Tema>('sistema');
  useEffect(() => {
    const t = document.documentElement.dataset.tema;
    if (t === 'claro' || t === 'escuro') setTema(t);
  }, []);
  function next() {
    const n = NEXT[tema];
    setTema(n);
    const d = document.documentElement;
    if (n === 'sistema') delete d.dataset.tema;
    else d.dataset.tema = n;
    try { localStorage.setItem('tema', n); } catch {}
  }
  return (
    <button type="button" className="btn" onClick={next} aria-label={LABEL[tema]} title={LABEL[tema]} style={{ width: 44, padding: 0 }}>
      <Icon name={ICON[tema]!} />
    </button>
  );
}
