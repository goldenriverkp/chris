import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'Chris CRM',
  description: 'System CRM',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <body className="font-sans antialiased">
        <Sidebar />
        <main className="md:ml-64 min-h-screen p-4 md:p-8 pt-16 md:pt-8">
          {children}
        </main>
      </body>
    </html>
  );
}
