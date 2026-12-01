"use client";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import Gate from "../../components/Gate";
import { useAuth } from "../../components/AuthProvider";

const W = 1000, H = 700;
const COLORS = ["#000000", "#e03131", "#1971c2", "#2f9e44", "#f08c00"];
const SIZES = [{ label: "얇게", v: 3 }, { label: "보통", v: 6 }, { label: "굵게", v: 12 }];
const ZERO = "00000000-0000-0000-0000-000000000000";

function line(ctx, color, width, a, b) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
}

function Board() {
  const { profile } = useAuth();
  const canvasRef = useRef(null);
  const chanRef = useRef(null);
  const liveOk = useRef(false);
  const current = useRef(null);
  const timer = useRef(null);
  const remote = useRef({});
  const tool = useRef({ color: "#000000", width: 6 });
  const [color, setColor] = useState("#000000");
  const [size, setSize] = useState(6);
  const [eraser, setEraser] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    tool.current = { color: eraser ? "#ffffff" : color, width: eraser ? size * 3 : size };
  }, [color, size, eraser]);

  const ctx = () => { const c = canvasRef.current.getContext("2d"); c.setTransform(2, 0, 0, 2, 0, 0); return c; };
  const blank = () => { const c = ctx(); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); };

  useEffect(() => {
    blank();
    supabase.from("strokes").select("id, color, width, points").order("created_at", { ascending: true }).limit(5000)
      .then(({ data, error }) => {
        if (error) { setError("그림을 불러오지 못했어요: " + error.message); return; }
        const c = ctx();
        data.forEach((s) => {
          const p = s.points;
          if (!p.length) return;
          line(c, s.color, s.width, p[0], p[0]);
          for (let i = 1; i < p.length; i++) line(c, s.color, s.width, p[i - 1], p[i]);
        });
      });
    const ch = supabase.channel("board", { config: { broadcast: { self: false } } })
      .on("broadcast", { event: "seg" }, ({ payload }) => {
        const c = ctx();
        let prev = remote.current[payload.id] || payload.pts[0];
        payload.pts.forEach((p) => { line(c, payload.color, payload.width, prev, p); prev = p; });
        remote.current[payload.id] = prev;
      })
      .on("broadcast", { event: "end" }, ({ payload }) => { delete remote.current[payload.id]; })
      .on("broadcast", { event: "clear" }, () => { remote.current = {}; blank(); })
      .subscribe((status) => { liveOk.current = status === "SUBSCRIBED"; });
    chanRef.current = ch;
    return () => { supabase.removeChannel(ch); };
  }, []);

  function send(event, payload) {
    if (liveOk.current) chanRef.current.send({ type: "broadcast", event, payload });
  }
  function sendPending() {
    const s = current.current;
    if (!s) return;
    const pts = s.points.slice(s.sent);
    if (!pts.length) return;
    s.sent = s.points.length;
    send("seg", { id: s.id, color: s.color, width: s.width, pts });
  }
  function queue() {
    if (timer.current) return;
    timer.current = setTimeout(() => { timer.current = null; sendPending(); }, 100);
  }
  function pos(e) {
    const r = canvasRef.current.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  }

  function down(e) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = pos(e);
    current.current = { id: crypto.randomUUID(), ...tool.current, points: [p], sent: 0 };
    line(ctx(), tool.current.color, tool.current.width, p, p);
    queue();
  }
  function move(e) {
    const s = current.current;
    if (!s) return;
    const p = pos(e);
    const last = s.points[s.points.length - 1];
    if (p[0] === last[0] && p[1] === last[1]) return;
    line(ctx(), s.color, s.width, last, p);
    s.points.push(p);
    queue();
  }
  async function up() {
    const s = current.current;
    if (!s) return;
    current.current = null;
    clearTimeout(timer.current);
    timer.current = null;
    const pts = s.points.slice(s.sent);
    if (pts.length) send("seg", { id: s.id, color: s.color, width: s.width, pts });
    send("end", { id: s.id });
    const { error } = await supabase.from("strokes").insert({ id: s.id, color: s.color, width: s.width, points: s.points });
    if (error) setError("저장하지 못했어요: " + error.message);
  }

  async function clearAll() {
    if (!confirm("그림판을 모두 지울까요? 되돌릴 수 없어요.")) return;
    const { error } = await supabase.from("strokes").delete().neq("id", ZERO);
    if (error) { setError("지우지 못했어요: " + error.message); return; }
    remote.current = {};
    blank();
    send("clear", {});
  }

  return (
    <>
      <h1>그림판</h1>
      <div className="tools">
        {COLORS.map((c) => (
          <button key={c} aria-label={`색상 ${c}`} className={"swatch" + (!eraser && color === c ? " on" : "")} style={{ background: c }} onClick={() => { setColor(c); setEraser(false); }} />
        ))}
        {SIZES.map((s) => (
          <button key={s.v} className={"btn" + (size === s.v ? " sel" : "")} onClick={() => setSize(s.v)}>{s.label}</button>
        ))}
        <button className={"btn" + (eraser ? " sel" : "")} onClick={() => setEraser(!eraser)}>지우개</button>
        {profile?.is_admin && <button className="btn" onClick={clearAll}>모두 지우기</button>}
      </div>
      {error && <p className="error">{error}</p>}
      <canvas ref={canvasRef} width={W * 2} height={H * 2} className="canvas" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
    </>
  );
}

export default function BoardPage() {
  return <Gate><Board /></Gate>;
}
