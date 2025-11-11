import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Freelancer PM",
  description: "Client, projects, payments & invoices in one place.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-50 bg-background-image">
        <header className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/30">
          <div className="max-w-6xl mx-auto flex items-center justify-between py-3 sm:py-4 px-3 sm:px-4">
            <div className="text-base sm:text-lg font-semibold tracking-tight text-white">
              Freelancer<span className="text-sky-400">PM</span>
            </div>
            <div className="hidden sm:block text-xs text-slate-400">
              Built with Next.js • Firebase • Stripe
            </div>
          </div>
        </header>
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6">{children}</main>
      </body>
    </html>
  );
}
