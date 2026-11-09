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
      <body className="bg-slate-100 text-slate-800 antialiased font-sans">
        <AdminLayout>{children}</AdminLayout>
      </body>
    </html>
  );
}
