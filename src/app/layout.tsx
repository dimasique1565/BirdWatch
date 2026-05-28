import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BirdWatch — Наблюдения в парке",
  description: "Каталог птиц и животных парка, наблюдения на карте, фото, аудио и видео",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
