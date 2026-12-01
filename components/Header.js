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
  const admin = approved && profile.is_admin;
  const on = (...paths) => (paths.includes(path) ? "on" : "");

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header>
      <nav>
        <div className="menu">
          {admin && <Link href="/" className={on("/")}>전체 질문</Link>}
          {approved && <Link href="/sent" className={on("/sent", "/ask")}>보낸 질문</Link>}
          {approved && <Link href="/received" className={on("/received")}>받은 질문</Link>}
          {admin && <Link href="/admin" className={on("/admin")}>회원 관리</Link>}
        </div>
        <div className="nav-right">
          {session ? (
            <>
              <span className="who">{profile?.nickname}</span>
              <Link href="/account" className="link">내 계정</Link>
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
