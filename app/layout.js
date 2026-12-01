import Link from "next/link";
import "./globals.css";

export const metadata = { title: "질문과 답변", description: "궁금한 것을 묻고 답하는 공간" };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <header>
          <nav>
            <Link href="/" className="logo">질문과 답변</Link>
            <Link href="/ask" className="btn">질문하기</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
