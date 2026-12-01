"use client";
import Link from "next/link";
import { useAuth } from "./AuthProvider";

export default function Gate({ children, admin = false }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <p className="notice">불러오는 중...</p>;
  if (!session)
    return (
      <p className="notice">
        로그인이 필요해요. <Link href="/login" className="link">로그인</Link> 또는 <Link href="/signup" className="link">회원가입</Link>
      </p>
    );
  if (!profile) return <p className="notice">회원 정보를 불러오는 중이에요. 잠시 후 새로고침해 주세요.</p>;
  if (profile.status === "pending") return <p className="notice">가입 승인을 기다리고 있어요. 관리자가 승인하면 이용할 수 있어요.</p>;
  if (profile.status === "rejected") return <p className="notice">가입이 승인되지 않았어요.</p>;
  if (admin && !profile.is_admin) return <p className="notice">관리자만 볼 수 있어요.</p>;
  return children;
}
