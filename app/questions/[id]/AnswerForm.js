"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AnswerForm({ questionId }) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { error } = await supabase
      .from("answers")
      .insert({ question_id: questionId, content: content.trim() });
    setSaving(false);
    if (error) {
      setError("저장하지 못했어요: " + error.message);
      return;
    }
    setContent("");
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="답변을 입력하세요" required />
      {error && <p className="error">{error}</p>}
      <button className="btn" disabled={saving}>{saving ? "저장 중..." : "답변 올리기"}</button>
    </form>
  );
}
