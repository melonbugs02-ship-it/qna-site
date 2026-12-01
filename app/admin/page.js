"use client";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import Gate from "../../components/Gate";

const LABEL = { pending: "승인 대기", approved: "승인됨", rejected: "거절됨" };

function Members() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    const { data, error } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
    if (error) { setError(error.message); return; }
    const order = { pending: 0, approved: 1, rejected: 2 };
    setRows([...data].sort((a, b) => order[a.status] - order[b.status]));
  }

  useEffect(() => { load(); }, []);

  async function removeUser(r) {
    if (!confirm(`'${r.nickname}' 계정을 삭제할까요? 되돌릴 수 없어요.`)) return;
    setError("");
    const { error } = await supabase.rpc("admin_delete_user", { target: r.id });
    if (error) setError("삭제하지 못했어요: " + error.message);
    else load();
  }

  async function setStatus(id, status) {
    setError("");
    const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
    if (error) setError("변경하지 못했어요: " + error.message);
    else load();
  }

  return (
    <>
      <h1>회원 관리</h1>
      {error && <p className="error">{error}</p>}
      {rows.map((r) => (
        <div key={r.id} className="item row">
          <div>
            <strong>{r.nickname}</strong>
            <div className="meta">{new Date(r.created_at).toLocaleDateString("ko-KR")} 가입 · <span className="badge">{r.is_admin ? "관리자" : LABEL[r.status]}</span></div>
          </div>
          {!r.is_admin && (
            <div style={{ display: "flex", gap: 8 }}>
              {r.status !== "approved" && <button className="btn" onClick={() => setStatus(r.id, "approved")}>승인</button>}
              {r.status !== "rejected" && <button className="btn btn-sub" onClick={() => setStatus(r.id, "rejected")}>{r.status === "approved" ? "승인 취소" : "거절"}</button>}
              <button className="btn btn-sub" onClick={() => removeUser(r)}>삭제</button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}

export default function Admin() {
  return <Gate admin><Members /></Gate>;
}
