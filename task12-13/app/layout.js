import Link from 'next/link';
import './globals.css';
export const metadata = {
    title: 'Zen-Money — Лабораторная 12–13',
    description: 'Zen-Money на Next.js: операции, категории, API routes',
};
export default function RootLayout({ children }) {
    return (<html lang="ru">
      <body>
        <header className="site-header">
          <h1 className="site-header__title">
            <Link href="/">Zen-Money</Link>
          </h1>
          <nav className="site-header__nav">
            <Link href="/">Операции</Link>
            <Link href="/add">Добавить</Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>);
}
