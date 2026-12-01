"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthProvider";

export default function Header() {
  const { session, profile } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const approved = profile?.status === "approved";
  const onQuestions = path === "/" || path.startsWith("/questions") || path.startsWith("/ask");

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header>
      <nav>
        <Link href="/" className="logo">질문과 답변</Link>
        {approved && (
          <div className="menu">
            <Link href="/" className={onQuestions ? "on" : ""}>질문</Link>
            <Link href="/board" className={path.startsWith("/board") ? "on" : ""}>그림판</Link>
          </div>
        )}
        <div className="nav-right">
          {session ? (
            <>
              <span className="who">{profile?.nickname}</span>
              {profile?.is_admin && <Link href="/admin" className="link">관리자</Link>}
              {profile?.is_admin && <Link href="/ask" className="btn">질문하기</Link>}
              <button onClick={logout}>로그아웃</button>
            </>
          ) : (
            <>
              <Link href="/login" className="link">로그인</Link>
              <Link href="/signup" className="btn">회원가입</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
