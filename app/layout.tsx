import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ServerToaster } from "./ServerToaster";
import NavigationProgress from "./NavigationProgress";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Influencer Platform",
  description: "Micro-influencer creator and campaign workflow MVP",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <NavigationProgress />
        {children}
        <ServerToaster />
      </body>
    </html>
  );
}
