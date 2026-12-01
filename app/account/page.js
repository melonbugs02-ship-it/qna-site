"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase, tempClient } from "../../lib/supabase";
import { nicknameToEmail, passwordToSecret } from "../../lib/account";
import PasswordInput from "../../components/PasswordInput";
import { useAuth } from "../../components/AuthProvider";

export default function Account() {
  const router = useRouter();
  const { session, profile, loading } = useAuth();
  const [nickname, setNickname] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  if (loading) return <p className="empty">불러오는 중...</p>;
  if (!session)
    return <p className="empty">로그인이 필요해요. <Link href="/login" className="link">로그인</Link></p>;
  if (profile?.is_admin) return <div className="notice">관리자 계정은 삭제할 수 없어요.</div>;

  async function submit(e) {
    e.preventDefault();
    if (!confirm("정말 계정을 삭제할까요? 되돌릴 수 없어요.")) return;
    setSaving(true);
    setError("");

    const email = await nicknameToEmail(nickname);
    const temp = tempClient();
    let { data, error: authError } = await temp.auth.signInWithPassword({ email, password: await passwordToSecret(nickname, password) });
    if (authError) ({ data, error: authError } = await temp.auth.signInWithPassword({ email, password }));
    if (authError || data?.user?.id !== session.user.id) {
      setError("닉네임 또는 비밀번호가 맞지 않아요.");
      setSaving(false);
      return;
    }

    const { error: delError } = await supabase.rpc("delete_my_account");
    if (delError) {
      setError("삭제하지 못했어요: " + delError.message);
      setSaving(false);
      return;
    }
    await supabase.auth.signOut({ scope: "local" });
    router.push("/login");
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <form onSubmit={submit}>
          <input className="input" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="닉네임" aria-label="닉네임" autoComplete="off" required />
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="비밀번호" aria-label="비밀번호" autoComplete="off" required />
          {error && <p className="alert" role="alert">{error}</p>}
          <button className="btn" disabled={saving}>{saving ? "삭제 중..." : "계정 삭제"}</button>
        </form>
        <p className="auth-note">내 계정의 닉네임과 비밀번호를 입력하면 계정이 삭제돼요. 삭제한 계정은 되돌릴 수 없어요.</p>
      </div>
    </div>
  );
}
