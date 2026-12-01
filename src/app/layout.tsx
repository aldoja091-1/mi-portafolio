import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "Aldo Justo Alonso | Ingeniero Mecatrónico";
const description =
  "Portafolio de Aldo Justo Alonso: ingeniería de procesos, calidad, mejora continua y automatización.";

export const metadata: Metadata = {
  metadataBase: new URL("https://aldoprojects.tech"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Aldo Justo Alonso",
    locale: "es_MX",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      // next-themes añade la clase "dark" antes de hidratar; esto evita la advertencia
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        <Script
          src="https://cloud.umami.is/script.js"
          data-website-id="8fcb2b91-b502-462a-971c-ec49b62f9897"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
