import type { Metadata, Viewport } from "next";
import { Gowun_Batang } from "next/font/google";
import "./globals.css";

const letter = Gowun_Batang({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-letter",
  preload: false,
});

export const metadata: Metadata = {
  title: "Farshore · Messages in bottles",
  description: "Put what's on your mind in a bottle. A stranger on the other side of the world picks it up and writes back.",
};

export const viewport: Viewport = {
  themeColor: "#07111f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${letter.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
