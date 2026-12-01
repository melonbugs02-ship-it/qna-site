"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { useAuth } from "./AuthProvider";
import { authorLabel } from "../lib/author";

const rel = (v) => (Array.isArray(v) ? v[0] : v);

export default function QuestionList({ mode }) {
  const { profile } = useAuth();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from("questions")
      .select("id, title, created_at, recipient_id, recipient_name, content, answers(count), question_authors(author_id, author_name)")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setRows(data);
  }
  useEffect(() => { load(); }, []);

  const me = profile.id;
  const isReceived = (q) => q.recipient_id === me;
  const isSent = (q) => (profile.is_admin ? rel(q.question_authors)?.author_id === me : !isReceived(q));
  const shown = rows?.filter((q) => mode === "all" || (mode === "sent" ? isSent(q) : isReceived(q)));
  const emptyText = { sent: "아직 보낸 질문이 없어요.", received: "받은 질문이 없어요.", all: "아직 질문이 없어요." }[mode];

  async function remove(id) {
    if (!confirm("이 질문을 삭제할까요? 달린 답변도 함께 삭제돼요.")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) setError("삭제하지 못했어요: " + error.message);
    else load();
  }

  return (
    <>
      {error && <p className="error">{error}</p>}
      {shown && shown.length === 0 && <p className="empty">{emptyText}</p>}
      {shown?.map((q) => {
        const meta = [
          mode === "all" ? authorLabel(q.question_authors, true) : null,
          mode !== "received" && q.recipient_name ? `@${q.recipient_name}` : null,
          `답변 ${q.answers?.[0]?.count ?? 0}개`,
          new Date(q.created_at).toLocaleDateString("ko-KR"),
        ].filter(Boolean).join(" · ");
        const inner = (
          <>
            <strong className="clamp">{q.title || q.content}</strong>
            <div className="meta">{meta}</div>
          </>
        );
        return mode === "all" ? (
          <div key={q.id} className="item row">
            <Link href={`/questions/${q.id}`} style={{ flex: 1, minWidth: 0 }}>{inner}</Link>
            <button className="btn" onClick={() => remove(q.id)}>삭제</button>
          </div>
        ) : (
          <Link key={q.id} href={`/questions/${q.id}`} className="item">{inner}</Link>
        );
      })}
    </>
  );
}
