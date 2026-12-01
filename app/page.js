"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import Gate from "../components/Gate";
import { useAuth } from "../components/AuthProvider";
import { authorLabel } from "../lib/author";

function AdminList() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from("questions")
      .select("id, title, created_at, answers(count), question_authors(author_name)")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setData(data);
  }

  useEffect(() => { load(); }, []);

  async function remove(id) {
    if (!confirm("이 질문을 삭제할까요? 달린 답변도 함께 삭제돼요.")) return;
    const { error } = await supabase.from("questions").delete().eq("id", id);
    if (error) setError("삭제하지 못했어요: " + error.message);
    else load();
  }

  return (
    <>
      <h1>받은 질문</h1>
      {error && <p className="error">{error}</p>}
      {data && data.length === 0 && <p className="empty">아직 받은 질문이 없어요.</p>}
      {data?.map((q) => (
        <div key={q.id} className="item row">
          <Link href={`/questions/${q.id}`} style={{ flex: 1, minWidth: 0 }}>
            <strong>{q.title}</strong>
            <div className="meta">
              {authorLabel(q.question_authors, true)} · 답변 {q.answers?.[0]?.count ?? 0}개 · {new Date(q.created_at).toLocaleDateString("ko-KR")}
            </div>
          </Link>
          <button className="btn" onClick={() => remove(q.id)}>삭제</button>
        </div>
      ))}
    </>
  );
}

function MemberHome() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("questions")
      .select("id, title, created_at, answers(id, content, created_at)")
      .order("created_at", { ascending: false })
      .order("created_at", { referencedTable: "answers", ascending: true })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setRows(data);
      });
  }, []);

  const hasRows = rows && rows.length > 0;

  return (
    <>
      <div className="auth" style={hasRows ? { minHeight: 0, marginBottom: 32 } : undefined}>
        <div className="auth-card">
          <Link href="/ask" className="btn">질문하기</Link>
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {hasRows && <h2>내 질문</h2>}
      {rows?.map((q) => (
        <div key={q.id} className="box">
          <strong>{q.title}</strong>
          <div className="meta">{new Date(q.created_at).toLocaleDateString("ko-KR")}</div>
          {q.answers?.length === 0 && <p className="meta">답변을 기다리고 있어요.</p>}
          {q.answers?.map((a) => (
            <p key={a.id} className="reply">답변: {a.content}</p>
          ))}
        </div>
      ))}
    </>
  );
}

function Home() {
  const { profile } = useAuth();
  return profile?.is_admin ? <AdminList /> : <MemberHome />;
}

export default function Page() {
  return <Gate><Home /></Gate>;
}
