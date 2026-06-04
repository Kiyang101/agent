import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Anime Trivia",
  description:
    "Test your anime knowledge with 100 questions across 10 iconic series.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f0f1a] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
