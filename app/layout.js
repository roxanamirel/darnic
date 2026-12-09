import { Fraunces, Geist } from "next/font/google";
import { cookies } from "next/headers";
import Link from "next/link";
import { setLang } from "@/app/actions";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { getT } from "@/lib/i18n";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Darnic",
  description: "Nevoi concrete publicate de ONG-uri, acoperite direct de oameni.",
};

export default async function RootLayout({ children }) {
  const [t, store] = await Promise.all([getT(), cookies()]);
  return (
    <html
      lang={t.lang}
      data-theme={store.get("theme")?.value ?? "dark"}
      className={`${geist.variable} ${fraunces.variable} antialiased`}
    >
      <body className="flex min-h-screen flex-col font-sans">
        <header className="sticky top-0 z-10 border-b border-line/60 bg-bg/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
              <Logo className="h-7 w-10" />
              Darnic
            </Link>
            <nav className="flex items-center gap-2">
              <Link href="/ong" className="link mr-2">
                {t.nav.org}
              </Link>
              <ThemeToggle label={t.theme} />
              <form action={setLang.bind(null, t.lang === "ro" ? "en" : "ro")}>
                <button className="btn-ghost size-11 px-0 text-xs font-semibold">{t.lang === "ro" ? "EN" : "RO"}</button>
              </form>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20">{children}</main>
        <footer className="flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-line/60 py-6 text-xs text-muted">
          <span>{t.footer}</span>
          <Link href="/termeni" className="link text-xs">
            {t.legal.terms}
          </Link>
          <Link href="/confidentialitate" className="link text-xs">
            {t.legal.privacy}
          </Link>
        </footer>
      </body>
    </html>
  );
}
