import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' });

export const metadata: Metadata = {
  title: 'Zenith Focus',
  description: 'Minimalist focus dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Adding suppressHydrationWarning to html and body is useful when manipulating classes
  return (
    <html lang="en" className={`${inter.variable} ${space.variable} dark`} suppressHydrationWarning>
      <body className="font-sans bg-zinc-50 dark:bg-black text-zinc-900 dark:text-white antialiased selection:bg-blue-500/30 selection:text-blue-200 transition-colors duration-300" suppressHydrationWarning>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
