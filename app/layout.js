import "./globals.css";
import AuthProvider from "../components/AuthProvider";
import Header from "../components/Header";

export const metadata = { title: "질문과 답변", description: "궁금한 것을 묻고 답하는 공간" };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap" />
      </head>
      <body>
        <AuthProvider>
          <Header />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
