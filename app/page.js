import Link from "next/link";
import { supabase } from "../lib/supabase";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { data, error } = await supabase
    .from("questions")
    .select("id, title, created_at, answers(count)")
    .order("created_at", { ascending: false });

  return (
    <>
      <h1>최근 질문</h1>
      {error && <p className="error">질문을 불러오지 못했어요: {error.message}</p>}
      {data && data.length === 0 && <p className="empty">아직 질문이 없어요. 첫 질문을 남겨보세요.</p>}
      {data?.map((q) => (
        <Link key={q.id} href={`/questions/${q.id}`} className="item">
          <strong>{q.title}</strong>
          <div className="meta">
            답변 {q.answers?.[0]?.count ?? 0}개 · {new Date(q.created_at).toLocaleDateString("ko-KR")}
          </div>
        </Link>
      ))}
    </>
  );
}
