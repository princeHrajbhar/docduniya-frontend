import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BackendKeepAlive } from "@/core/keepAlive/BackendKeepAlive";
import { StoreProvider } from "@/core/store/StoreProvider";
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
  title: "DocDuniya – Find & Book Trusted Doctors",
  description: "Find verified doctors, book in-clinic or video consultations, and manage your care in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <StoreProvider>{children}</StoreProvider>
        <BackendKeepAlive />
      </body>
    </html>
  );
}
