"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { nicknameToEmail } from "../../lib/account";

export default function Signup() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { data, error } = await supabase.auth.signUp({
      email: await nicknameToEmail(nickname),
      password,
      options: { data: { nickname: nickname.trim() } },
    });
    setSaving(false);
    if (error) {
      setError(/already|registered/i.test(error.message) ? "이미 사용 중인 닉네임이에요." : "가입하지 못했어요: " + error.message);
      return;
    }
    if (data.session) router.push("/");
    else setError("가입은 됐지만 로그인되지 않았어요. 관리자에게 문의해 주세요.");
  }

  return (
    <>
      <h1>회원가입</h1>
      <form onSubmit={submit}>
        <input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" required maxLength={20} />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호 (6자 이상)" required minLength={6} />
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={saving}>{saving ? "가입 중..." : "가입 신청"}</button>
      </form>
      <p className="meta">가입 후 관리자의 승인이 있어야 글을 볼 수 있어요. 비밀번호를 잊어버리면 찾을 수 없으니 꼭 기억해 두세요. 이미 계정이 있나요? <Link href="/login" className="link">로그인</Link></p>
    </>
  );
}
