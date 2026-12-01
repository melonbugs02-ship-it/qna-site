"use client";
import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import Gate from "../../../components/Gate";
import { useAuth } from "../../../components/AuthProvider";
import { authorLabel } from "../../../lib/author";

function Detail() {
  const { id } = useParams();
  const router = useRouter();
  const { profile } = useAuth();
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

  async function removeQuestion() {
    if (!confirm("이 질문을 삭제할까요? 달린 답변도 함께 삭제돼요.")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) { setError("삭제하지 못했어요: " + error.message); return; }
    router.push("/");
  }
  async function removeAnswer(answerId) {
    if (!confirm("이 답변을 삭제할까요?")) return;
    const { error } = await supabase.from("answers").delete().eq("id", answerId);
    if (error) setError("삭제하지 못했어요: " + error.message);
    else load();
  }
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

  const admin = profile.is_admin;
  const received = question.recipient_id === profile.id;
  const canAnswer = admin || received;
  const to = question.recipient_name ? `@${question.recipient_name}` : "";
  const who = admin
    ? [authorLabel(question.question_authors, true), to].filter(Boolean).join(" → ")
    : received ? "익명" : `받는 사람 ${to}`;

  return (
    <>
      {question.title && <h1>{question.title}</h1>}
      <div className="box">{question.content}</div>
      <div className="row">
        <div className="meta">{who} · {new Date(question.created_at).toLocaleDateString("ko-KR")}</div>
        {admin && <button className="btn" onClick={removeQuestion}>질문 삭제</button>}
      </div>
      {error && <p className="error">{error}</p>}

      <h2>답변 {answers.length}개</h2>
      {answers.length === 0 && <p className="empty">아직 답변이 없어요.</p>}
      {answers.map((a) => (
        <div key={a.id} className="box row">
          <span style={{ whiteSpace: "pre-wrap", flex: 1, minWidth: 0 }}>
            {admin && <span className="badge">{authorLabel(a.answer_authors, true)}{"\n"}</span>}
            {a.content}
          </span>
          {admin && <button className="btn" onClick={() => removeAnswer(a.id)}>삭제</button>}
        </div>
      ))}

      {canAnswer && (
        <>
          <h2>답변 쓰기</h2>
          <form onSubmit={submit}>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="답변을 입력하세요" required />
            <button className="btn" disabled={saving}>{saving ? "저장 중..." : "답변 올리기"}</button>
          </form>
        </>
      )}
    </>
  );
}

export default function QuestionPage() {
  return <Gate><Detail /></Gate>;
}
