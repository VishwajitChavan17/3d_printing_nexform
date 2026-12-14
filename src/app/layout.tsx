import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import Navbar from '@/components/layout/Navbar';
import { QuoteFileProvider } from '@/context/QuoteFileContext';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'NEXFORM — Precision 3D Printing on Creality K1C',
  description:
    'On-demand precision 3D printing in PLA and ABS powered by Creality K1C CoreXY printers. Upload your CAD file for an instant preview and quote.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              `(function(){try{var theme=localStorage.getItem('nexform-theme');` +
              `if(theme==='dark'||theme==='light')document.documentElement.dataset.theme=theme;` +
              `}catch(error){console.error('Unable to read saved theme preference.',error);}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-surface text-on-surface antialiased selection:bg-primary/30 selection:text-on-surface">
        <QuoteFileProvider>
          <Navbar />
          {children}
        </QuoteFileProvider>
      </body>
    </html>
  );
}
