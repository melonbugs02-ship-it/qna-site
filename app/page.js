"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import Gate from "../components/Gate";
import { useAuth } from "../components/AuthProvider";
import { authorLabel } from "../lib/author";

function List() {
  const { profile } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("questions")
      .select("id, title, created_at, answers(count), question_authors(author_name)")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setData(data);
      });
  }, []);

  return (
    <>
      <h1>최근 질문</h1>
      {error && <p className="error">질문을 불러오지 못했어요: {error}</p>}
      {data && data.length === 0 && <p className="empty">아직 질문이 없어요. 첫 질문을 남겨보세요.</p>}
      {data?.map((q) => (
        <Link key={q.id} href={`/questions/${q.id}`} className="item">
          <strong>{q.title}</strong>
          <div className="meta">
            {authorLabel(q.question_authors, profile?.is_admin)} · 답변 {q.answers?.[0]?.count ?? 0}개 · {new Date(q.created_at).toLocaleDateString("ko-KR")}
          </div>
        </Link>
      ))}
    </>
  );
}

export default function Home() {
  return <Gate><List /></Gate>;
}
