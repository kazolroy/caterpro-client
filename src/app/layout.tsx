import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CaterPro — Catering for every occasion", template: "%s | CaterPro" },
  description: "Compare catering packages, book for your event and pay after it is served.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="caterpro" data-scroll-behavior="smooth">
      <body className="bg-base-200 antialiased" suppressHydrationWarning>
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
