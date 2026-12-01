"use client";
import Gate from "../../components/Gate";
import QuestionList from "../../components/QuestionList";

export default function Received() {
  return <Gate><QuestionList mode="received" /></Gate>;
}
