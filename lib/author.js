// 일반 회원에게는 항상 "익명", 관리자에게만 닉네임을 함께 보여줍니다.
export function authorLabel(rel, isAdmin) {
  if (!isAdmin) return "익명";
  const row = Array.isArray(rel) ? rel[0] : rel;
  return row?.author_name ? `익명 (${row.author_name})` : "익명";
}
