import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "经济资讯速读",
  description: "收集经济和理财资讯，并按单篇文章生成摘要、关键事实和原文摘录。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
