import type { ReactNode } from 'react';
import { MobileNav } from '@/components/mobile-nav';
import { Sidebar } from '@/components/sidebar';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar alertCount={0} />
      <main style={{ flex: '1 1 auto', minWidth: 0, padding: '28px clamp(16px, 3vw, 48px) 64px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        {children}
      </main>
      <MobileNav />
    </div>
  );
}
