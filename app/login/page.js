"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { nicknameToEmail, passwordToSecret } from "../../lib/account";
import PasswordInput from "../../components/PasswordInput";

export default function Login() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const email = await nicknameToEmail(nickname);
    let { error } = await supabase.auth.signInWithPassword({ email, password: await passwordToSecret(nickname, password) });
    if (error) ({ error } = await supabase.auth.signInWithPassword({ email, password }));
    setSaving(false);
    if (error) { setError("닉네임 또는 비밀번호가 맞지 않아요."); return; }
    router.push("/");
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <form onSubmit={submit}>
          <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" aria-label="닉네임" autoComplete="username" required />
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호" aria-label="비밀번호" autoComplete="current-password" required />
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn" disabled={saving}>{saving ? "로그인 중..." : "로그인하기"}</button>
        </form>
        <p className="auth-foot"><Link href="/signup" className="link">회원가입</Link></p>
      </div>
    </div>
  );
}
