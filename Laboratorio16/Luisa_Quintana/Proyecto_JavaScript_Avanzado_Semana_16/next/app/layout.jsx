import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Talleres | Next.js'
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <header>
          <nav>
            <Link href="/">UTP · NEXT.JS</Link>
            {' | '}
            <Link href="/">Catálogo</Link>
            {' · '}
            <Link href="/acerca">Acerca del portal</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
