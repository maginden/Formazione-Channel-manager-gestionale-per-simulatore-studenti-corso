import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FrontDesk Master | Simulazione Formazione Hotel',
  description: 'Impara a gestire le prenotazioni alberghiere come un professionista.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#f5f5f5] text-slate-900">
        {children}
      </body>
    </html>
  );
}
