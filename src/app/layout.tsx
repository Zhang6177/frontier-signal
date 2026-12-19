import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frontier Signal — 每日 Agent 研究雷达",
  description:
    "每天 5 分钟，从最新 arXiv 论文中看懂 Agent 与 AI 前沿技术信号。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
