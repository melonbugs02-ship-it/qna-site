"use client";
import Link from "next/link";
import Gate from "../../components/Gate";
import QuestionList from "../../components/QuestionList";

export default function Sent() {
  return (
    <Gate>
      <p style={{ margin: "0 0 20px" }}><Link href="/ask" className="btn">질문하기</Link></p>
      <QuestionList mode="sent" />
    </Gate>
  );
}
