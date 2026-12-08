import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { Abertura } from '@/components/abertura';
import './globals.css';

// Fonte única do app, auto-hospedada pelo Next (sem requisição a terceiros em produção).
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Estação App', template: '%s · Estação App' },
  description: 'Inteligência de gestão da Pousada e Restaurante Estação',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0e1210' },
    { media: '(prefers-color-scheme: light)', color: '#f2f3f0' },
  ],
};

/**
 * Roda antes da primeira pintura: aplica o tema escolhido, o estado do menu e decide se a
 * abertura aparece (só no primeiro acesso da sessão). Evita piscar e deslocamento de layout.
 */
const bootScript = `(function(){try{var d=document.documentElement,s=localStorage;var t=s.getItem('tema');if(t==='claro'||t==='escuro')d.dataset.tema=t;if(s.getItem('menu')==='fechado')d.dataset.menu='fechado';if(!sessionStorage.getItem('abertura')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.abertura='1';sessionStorage.setItem('abertura','1');addEventListener('pointerdown',function(){delete d.dataset.abertura},{once:true});setTimeout(function(){delete d.dataset.abertura},1600)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <Abertura />
        {children}
      </body>
    </html>
  );
}
