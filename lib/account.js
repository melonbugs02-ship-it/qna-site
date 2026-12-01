// Supabase 로그인은 이메일 형식이 필요해서, 닉네임을 가짜 이메일 주소로 바꿔서 사용합니다.
// 실제로 메일이 발송되지는 않습니다.
const EMAIL_DOMAIN = "example.com";

export async function nicknameToEmail(nickname) {
  const normalized = nickname.trim().toLowerCase();
  const bytes = new TextEncoder().encode(normalized);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 40);
  return `u${hex}@${EMAIL_DOMAIN}`;
}
