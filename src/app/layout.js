//src/app/layout.js

import "./globals.css";


import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Script from "next/script";
import config from "@/config/config";
import Providers from "@/components/Providers";

export const metadata = {
  title: "Gotapoll",
  description: "Explore polls, share opinions and vote.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <meta
          name="google-adsense-account"
          content={config.ADSENSEID}
        />
      </head>

      <body>
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.ADSENSEID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />

        <Providers>
          <div className="min-h-screen bg-slate-50">
            <Header />

            <main className="min-h-[calc(100vh-64px)]">
              {children}
            </main>

            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
