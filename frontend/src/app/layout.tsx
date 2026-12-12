import "./globals.css";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "ColdMail AI — Automated Outreach Studio",
  description: "AI-driven cold email campaign sender with Gemini copywriting and pure Python validation",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-slate-50 dark:bg-[#090b13] text-slate-900 dark:text-slate-100 antialiased min-h-screen flex flex-col relative selection:bg-indigo-500/20 selection:text-indigo-700 dark:selection:text-indigo-200 transition-colors duration-200">
        {/* Subtle ambient mesh aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[420px] overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-400/10 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-cyan-500/10 blur-3xl" />
        </div>

        <ThemeProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
