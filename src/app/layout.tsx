import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Alif Ikhwan Aulad Alhafidz - Portfolio",
    template: "%s | Alif Ikhwan",
  },
  description: "Developer yang juga punya mata fotografer",
  openGraph: {
    title: "Alif Ikhwan Aulad Alhafidz - Portfolio",
    description: "Developer yang juga punya mata fotografer",
    type: "website",
    locale: "id_ID",
    images: [
      {
        url: "/images/hero/hero-media.jpg",
        width: 1200,
        height: 630,
        alt: "Alif Ikhwan Aulad Alhafidz - Developer & Fotografer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Alif Ikhwan Aulad Alhafidz - Portfolio",
    description: "Developer yang juga punya mata fotografer",
    images: ["/images/hero/hero-media.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <link rel="preconnect" href="https://api.github.com" />
        <link rel="dns-prefetch" href="https://api.github.com" />
        <link rel="preload" as="image" href="/images/hero/hero-media.jpg" fetchPriority="high" />
      </head>
      <body className="antialiased min-h-screen flex flex-col relative bg-slate-50 text-slate-900">
        <SmoothScrollProvider>
          <ScrollProgressBar />
          <Navbar />
          <main className="flex-grow pt-24">
            {children}
          </main>
          <Footer />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
