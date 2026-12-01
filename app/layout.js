import "./globals.css";
import AuthProvider from "../components/AuthProvider";
import Header from "../components/Header";

export const metadata = { title: "질문만" };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>
          <Header />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
