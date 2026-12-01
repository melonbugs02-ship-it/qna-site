"use client";
import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import Gate from "../../components/Gate";

function AskForm() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { error } = await supabase.from("questions").insert({ title: title.trim(), content: content.trim() });
    setSaving(false);
    if (error) { setError("저장하지 못했어요: " + error.message); return; }
    setTitle("");
    setContent("");
    setDone(true);
  }

  if (done)
    return (
      <div className="notice">
        <p>질문이 등록됐어요.</p>
        <button className="btn" onClick={() => setDone(false)}>질문 더 하기</button>
        <p><Link href="/" className="link">홈으로</Link></p>
      </div>
    );

  return (
    <>
      <h1>질문하기</h1>
      <form onSubmit={submit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" required maxLength={100} />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="궁금한 내용을 적어주세요" required />
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={saving}>{saving ? "저장 중..." : "질문 올리기"}</button>
      </form>
    </>
  );
}

export default function Ask() {
  return <Gate><AskForm /></Gate>;
}
