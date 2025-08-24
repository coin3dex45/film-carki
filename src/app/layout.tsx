import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/core/config/ThemeContext";
import { Providers } from "@/shared/components/Providers";
import { GlobalLayout } from "@/shared/components/layout/GlobalLayout";
import { ToastProvider } from "@/shared/components/ui/Toast";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Film Çarkı - Film ve Dizi Önerisi",
  description: "Rastgele film ve dizi önerileri için çarkı çevirin!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>
          <ThemeProvider>
            <ToastProvider>
              <GlobalLayout>
                {children}
              </GlobalLayout>
            </ToastProvider>
          </ThemeProvider>
        </Providers>
      </body>
    </html>
  );
}
