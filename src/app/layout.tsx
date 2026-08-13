import type { Metadata } from "next";
import { Geist, Inter, JetBrains_Mono } from "next/font/google";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistHeading = Geist({
  variable: "--font-geist-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Eng Graph Explorer",
  description: "Impact analysis and expert discovery over an engineering org's dependency graph",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistHeading.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full bg-slate-50 font-sans text-slate-900">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <main className="mx-auto w-full max-w-6xl px-8 py-10">{children}</main>
        </div>
      </body>
    </html>
  );
}
