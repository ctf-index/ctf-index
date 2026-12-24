import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/context/AuthProvider";
import { geist, jetbrainsMono } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "CTF Index",
  description: "Curated Web3 CTF walkthroughs",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${geist.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-body-md text-body-md text-on-surface">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}