import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'HPC EZE — Digital Products Store',
  description: 'Premium templates, UI kits, e-books, and developer tools by HPC EZE.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-zinc-950 text-zinc-100">
        {children}
      </body>
    </html>
  );
}