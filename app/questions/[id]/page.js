"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import Gate from "../../../components/Gate";
import { useAuth } from "../../../components/AuthProvider";
import { authorLabel } from "../../../lib/author";

function Detail() {
  const { profile } = useAuth();
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [notFound, setNotFound] = useState(false);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data: q } = await supabase.from("questions").select("*, question_authors(author_name)").eq("id", id).maybeSingle();
    if (!q) { setNotFound(true); return; }
    setQuestion(q);
    const { data: a } = await supabase.from("answers").select("*, answer_authors(author_name)").eq("question_id", id).order("created_at", { ascending: true });
    setAnswers(a || []);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const { error } = await supabase.from("answers").insert({ question_id: Number(id), content: content.trim() });
    setSaving(false);
    if (error) { setError("저장하지 못했어요: " + error.message); return; }
    setContent("");
    load();
  }

  if (notFound) return <p className="empty">질문을 찾을 수 없어요.</p>;
  if (!question) return <p className="empty">불러오는 중...</p>;

  return (
    <>
      <h1>{question.title}</h1>
      <div className="box">{question.content}</div>
      <div className="meta">{authorLabel(question.question_authors, profile?.is_admin)} · {new Date(question.created_at).toLocaleDateString("ko-KR")}</div>

      <h2>답변 {answers.length}개</h2>
      {answers.length === 0 && <p className="empty">아직 답변이 없어요. 첫 답변을 남겨보세요.</p>}
      {answers.map((a) => (
        <div key={a.id}>
          <div className="box">{a.content}</div>
          <div className="meta" style={{ marginBottom: 12 }}>{authorLabel(a.answer_authors, profile?.is_admin)} · {new Date(a.created_at).toLocaleDateString("ko-KR")}</div>
        </div>
      ))}

      <h2>답변 쓰기</h2>
      <form onSubmit={submit}>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="답변을 입력하세요" required />
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={saving}>{saving ? "저장 중..." : "답변 올리기"}</button>
      </form>
    </>
  );
}

export default function QuestionPage() {
  return <Gate><Detail /></Gate>;
}
