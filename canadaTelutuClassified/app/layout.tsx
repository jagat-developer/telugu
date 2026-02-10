import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import AppWrapper from "@/components/AppWrapper";

export const metadata: Metadata = {
  title: "Canada Telugu Classified | Buy, Sell, Services & Real Estate",
  description: "The ultimate classifieds platform for the Telugu community in Canada. Buy, Sell, find Services and Real Estate listings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;500;600;700;800&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AppProvider>
          <AppWrapper>
            {children}
          </AppWrapper>
        </AppProvider>
      </body>
    </html>
  );
}
