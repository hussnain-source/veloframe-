import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeloFrame | Live Video Avatars & Dynamic Profile Frames",
  description: "Turn any photo or 3-second clip into a glowing, PUBG-style live animated avatar for Discord, Telegram, and social bio cards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#050508] text-slate-100 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
