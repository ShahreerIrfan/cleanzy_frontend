import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Admin Login | Cleenzy",
  description: "Sign in to the Cleenzy Admin Portal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA">
      <body>{children}</body>
    </html>
  );
}
