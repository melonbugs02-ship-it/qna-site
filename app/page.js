"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Gate from "../components/Gate";
import { useAuth } from "../components/AuthProvider";
import QuestionList from "../components/QuestionList";

function Home() {
  const { profile } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (profile && !profile.is_admin) router.replace("/sent");
  }, [profile, router]);
  return profile?.is_admin ? <QuestionList mode="all" /> : null;
}

export default function Page() {
  return <Gate><Home /></Gate>;
}
