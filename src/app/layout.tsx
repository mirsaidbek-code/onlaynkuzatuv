import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Onlayn Kuzatuv — Dars va imtihon nazorat platformasi",
  description:
    "O'qituvchilar uchun guruhli onlayn dars va imtihonlarda o'quvchilarning kamerasi hamda ekranini bitta panelda kuzatish platformasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#F8F9FA] text-[#111827] antialiased">
        {children}
      </body>
    </html>
  );
}
