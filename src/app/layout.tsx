import type { Metadata } from "next";
import { Poppins, Libre_Baskerville, IBM_Plex_Mono, Nothing_You_Could_Do } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ScrollProgressBar } from "@/components/ui/ScrollProgressBar";
import { BackToTop } from "@/components/ui/BackToTop";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const handFont = Nothing_You_Could_Do({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://alif.gg7.dev"),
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
        url: "/images/gallery-home/2.webp",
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
    images: ["/images/gallery-home/2.webp"],
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem("theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {
    document.documentElement.classList.remove("dark");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${poppins.variable} ${libreBaskerville.variable} ${ibmPlexMono.variable} ${handFont.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://api.github.com" />
        <link rel="dns-prefetch" href="https://api.github.com" />
      </head>
      <body className="bg-background text-foreground font-sans antialiased min-h-screen flex flex-col relative">
        <ThemeProvider>
          <SmoothScrollProvider>
            <ScrollProgressBar />
            <Navbar />
            <main className="flex-grow pt-24">
              {children}
            </main>
            <Footer />
            <BackToTop />
          </SmoothScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
