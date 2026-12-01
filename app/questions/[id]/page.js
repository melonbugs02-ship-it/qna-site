import { notFound } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import AnswerForm from "./AnswerForm";

export const dynamic = "force-dynamic";

export default async function QuestionPage({ params }) {
  const { id } = await params;
  const { data: question } = await supabase.from("questions").select("*").eq("id", id).maybeSingle();
  if (!question) notFound();

  const { data: answers } = await supabase
    .from("answers")
    .select("*")
    .eq("question_id", id)
    .order("created_at", { ascending: true });

  return (
    <>
      <h1>{question.title}</h1>
      <div className="box">{question.content}</div>
      <div className="meta">{new Date(question.created_at).toLocaleDateString("ko-KR")}</div>

      <h2>답변 {answers?.length ?? 0}개</h2>
      {answers?.length === 0 && <p className="empty">아직 답변이 없어요. 첫 답변을 남겨보세요.</p>}
      {answers?.map((a) => (
        <div key={a.id} className="box">{a.content}</div>
      ))}

      <h2>답변 쓰기</h2>
      <AnswerForm questionId={question.id} />
    </>
  );
}
