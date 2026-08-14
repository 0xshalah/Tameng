import type { Metadata } from "next";
import { ViewTransition } from "react";
import { JetBrains_Mono, Rubik, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Tameng — App AI Kamu Udah Aman Belum?",
    template: "%s — Tameng",
  },
  description:
    "Tameng ubah ide aplikasimu jadi PRD lengkap plus Build Pack: aturan keamanan siap tempel buat Cursor, Claude Code, dan Lovable. Biar AI kamu ngoding dengan standar, bukan asal jadi.",
  twitter: { card: "summary_large_image" },
};

export default function RootLayout(props: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${rubik.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-white">
        <ViewTransition>{props.children}</ViewTransition>
      </body>
    </html>
  );
}
