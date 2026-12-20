import type { Metadata } from "next";
import Cursor from "@/app/cursor";
import "./globals.css";
import { Stack_Sans_Headline } from "next/font/google";

const headlineFont = Stack_Sans_Headline({
  variable: "--font-stack-sans-headline",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Zeynep Neda — Portfolio",
  description: "A designer with an engineer's mindset",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${headlineFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <Cursor />
        {children}
      </body>
    </html>
  );
}