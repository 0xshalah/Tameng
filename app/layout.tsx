import type { Metadata } from "next";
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
  title: "Tameng — PRD + Security Build Pack untuk App Bikinan AI",
  description:
    "Ubah ide aplikasimu jadi PRD lengkap plus rules keamanan siap tempel untuk Cursor, Claude Code, dan Lovable. Standar keamanan tertanam sejak planning — sebelum satu baris kode ditulis.",
};

export default function RootLayout(props: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${rubik.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-white">
        {props.children}
      </body>
    </html>
  );
}
