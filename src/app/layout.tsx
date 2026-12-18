import type { Metadata } from "next";
import Image from "next/image";
import { asset, pathFor, origin } from "@/lib/site";
import { SiteNav } from "@/components/SiteNav";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "Typebrim — Test text overflow in your browser",
    template: "%s · Typebrim",
  },
  description:
    "Check how a button, badge or headline handles longer text, measure clipping and copy the CSS fix.",
  icons: { icon: asset("mark.svg") },
};
function Logo() {
  return (
    <a className="logo" href={pathFor("/")}>
      <Image
        priority
        src={asset("typebrim.svg")}
        width={143}
        height={31}
        alt="Typebrim home"
      />
    </a>
  );
}
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="mast">
          <div className="shell">
            <Logo />
            <SiteNav />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="shell bottom">
          <Logo />
          <nav aria-label="Footer">
            <a href={pathFor("/lab")}>Layout lab</a>
            <a href={pathFor("/support")}>Support</a>
            <a href={pathFor("/privacy")}>Privacy</a>
          </nav>
        </footer>
      </body>
    </html>
  );
}
