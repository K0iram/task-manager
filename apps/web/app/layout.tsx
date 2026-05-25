import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Function Todos",
  description: "Todo app powered by Next.js, ASP.NET Core, and SQLite"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
