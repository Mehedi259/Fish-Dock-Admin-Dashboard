import type { Metadata } from 'next';
import './globals.css';
import AdminLayout from '@/components/AdminLayout';

export const metadata: Metadata = {
  title: 'Fish Dock – Admin Operations & Order Management Dashboard',
  description: 'Manage fresh fish stock, daily market rates, WhatsApp order requests, and customer confirmations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fishdockbd.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.fishdockbd.com" />
      </head>
      <body className="bg-slate-100 text-slate-800 antialiased font-sans">
        <AdminLayout>{children}</AdminLayout>
      </body>
    </html>
  );
}
