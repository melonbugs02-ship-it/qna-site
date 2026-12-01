"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import { nicknameToEmail, passwordToSecret } from "../../lib/account";
import PasswordInput from "../../components/PasswordInput";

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
      password: await passwordToSecret(nickname, password),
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
    <div className="auth">
      <div className="auth-card">
        <form onSubmit={submit}>
          <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" aria-label="닉네임" autoComplete="username" required maxLength={20} />
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호" aria-label="비밀번호" autoComplete="new-password" required minLength={2} />
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn" disabled={saving}>{saving ? "가입 중..." : "가입하기"}</button>
        </form>
        <p className="auth-note">가입 후 관리자가 승인하면 이용할 수 있어요. 비밀번호는 찾을 수 없으니 꼭 기억해 두세요.</p>
        <p className="auth-foot"><Link href="/login" className="link">로그인</Link></p>
      </div>
    </div>
  );
}
