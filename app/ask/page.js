"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Gate from "../../components/Gate";

function AskForm() {
  const [to, setTo] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { error } = await supabase.from("questions").insert({
      title: title.trim(),
      content: content.trim(),
      recipient_name: to.trim().replace(/^@/, ""),
    });
    setSaving(false);
    if (error) { setError(error.message); return; }
    setTo("");
    setTitle("");
    setContent("");
    setDone(true);
  }

  if (done)
    return (
      <div className="notice">
        <p>질문을 보냈어요.</p>
        <button className="btn" onClick={() => setDone(false)}>질문 더 하기</button>
        <p><Link href="/sent" className="link">보낸 질문 보기</Link></p>
      </div>
    );

  return (
    <form onSubmit={submit}>
      <div className="at">
        <span>@</span>
        <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="받는 사람 닉네임" aria-label="받는 사람 닉네임" required />
      </div>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" required maxLength={100} />
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="질문 내용을 적어주세요" required />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={saving}>{saving ? "보내는 중..." : "질문 보내기"}</button>
    </form>
  );
}

export default function Ask() {
  return <Gate><AskForm /></Gate>;
}
