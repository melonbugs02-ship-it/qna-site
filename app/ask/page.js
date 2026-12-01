"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import Gate from "../../components/Gate";

function AskForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { data, error } = await supabase
      .from("questions")
      .insert({ title: title.trim(), content: content.trim() })
      .select("id")
      .single();
    if (error) {
      setError("저장하지 못했어요: " + error.message);
      setSaving(false);
      return;
    }
    router.push(`/questions/${data.id}`);
  }

  return (
    <>
      <h1>질문하기</h1>
      <form onSubmit={submit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="제목" required maxLength={100} />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="궁금한 내용을 자세히 적어주세요" required />
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={saving}>{saving ? "저장 중..." : "질문 올리기"}</button>
      </form>
    </>
  );
}

export default function Ask() {
  return <Gate><AskForm /></Gate>;
}
