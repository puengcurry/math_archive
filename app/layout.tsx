import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "기출문제 아카이브",
  description: "전국연합학력평가 기출문제 모음",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
