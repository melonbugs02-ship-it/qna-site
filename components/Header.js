"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthProvider";

export default function Header() {
  const { session, profile } = useAuth();
  const router = useRouter();

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header>
      <nav>
        <div className="nav-right">
          {session ? (
            <>
              {profile?.status === "approved" && <Link href="/" className="link">홈</Link>}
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
