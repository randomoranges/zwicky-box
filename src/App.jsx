import { useState, useEffect, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const MODEL = "claude-sonnet-4-6";
const API_URL = "https://api.anthropic.com/v1/messages";
const STORAGE_KEY = "zwicky_anthropic_key";

// Distinct, vibrant-but-soft palette — each clearly different hue
const CAT_COLORS = [
  { bg: "#D4EDDA", border: "#7DC898", pill: "#A8DCBA", text: "#1A5C30" }, // green
  { bg: "#D6E8F8", border: "#6DB0E4", pill: "#9DCBF0", text: "#0E4272" }, // blue
  { bg: "#FEF0D6", border: "#F0B84A", pill: "#F8D080", text: "#6A4200" }, // amber
  { bg: "#EAE0F8", border: "#B490E8", pill: "#D0B4F4", text: "#4A1880" }, // purple
  { bg: "#FCEAE8", border: "#F08878", pill: "#F4B0A8", text: "#7A1C10" }, // rose
  { bg: "#D8F0EC", border: "#5EBFAD", pill: "#90D8CC", text: "#0A4840" }, // teal
];

const AI_PURPLE = "#7C6AF7";
const AMBER = "#F5A623";
const BG = "#F7F6F3";
const SURFACE = "#FFFFFF";
const BORDER = "#E5E3DE";
const TEXT = "#1A1A1A";
const MUTED = "#9A9690";

let _uid = 0;
const uid = () => `u${++_uid}`;

const THINKING = {
  suggestCats:   ["Reading your problem…", "Identifying key dimensions…", "Selecting best categories…"],
  suggestValues: ["Analyzing the category…", "Generating diverse options…", "Filtering for relevance…"],
  generate:      ["Reading the full matrix…", "Evaluating combinations…", "Selecting most interesting ones…", "Verifying coherence…"],
  summarize:     ["Understanding the combination…", "Crafting the summary…"],
};

// 6 slides: hook → zwicky+inspiration → method overview → full example → AI → credits+CTA
const N_SLIDES = 6;

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const IconSettings = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const IconPaperclip = ({ active }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: active ? AI_PURPLE : MUTED }}>
    <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
  </svg>
);
const IconEye = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const IconEyeOff = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
const IconLinkedIn = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
  </svg>
);
const IconX = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
);

// ─── Global Styles ────────────────────────────────────────────────────────────
function useStyles() {
  useEffect(() => {
    if (document.getElementById("zw-fonts")) return;
    const l = document.createElement("link");
    l.id = "zw-fonts"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Outfit:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
    const s = document.createElement("style");
    s.id = "zw-style";
    s.textContent = `
*{box-sizing:border-box}body{margin:0;background:${BG};font-family:'Outfit',sans-serif}
.serif{font-family:'DM Serif Display',serif}
@keyframes gridPulse{0%,100%{opacity:.06}50%{opacity:.11}}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes drawL{from{stroke-dashoffset:600}to{stroke-dashoffset:0}}
@keyframes dropIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
@keyframes panUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
@keyframes ghostPulse{0%,100%{opacity:.6}50%{opacity:.9}}
@keyframes dot1{0%,80%,100%{transform:scale(0);opacity:.3}40%{transform:scale(1);opacity:1}}
@keyframes modalPop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes popIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:scale(1)}}
@keyframes slideL{from{opacity:0;transform:translateX(20px)}to{opacity:1;transform:translateX(0)}}
.vc{transition:all .18s ease}.vc:hover{transform:translateY(-1px);box-shadow:0 3px 10px rgba(0,0,0,.09)}
.ab{transition:all .15s ease;cursor:pointer}.ab:hover{transform:scale(1.04)}.ab:active{transform:scale(.97)}
.gc{animation:ghostPulse 2s ease-in-out infinite}
.se{animation:fadeUp .4s ease forwards}
.col{animation:dropIn .35s ease both}
.cc{animation:fadeUp .3s ease both}
.pu{animation:panUp .35s ease}
.mi{animation:modalPop .22s ease}
.oi{animation:fadeIn .18s ease}
::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#D5D3CE;border-radius:10px}
.fd{border:2px dashed ${BORDER};border-radius:10px;transition:border-color .2s,background .2s}
.fd.dov{border-color:${AI_PURPLE};background:rgba(124,106,247,.05)}
input,textarea,button{font-family:'Outfit',sans-serif}
a{color:inherit;text-decoration:none}
    `;
    document.head.appendChild(s);
  }, []);
}

// ─── PDF.js ───────────────────────────────────────────────────────────────────
function usePdf() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (window.pdfjsLib) { setOk(true); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      setOk(true);
    };
    document.head.appendChild(s);
  }, []);
  return ok;
}

async function pdfToText(file) {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = async (e) => {
      try {
        const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(e.target.result) }).promise;
        let t = "";
        for (let i = 1; i <= Math.min(pdf.numPages, 20); i++) {
          const pg = await pdf.getPage(i);
          const ct = await pg.getTextContent();
          t += ct.items.map((x) => x.str).join(" ") + "\n";
        }
        res(t.trim().slice(0, 8000));
      } catch { res("[PDF could not be parsed]"); }
    };
    r.readAsArrayBuffer(file);
  });
}

async function imgToBase64(file) {
  return new Promise((res) => {
    const r = new FileReader();
    r.onload = (e) => res(e.target.result.split(",")[1]);
    r.readAsDataURL(file);
  });
}

// ─── Spark ────────────────────────────────────────────────────────────────────
const Spark = ({ size = 14, spin = false, color = AI_PURPLE }) => (
  <span style={{ display: "inline-flex", fontSize: size, color, animation: spin ? "spin 1s linear infinite" : "none", lineHeight: 1 }}>✦</span>
);

// ─── Thinking Panel ───────────────────────────────────────────────────────────
function ThinkPanel({ steps, cur }) {
  if (!steps) return null;
  return (
    <div className="oi" style={{ position: "fixed", bottom: 84, right: 20, zIndex: 300, background: "#111", borderRadius: 14, padding: "14px 18px", minWidth: 240, boxShadow: "0 8px 32px rgba(0,0,0,.3)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: AI_PURPLE, animation: `dot1 1.4s ${i * .2}s ease-in-out infinite` }} />
        ))}
        <span style={{ fontSize: 11, color: "#888", fontWeight: 500, marginLeft: 2 }}>Claude is thinking</span>
      </div>
      {steps.map((s, i) => (
        <div key={s} style={{ display: "flex", alignItems: "center", gap: 7, padding: "3px 0", fontSize: 12, color: i < cur ? "#555" : i === cur ? "#fff" : "#333" }}>
          <span style={{ fontSize: 10, color: i < cur ? "#555" : i === cur ? AI_PURPLE : "#333" }}>
            {i < cur ? "✓" : i === cur ? "▶" : "○"}
          </span>
          {s}
        </div>
      ))}
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
const Toast = ({ msg }) => !msg ? null : (
  <div className="oi" style={{ position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", background: TEXT, color: "#fff", padding: "9px 20px", borderRadius: 10, fontSize: 13, fontWeight: 500, zIndex: 9999, whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(0,0,0,.2)" }}>
    {msg}
  </div>
);

// ─── Settings Modal ───────────────────────────────────────────────────────────
function SettingsModal({ apiKey, onChange, onClose }) {
  const [v, setV] = useState(apiKey);
  const [show, setShow] = useState(false);
  const [testState, setTestState] = useState(null);

  const save = () => { onChange(v.trim()); localStorage.setItem(STORAGE_KEY, v.trim()); onClose(); };
  const clear = () => { onChange(""); localStorage.removeItem(STORAGE_KEY); setV(""); setTestState(null); };

  const testConn = async () => {
    const key = v.trim();
    if (!key) { setTestState("Paste your API key first"); return; }
    setTestState("testing");
    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: MODEL, max_tokens: 10, messages: [{ role: "user", content: "Reply with the single word: OK" }] }),
      });
      if (r.ok) { setTestState("ok"); }
      else { const e = await r.json().catch(() => ({})); setTestState(e?.error?.message || `Error ${r.status}`); }
    } catch (err) { setTestState(`Network error: ${err.message}`); }
  };

  const bc = testState === "ok" ? "#5CBF78" : (testState && testState !== "testing") ? "#E85555" : BORDER;

  return (
    <div className="oi" onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(10,10,10,.55)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
      <div className="mi" style={{ background: SURFACE, borderRadius: 18, width: "100%", maxWidth: 480, padding: "36px 40px", position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,.25)" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 14, right: 16, background: "none", border: "none", fontSize: 20, cursor: "pointer", color: MUTED, lineHeight: 1 }}>×</button>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 4 }}>
          <Spark size={16} /><span className="serif" style={{ fontSize: 22 }}>Settings</span>
        </div>
        <p style={{ fontSize: 13, color: MUTED, margin: "0 0 24px", lineHeight: 1.5 }}>
          API key is saved to localStorage and reloaded automatically every session.
        </p>
        <label style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: ".5px", display: "block", marginBottom: 8 }}>ANTHROPIC API KEY</label>
        <div style={{ position: "relative", marginBottom: 8 }}>
          <input type={show ? "text" : "password"} value={v} onChange={(e) => { setV(e.target.value); setTestState(null); }} placeholder="sk-ant-…"
            onKeyDown={(e) => e.key === "Enter" && save()}
            style={{ width: "100%", padding: "13px 44px 13px 14px", borderRadius: 10, border: `1.5px solid ${bc}`, fontSize: 14, color: TEXT, outline: "none", background: BG, transition: "border-color .2s" }} />
          <button onClick={() => setShow((s) => !s)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: MUTED, display: "flex", alignItems: "center" }}>
            {show ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>
        {testState && testState !== "testing" && (
          <div style={{ fontSize: 12, marginBottom: 12, padding: "8px 12px", borderRadius: 8, background: testState === "ok" ? "#F0FAF2" : "#FFF0F0", border: `1px solid ${testState === "ok" ? "#A8D8B0" : "#F0A0A0"}`, color: testState === "ok" ? "#2A6A35" : "#8A2020", lineHeight: 1.4 }}>
            {testState === "ok" ? "✓ Connection successful — key and model are working" : `✗ ${testState}`}
          </div>
        )}
        <p style={{ fontSize: 11, color: MUTED, margin: "0 0 20px", lineHeight: 1.5 }}>
          Never leaves your browser. Get your key at <span style={{ color: AI_PURPLE }}>console.anthropic.com</span>
        </p>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={save} className="ab" style={{ flex: 1, padding: 12, borderRadius: 10, background: TEXT, color: "#fff", border: "none", fontSize: 14, fontWeight: 500 }}>Save Key</button>
          <button onClick={testConn} disabled={testState === "testing"} className="ab"
            style={{ padding: "12px 16px", borderRadius: 10, background: "none", border: `1.5px solid ${AI_PURPLE}`, fontSize: 13, color: AI_PURPLE, display: "flex", alignItems: "center", gap: 5 }}>
            {testState === "testing" ? <><Spark spin size={11} /> Testing…</> : <><Spark size={11} /> Test</>}
          </button>
          {v && <button onClick={clear} className="ab" style={{ padding: "12px 14px", borderRadius: 10, background: "none", border: `1.5px solid ${BORDER}`, fontSize: 13, color: MUTED }}>Clear</button>}
        </div>
        <div style={{ marginTop: 20, paddingTop: 20, borderTop: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: ".5px", marginBottom: 8 }}>MODEL</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: BG, borderRadius: 8, padding: "10px 12px" }}>
            <Spark size={11} /><span style={{ fontSize: 13, color: TEXT, fontWeight: 500 }}>{MODEL}</span>
            <span style={{ marginLeft: "auto", fontSize: 10, color: MUTED }}>Anthropic</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: MUTED, lineHeight: 1.5 }}>
            Supports text context, PDF extraction, and image attachments (up to 5 images).
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── File Panel ───────────────────────────────────────────────────────────────
function FilePanel({ pdfs, setPdfs, imgs, setImgs, pdfTexts, setPdfTexts, pdfOk }) {
  const [dp, setDp] = useState(false);
  const [di, setDi] = useState(false);
  const pr = useRef(); const ir = useRef();

  const addPdfs = async (files) => {
    const valid = Array.from(files).filter((f) => f.type === "application/pdf").slice(0, 2 - pdfs.length);
    if (!valid.length) return;
    setPdfs((p) => [...p, ...valid].slice(0, 2));
    for (const f of valid) {
      const t = pdfOk ? await pdfToText(f) : "PDF.js loading…";
      setPdfTexts((p) => ({ ...p, [f.name]: t }));
    }
  };
  const addImgs = (files) => setImgs((p) => [...p, ...Array.from(files).filter((f) => f.type.startsWith("image/"))].slice(0, 5));

  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: ".4px", marginBottom: 10 }}>ATTACH CONTEXT</div>
      <div className={`fd${dp ? " dov" : ""}`} style={{ padding: "12px 14px", marginBottom: 8, cursor: pdfs.length < 2 ? "pointer" : "default" }}
        onClick={() => pdfs.length < 2 && pr.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDp(true); }} onDragLeave={() => setDp(false)}
        onDrop={(e) => { e.preventDefault(); setDp(false); addPdfs(e.dataTransfer.files); }}>
        <input ref={pr} type="file" accept=".pdf" multiple style={{ display: "none" }} onChange={(e) => addPdfs(e.target.files)} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          <div><div style={{ fontSize: 12, fontWeight: 500, color: TEXT }}>PDFs {pdfs.length}/2</div><div style={{ fontSize: 11, color: MUTED }}>Text extracted as context</div></div>
        </div>
        {pdfs.length > 0 && <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
          {pdfs.map((f, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, background: BG, borderRadius: 6, padding: "4px 8px" }}>
              <span style={{ fontSize: 9, color: MUTED, fontWeight: 600 }}>PDF</span>
              <span style={{ fontSize: 11, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: TEXT }}>{f.name}</span>
              {pdfTexts[f.name] && <span style={{ fontSize: 9, color: "#5CBF78" }}>✓</span>}
              <button onClick={(e) => { e.stopPropagation(); setPdfs((p) => p.filter((_, j) => j !== i)); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, fontSize: 13, padding: 0, lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>}
      </div>
      <div className={`fd${di ? " dov" : ""}`} style={{ padding: "12px 14px", cursor: imgs.length < 5 ? "pointer" : "default" }}
        onClick={() => imgs.length < 5 && ir.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDi(true); }} onDragLeave={() => setDi(false)}
        onDrop={(e) => { e.preventDefault(); setDi(false); addImgs(e.dataTransfer.files); }}>
        <input ref={ir} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={(e) => addImgs(e.target.files)} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={MUTED} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          <div><div style={{ fontSize: 12, fontWeight: 500, color: TEXT }}>Images {imgs.length}/5</div><div style={{ fontSize: 11, color: MUTED }}>Visual context for Claude</div></div>
        </div>
        {imgs.length > 0 && <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: 5 }}>
          {imgs.map((f, i) => {
            const url = URL.createObjectURL(f);
            return (
              <div key={i} style={{ position: "relative", width: 42, height: 42 }}>
                <img src={url} alt="" style={{ width: 42, height: 42, objectFit: "cover", borderRadius: 6, border: `1px solid ${BORDER}` }} />
                <button onClick={(e) => { e.stopPropagation(); setImgs((p) => p.filter((_, j) => j !== i)); }}
                  style={{ position: "absolute", top: -4, right: -4, width: 15, height: 15, borderRadius: "50%", background: TEXT, border: "none", cursor: "pointer", color: "#fff", fontSize: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
              </div>
            );
          })}
        </div>}
      </div>
      {(pdfs.length > 0 || imgs.length > 0) && (
        <div style={{ marginTop: 10, padding: "8px 10px", background: `${AI_PURPLE}12`, border: `1px solid ${AI_PURPLE}30`, borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: AI_PURPLE, fontWeight: 500, display: "flex", alignItems: "center", gap: 5 }}>
            <Spark size={10} /> Context attached
          </div>
          <div style={{ fontSize: 10, color: MUTED, marginTop: 3 }}>Sent with every AI request</div>
        </div>
      )}
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
function Landing({ onLearn, onStart }) {
  return (
    <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: BG, position: "relative", overflow: "hidden" }}>
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", animation: "gridPulse 6s ease-in-out infinite", pointerEvents: "none" }}>
        {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={`${(i+1)*8.33}%`} y1="0" x2={`${(i+1)*8.33}%`} y2="100%" stroke={TEXT} strokeWidth=".5" />)}
        {Array.from({ length: 8 }).map((_, i) => <line key={`h${i}`} x1="0" y1={`${(i+1)*12.5}%`} x2="100%" y2={`${(i+1)*12.5}%`} stroke={TEXT} strokeWidth=".5" />)}
      </svg>
      <div style={{ textAlign: "center", zIndex: 1, maxWidth: 520, padding: "0 32px", animation: "fadeUp .8s ease" }}>
        <div className="serif" style={{ fontSize: 44, color: TEXT, marginBottom: 32, display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <Spark size={24} /> zwicky
        </div>
        <h1 className="serif" style={{ fontSize: 32, lineHeight: 1.25, color: TEXT, margin: "0 0 16px", fontWeight: 400 }}>
          Break any problem into pieces.<br />
          <span style={{ fontStyle: "italic", color: "#555" }}>Combine them into ideas.</span>
        </h1>
        <p style={{ fontSize: 16, color: MUTED, lineHeight: 1.6, margin: "0 0 48px" }}>
          A structured thinking tool for people who want<br />more than obvious answers.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onLearn} className="ab" style={{ padding: "13px 26px", borderRadius: 10, border: `1.5px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 14, fontWeight: 500 }}>
            How does this work?
          </button>
          <button onClick={onStart} className="ab" style={{ padding: "13px 26px", borderRadius: 10, border: "none", background: TEXT, color: "#fff", fontSize: 14, fontWeight: 500 }}>
            Start Thinking →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Onboarding Slide Content Components ─────────────────────────────────────

// Slide 1 — Hook
function SlideHook() {
  return (
    <div>
      <div style={{ fontSize: 48, marginBottom: 20 }}>💡</div>
      <h2 className="serif" style={{ fontSize: 28, fontWeight: 400, color: TEXT, margin: "0 0 18px", lineHeight: 1.3 }}>
        Our brains default to obvious answers.
      </h2>
      <p style={{ fontSize: 15, color: "#555", lineHeight: 1.75, margin: "0 0 20px" }}>
        Ask ten people to solve the same problem and you'll get the same five ideas. We carry mental shortcuts that <em>feel</em> like creativity — but are really just habit.
      </p>
      <div style={{ background: BG, borderRadius: 12, padding: "16px 20px", border: `1px solid ${BORDER}` }}>
        <div style={{ fontSize: 12, color: MUTED, marginBottom: 8, fontWeight: 500, letterSpacing: ".3px" }}>CLASSIC EXAMPLE</div>
        <div style={{ fontSize: 14, color: TEXT, lineHeight: 1.6 }}>
          "Build a fitness app" → Everyone thinks: <span style={{ color: "#E85555", fontWeight: 500 }}>calorie tracker</span>, <span style={{ color: "#E85555", fontWeight: 500 }}>workout timer</span>, <span style={{ color: "#E85555", fontWeight: 500 }}>step counter</span>.<br />
          The same three ideas. Every time. Across every team.
        </div>
      </div>
    </div>
  );
}

// Slide 2 — Fritz Zwicky & Inspiration
function SlideZwicky() {
  return (
    <div>
      <div style={{ fontSize: 48, marginBottom: 20 }}>🌌</div>
      <h2 className="serif" style={{ fontSize: 28, fontWeight: 400, color: TEXT, margin: "0 0 18px", lineHeight: 1.3 }}>
        In 1943, an astronomer changed that.
      </h2>
      <p style={{ fontSize: 15, color: "#555", lineHeight: 1.75, margin: "0 0 18px" }}>
        <strong>Fritz Zwicky</strong> — the Swiss astrophysicist who discovered dark matter and coined the term "supernova" — invented a method to systematically explore <em>every possible solution</em> to a problem.
      </p>
      <p style={{ fontSize: 15, color: "#555", lineHeight: 1.75, margin: "0 0 20px" }}>
        He called it <strong>Morphological Analysis</strong>. He used it to analyse jet engine designs, classify galaxies, and invent new propulsion systems. It forced his mind to consider combinations it would never naturally reach.
      </p>
      <a href="https://en.wikipedia.org/wiki/Morphological_analysis_(problem-solving)" target="_blank" rel="noreferrer"
        style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: AI_PURPLE, fontWeight: 500, background: `${AI_PURPLE}12`, border: `1px solid ${AI_PURPLE}30`, borderRadius: 8, padding: "7px 14px" }}>
        <span>↗</span> Read about Morphological Analysis
      </a>
    </div>
  );
}

// Slide 3 — How It Works (3 steps with mini-animated demo)
function SlideMethod() {
  const [ph, setPh] = useState(0);
  useEffect(() => {
    const ts = [
      setTimeout(() => setPh(1), 400),
      setTimeout(() => setPh(2), 1100),
      setTimeout(() => setPh(3), 1900),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);

  const demoData = [
    { label: "Target User", color: CAT_COLORS[0], vals: ["Students", "Remote workers", "Seniors"] },
    { label: "Core Feature", color: CAT_COLORS[2], vals: ["Focus timer", "AI coach", "Progress charts"] },
    { label: "Revenue", color: CAT_COLORS[3], vals: ["Freemium", "Subscription", "One-time"] },
  ];
  const selRows = [1, 0, 1]; // which row is selected per column

  return (
    <div>
      <h2 className="serif" style={{ fontSize: 26, fontWeight: 400, color: TEXT, margin: "0 0 6px", lineHeight: 1.3 }}>
        Three steps. Unlimited ideas.
      </h2>
      <p style={{ fontSize: 13, color: MUTED, margin: "0 0 18px" }}>Watch how it works with a fitness app example</p>

      {/* Step labels */}
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[
          ["1. Name categories", 1],
          ["2. Fill options", 2],
          ["3. Pick one from each", 3],
        ].map(([label, step]) => (
          <div key={label} style={{ flex: 1, background: ph >= step ? TEXT : BG, color: ph >= step ? "#fff" : MUTED, borderRadius: 8, padding: "6px 0", textAlign: "center", fontSize: 11, fontWeight: 600, transition: "all .4s", border: `1px solid ${ph >= step ? TEXT : BORDER}` }}>
            {label}
          </div>
        ))}
      </div>

      {/* Mini matrix */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, opacity: ph >= 1 ? 1 : 0, transition: "opacity .5s" }}>
        {demoData.map((cat, ci) => (
          <div key={ci} style={{ flex: 1 }}>
            <div style={{ background: cat.color.pill, borderRadius: 7, padding: "5px 8px", fontSize: 11, fontWeight: 600, color: cat.color.text, textAlign: "center", marginBottom: 6, border: `1px solid ${cat.color.border}` }}>
              {cat.label}
            </div>
            {cat.vals.map((v, vi) => (
              <div key={vi} style={{
                background: vi === selRows[ci] && ph >= 3 ? "#FFF8EE" : SURFACE,
                border: `1.5px solid ${vi === selRows[ci] && ph >= 3 ? AMBER : BORDER}`,
                borderLeft: vi === selRows[ci] && ph >= 3 ? `3px solid ${AMBER}` : `1.5px solid ${BORDER}`,
                borderRadius: 6, padding: "5px 8px", fontSize: 11, marginBottom: 4,
                opacity: ph >= 2 ? 1 : vi === 0 ? .3 : 0,
                transition: `opacity .4s ${vi * .12}s`,
                fontWeight: vi === selRows[ci] && ph >= 3 ? 600 : 400,
                color: vi === selRows[ci] && ph >= 3 ? "#7A5000" : TEXT,
              }}>{v}</div>
            ))}
          </div>
        ))}
      </div>

      {/* Result */}
      {ph >= 3 && (
        <div style={{ background: "linear-gradient(135deg, #FFF8EE, #FFF0D8)", border: `1.5px solid ${AMBER}`, borderRadius: 10, padding: "12px 16px", animation: "popIn .4s ease" }}>
          <div style={{ fontSize: 10, color: AMBER, fontWeight: 700, letterSpacing: ".5px", marginBottom: 4 }}>✦ THE IDEA THAT EMERGES</div>
          <div style={{ fontSize: 14, color: TEXT, fontWeight: 500, lineHeight: 1.5 }}>
            "An <u>AI coach</u> for <u>remote workers</u> with a <u>subscription</u> model" — a focused productivity-wellness hybrid you probably wouldn't have thought of alone.
          </div>
        </div>
      )}
    </div>
  );
}

// Slide 4 — Full Example Walkthrough
function SlideExample() {
  const [step, setStep] = useState(0);
  const totalSteps = 5;

  useEffect(() => {
    if (step >= totalSteps - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 1600);
    return () => clearTimeout(t);
  }, [step]);

  const problem = "Design a language learning app";
  const matrix = [
    { label: "Learner Type", color: CAT_COLORS[0], vals: ["Busy professionals", "Students", "Travellers"], sel: 0 },
    { label: "Method", color: CAT_COLORS[1], vals: ["Flashcards", "Immersive stories", "Live tutors"], sel: 1 },
    { label: "Revenue", color: CAT_COLORS[2], vals: ["Freemium", "B2B licensing", "Per-lesson"], sel: 2 },
    { label: "Platform", color: CAT_COLORS[3], vals: ["Mobile app", "Browser extension", "Smart speaker"], sel: 2 },
  ];
  const resultIdea = "Immersive story content sold per-lesson to professionals via a browser extension — learns while they browse the web.";

  return (
    <div>
      <h2 className="serif" style={{ fontSize: 24, fontWeight: 400, color: TEXT, margin: "0 0 6px", lineHeight: 1.3 }}>
        A full example, step by step.
      </h2>
      <p style={{ fontSize: 13, color: MUTED, margin: "0 0 14px" }}>Problem: <strong style={{ color: TEXT }}>{problem}</strong></p>

      {/* Progress stepper */}
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 16 }}>
        {["Problem", "Categories", "Options", "Connect", "Idea!"].map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 4, flex: i < 4 ? 1 : 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: step >= i ? TEXT : BG, border: `2px solid ${step >= i ? TEXT : BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: step >= i ? "#fff" : MUTED, transition: "all .3s", flexShrink: 0 }}>
                {step > i ? "✓" : i + 1}
              </div>
              <span style={{ fontSize: 9, color: step >= i ? TEXT : MUTED, fontWeight: step >= i ? 600 : 400, whiteSpace: "nowrap" }}>{s}</span>
            </div>
            {i < 4 && <div style={{ flex: 1, height: 1.5, background: step > i ? TEXT : BORDER, transition: "background .3s", marginBottom: 14 }} />}
          </div>
        ))}
      </div>

      {/* Matrix appearance */}
      {step >= 1 && (
        <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "nowrap", overflowX: "auto" }}>
          {matrix.map((cat, ci) => (
            <div key={ci} style={{ minWidth: 100, flex: 1, opacity: step >= 1 ? 1 : 0, animation: `popIn .35s ${ci * .1}s ease both` }}>
              <div style={{ background: cat.color.pill, borderRadius: 6, padding: "4px 7px", fontSize: 10, fontWeight: 600, color: cat.color.text, textAlign: "center", marginBottom: 5, border: `1px solid ${cat.color.border}` }}>
                {cat.label}
              </div>
              {step >= 2 && cat.vals.map((v, vi) => (
                <div key={vi} style={{
                  background: vi === cat.sel && step >= 3 ? "#FFF8EE" : SURFACE,
                  border: `1.5px solid ${vi === cat.sel && step >= 3 ? AMBER : BORDER}`,
                  borderLeft: vi === cat.sel && step >= 3 ? `3px solid ${AMBER}` : `1.5px solid ${BORDER}`,
                  borderRadius: 5, padding: "4px 7px", fontSize: 10, marginBottom: 3,
                  fontWeight: vi === cat.sel && step >= 3 ? 600 : 400,
                  color: vi === cat.sel && step >= 3 ? "#7A5000" : TEXT,
                  animation: `popIn .3s ${vi * .08}s ease both`,
                }}>
                  {v}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Final idea */}
      {step >= 4 && (
        <div style={{ background: "linear-gradient(135deg, #FFF8EE, #FFF0D8)", border: `1.5px solid ${AMBER}`, borderRadius: 10, padding: "12px 16px", animation: "popIn .4s ease" }}>
          <div style={{ fontSize: 10, color: AMBER, fontWeight: 700, letterSpacing: ".5px", marginBottom: 5 }}>✦ THE UNEXPECTED IDEA</div>
          <div style={{ fontSize: 13, color: TEXT, fontWeight: 500, lineHeight: 1.55 }}>{resultIdea}</div>
        </div>
      )}

      <button onClick={() => setStep(0)} style={{ marginTop: 12, background: "none", border: `1px solid ${BORDER}`, borderRadius: 7, padding: "5px 12px", fontSize: 11, color: MUTED, cursor: "pointer" }}>
        ↺ Replay
      </button>
    </div>
  );
}

// Slide 5 — AI Copilot
function SlideAI() {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: `${AI_PURPLE}15`, border: `1.5px solid ${AI_PURPLE}30`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spark size={20} />
        </div>
        <h2 className="serif" style={{ fontSize: 26, fontWeight: 400, color: TEXT, margin: 0, lineHeight: 1.3 }}>
          You're in charge. AI is just nearby.
        </h2>
      </div>
      <p style={{ fontSize: 15, color: "#555", lineHeight: 1.75, margin: "0 0 20px" }}>
        AI never interrupts. Every suggestion is a ghost card you can accept or dismiss in one click. Your matrix is always yours.
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { label: "Stuck on categories?", action: "✦ Suggest Categories", desc: "AI reads your problem and proposes the best dimensions to explore." },
          { label: "Need more options?", action: "✦ icon on column header", desc: "Hover any column and click ✦ — AI adds 4–6 ghost values you can accept." },
          { label: "Ready to explore?", action: "✦ Generate →", desc: "AI picks the most novel, coherent combinations from your full matrix." },
          { label: "Found something interesting?", action: "✦ Summarize", desc: "AI distils any combination into a single vivid sentence." },
        ].map(({ label, action, desc }) => (
          <div key={label} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 12px", background: BG, borderRadius: 10, border: `1px solid ${BORDER}` }}>
            <span style={{ fontSize: 13, color: AI_PURPLE, fontWeight: 600, background: `${AI_PURPLE}14`, borderRadius: 6, padding: "3px 8px", whiteSpace: "nowrap", flexShrink: 0 }}>{action}</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: TEXT, marginBottom: 2 }}>{label}</div>
              <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Slide 6 — Credits + CTA
function SlideCredits({ onStart }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1 }}>
        <h2 className="serif" style={{ fontSize: 28, fontWeight: 400, color: TEXT, margin: "0 0 8px", lineHeight: 1.3 }}>
          You're ready. Start exploring.
        </h2>
        <p style={{ fontSize: 15, color: "#555", lineHeight: 1.7, margin: "0 0 28px" }}>
          Most people find their first surprising idea within 10 minutes.
        </p>
        <button onClick={onStart} className="ab" style={{ padding: "14px 36px", borderRadius: 10, border: "none", background: TEXT, color: "#fff", fontSize: 15, fontWeight: 500, marginBottom: 36 }}>
          Start Thinking →
        </button>

        {/* Divider */}
        <div style={{ borderTop: `1px solid ${BORDER}`, paddingTop: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: ".5px", marginBottom: 14 }}>BUILT WITH LOVE</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", background: `linear-gradient(135deg, ${AI_PURPLE}, ${AMBER})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 16, color: "#fff" }}>J</span>
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Built by 1TrueJishnu</div>
              <div style={{ fontSize: 12, color: MUTED, lineHeight: 1.4 }}>Inspired by Fritz Zwicky's morphological analysis — a tool for thinking differently.</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <a href="https://www.linkedin.com/in/jishnu-sai-m-264115230/" target="_blank" rel="noreferrer"
              className="ab"
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13, fontWeight: 500 }}>
              <IconLinkedIn /> LinkedIn
            </a>
            <a href="https://x.com/1TrueJishnu" target="_blank" rel="noreferrer"
              className="ab"
              style={{ display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13, fontWeight: 500 }}>
              <IconX /> @1TrueJishnu
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Slideshow Shell ──────────────────────────────────────────────────────────
function Show({ idx, setIdx, onClose, onStart }) {
  const [k, setK] = useState(0);
  const go = (i) => { setIdx(i); setK((x) => x + 1); };

  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowRight") go(Math.min(idx + 1, N_SLIDES - 1));
      if (e.key === "ArrowLeft") go(Math.max(idx - 1, 0));
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [idx]);

  const slideContent = [
    <SlideHook />,
    <SlideZwicky />,
    <SlideMethod />,
    <SlideExample />,
    <SlideAI />,
    <SlideCredits onStart={() => { onClose(); onStart(); }} />,
  ];

  return (
    <div className="oi" onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{ position: "fixed", inset: 0, background: "rgba(20,20,20,.7)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, backdropFilter: "blur(4px)" }}>
      <div style={{ background: SURFACE, borderRadius: 20, width: "100%", maxWidth: 640, maxHeight: "90vh", padding: "44px 52px 32px", position: "relative", boxShadow: "0 20px 60px rgba(0,0,0,.25)", display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 18, background: "none", border: "none", fontSize: 18, cursor: "pointer", color: MUTED, zIndex: 1, lineHeight: 1 }}>×</button>

        {/* Slide content — scrollable */}
        <div key={k} className="se" style={{ flex: 1, overflowY: "auto", paddingRight: 4, minHeight: 0 }}>
          {slideContent[idx]}
        </div>

        {/* Navigation */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24, paddingTop: 16, borderTop: `1px solid ${BORDER}`, flexShrink: 0 }}>
          <button onClick={() => go(Math.max(0, idx - 1))} disabled={idx === 0}
            style={{ background: "none", border: `1px solid ${BORDER}`, borderRadius: 8, padding: "7px 16px", cursor: idx === 0 ? "not-allowed" : "pointer", color: idx === 0 ? MUTED : TEXT, fontSize: 13, opacity: idx === 0 ? .4 : 1 }}>← Back</button>
          <div style={{ display: "flex", gap: 7 }}>
            {Array.from({ length: N_SLIDES }).map((_, i) => (
              <div key={i} onClick={() => go(i)} style={{ width: i === idx ? 22 : 7, height: 7, borderRadius: 10, background: i === idx ? TEXT : BORDER, cursor: "pointer", transition: "all .3s" }} />
            ))}
          </div>
          {idx < N_SLIDES - 1 ? (
            <button onClick={() => go(idx + 1)} style={{ background: TEXT, border: "none", borderRadius: 8, padding: "7px 16px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 500 }}>Next →</button>
          ) : (
            <button onClick={() => { onClose(); onStart(); }} style={{ background: AI_PURPLE, border: "none", borderRadius: 8, padding: "7px 16px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 500 }}>Start →</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Editable Text ────────────────────────────────────────────────────────────
function Et({ value, onChange, placeholder, style: s = {} }) {
  const [ed, setEd] = useState(false);
  const r = useRef();
  useEffect(() => { if (ed && r.current) { r.current.focus(); const l = r.current.value?.length || 0; r.current.setSelectionRange(l, l); } }, [ed]);
  if (ed) return <input ref={r} value={value} onChange={(e) => onChange(e.target.value)} onBlur={() => setEd(false)} onKeyDown={(e) => ["Enter", "Escape"].includes(e.key) && setEd(false)} placeholder={placeholder} style={{ background: "transparent", border: "none", outline: "none", width: "100%", padding: 0, margin: 0, ...s }} />;
  return <span onClick={() => setEd(true)} style={{ cursor: "text", display: "block", width: "100%", ...s, color: value ? s.color || TEXT : MUTED }}>{value || placeholder}</span>;
}

// ─── Value Card ───────────────────────────────────────────────────────────────
function VCard({ val, cc, sel, onT, onD, onU, onA }) {
  const [hov, setHov] = useState(false);
  return (
    <div className={`vc${sel ? " sel" : ""}${val.isGhost ? " gc" : ""}`}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ background: val.isGhost ? "transparent" : sel ? "#FFF8EE" : SURFACE, border: val.isGhost ? `1.5px dashed ${cc.border}` : sel ? `1.5px solid ${AMBER}` : `1.5px solid ${BORDER}`, borderLeft: sel ? `3px solid ${AMBER}` : val.isGhost ? `1.5px dashed ${cc.border}` : `1.5px solid ${BORDER}`, borderRadius: 9, padding: "9px 10px", marginBottom: 6, cursor: val.isGhost ? "default" : "pointer", opacity: val.isGhost ? .75 : 1, display: "flex", alignItems: "center", gap: 6 }}>
      {val.isGhost && <Spark size={10} />}
      <div style={{ flex: 1 }} onClick={() => !val.isGhost && onT()}>
        <Et value={val.text} onChange={onU} placeholder="Value…" style={{ fontSize: 13, color: TEXT }} />
      </div>
      {val.isGhost ? (
        <div style={{ display: "flex", gap: 4 }}>
          <button onClick={onA} style={{ background: AI_PURPLE, border: "none", borderRadius: 5, color: "#fff", fontSize: 10, fontWeight: 600, cursor: "pointer", padding: "2px 7px" }}>+</button>
          <button onClick={onD} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 13, padding: "2px 4px" }}>×</button>
        </div>
      ) : hov ? (
        <button onClick={(e) => { e.stopPropagation(); onD(); }} style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 14, padding: "0 2px", opacity: .6 }}>×</button>
      ) : null}
    </div>
  );
}

// ─── Category Column ──────────────────────────────────────────────────────────
function CCol({ cat, ci, sel, onTV, onDC, onUN, onAV, onDV, onUV, onAV2, onAC, onSV, loadS }) {
  const [hh, setHh] = useState(false);
  const c = cat.color;
  return (
    <div className="col" style={{ minWidth: 186, maxWidth: 200, display: "flex", flexDirection: "column", animationDelay: `${ci * .08}s` }}>
      <div onMouseEnter={() => setHh(true)} onMouseLeave={() => setHh(false)}
        style={{ background: c.pill, borderRadius: 9, padding: "8px 10px", marginBottom: 10, display: "flex", alignItems: "center", gap: 6, border: cat.isGhost ? `1.5px dashed ${c.border}` : `1.5px solid ${c.border}`, opacity: cat.isGhost ? .8 : 1 }}>
        <div style={{ flex: 1 }}>
          <Et value={cat.name} onChange={onUN} placeholder="Category…" style={{ fontSize: 12, fontWeight: 600, color: c.text, letterSpacing: ".3px" }} />
        </div>
        {cat.isGhost ? (
          <div style={{ display: "flex", gap: 3 }}>
            <button onClick={onAC} style={{ background: AI_PURPLE, border: "none", borderRadius: 5, color: "#fff", fontSize: 10, fontWeight: 600, cursor: "pointer", padding: "2px 7px" }}>+</button>
            <button onClick={onDC} style={{ background: "none", border: "none", color: c.text, cursor: "pointer", fontSize: 13, opacity: .6 }}>×</button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 3, opacity: hh ? 1 : 0, transition: "opacity .15s" }}>
            <button onClick={onSV} className="ab" title="Ask AI to suggest values" style={{ background: "none", border: "none", cursor: "pointer", padding: "2px 3px", fontSize: 11, color: AI_PURPLE }}>
              {loadS ? <Spark spin size={11} /> : <Spark size={11} />}
            </button>
            <button onClick={onDC} style={{ background: "none", border: "none", color: c.text, cursor: "pointer", fontSize: 13, opacity: .5 }}>×</button>
          </div>
        )}
      </div>
      <div style={{ flex: 1 }}>
        {cat.values.length === 0 && (
          <div style={{ border: `1.5px dashed ${BORDER}`, borderRadius: 9, padding: 10, textAlign: "center", fontSize: 12, color: MUTED, marginBottom: 6 }}>
            Add a value or ask <Spark size={10} /> AI
          </div>
        )}
        {cat.values.map((v) => (
          <VCard key={v.id} val={v} cc={c} sel={sel === v.id} onT={() => onTV(v.id)} onD={() => onDV(v.id)} onU={(t) => onUV(v.id, t)} onA={() => onAV2(v.id)} />
        ))}
      </div>
      {!cat.isGhost && (
        <button onClick={onAV} style={{ background: "none", border: `1.5px dashed ${BORDER}`, borderRadius: 9, padding: 8, width: "100%", cursor: "pointer", color: MUTED, fontSize: 12, marginTop: 2 }}>
          + Add value
        </button>
      )}
    </div>
  );
}

// ─── Combo Card ───────────────────────────────────────────────────────────────
function CCard({ combo, summary, loadS, saved, onSave, onSum, idx }) {
  return (
    <div className="cc" style={{ background: SURFACE, border: `1.5px solid ${BORDER}`, borderRadius: 12, padding: "16px 18px", minWidth: 260, maxWidth: 320, flexShrink: 0, animationDelay: `${idx * .07}s`, boxShadow: "0 1px 6px rgba(0,0,0,.05)" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
        {combo.path.map((p, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div title={p.category} style={{ width: 10, height: 10, borderRadius: "50%", background: p.color?.pill || CAT_COLORS[i % 6].pill, border: `2px solid ${p.color?.border || CAT_COLORS[i % 6].border}` }} />
            {i < combo.path.length - 1 && <div style={{ width: 14, height: 1.5, background: BORDER }} />}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
        {combo.path.map((p, i) => (
          <div key={i} style={{ background: p.color?.bg || CAT_COLORS[i % 6].bg, border: `1px solid ${p.color?.border || CAT_COLORS[i % 6].border}`, borderRadius: 6, padding: "3px 8px", fontSize: 11 }}>
            <div style={{ fontSize: 9, color: MUTED, marginBottom: 1 }}>{p.category}</div>
            <div style={{ fontWeight: 500, color: TEXT }}>{p.value}</div>
          </div>
        ))}
      </div>
      {summary && (
        <p style={{ fontSize: 12, color: "#555", lineHeight: 1.5, margin: "0 0 10px", fontStyle: "italic", borderLeft: `2px solid ${AI_PURPLE}`, paddingLeft: 8 }}>
          {summary}
        </p>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={onSum} disabled={loadS} className="ab" style={{ background: "none", border: `1px solid ${AI_PURPLE}`, borderRadius: 7, padding: "5px 10px", fontSize: 11, cursor: "pointer", color: AI_PURPLE, fontWeight: 500, display: "flex", alignItems: "center", gap: 4 }}>
          {loadS ? <Spark spin size={10} /> : <Spark size={10} />}{summary ? "Re-summarize" : "Summarize"}
        </button>
        <button onClick={onSave} style={{ background: saved ? "#FFF8EE" : "none", border: `1px solid ${saved ? AMBER : BORDER}`, borderRadius: 7, padding: "5px 10px", fontSize: 11, cursor: "pointer", color: saved ? AMBER : MUTED, fontWeight: 500 }}>
          {saved ? "♥ Saved" : "♡ Save"}
        </button>
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function Zwicky() {
  useStyles();
  const pdfOk = usePdf();

  const [screen, setScreen] = useState("landing");
  const [showShow, setShowShow] = useState(false);
  const [sIdx, setSIdx] = useState(0);
  const [showSet, setShowSet] = useState(false);
  const [sideOpen, setSideOpen] = useState(true);

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || "");
  const [pdfs, setPdfs] = useState([]);
  const [imgs, setImgs] = useState([]);
  const [pdfTexts, setPdfTexts] = useState({});

  const [problem, setProblem] = useState("");
  const [cats, setCats] = useState([]);
  const [sel, setSel] = useState({});
  const [combos, setCombos] = useState([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [genCount, setGenCount] = useState(3);
  const [constraint, setConstraint] = useState("");
  const [loading, setLoading] = useState({});
  const [sums, setSums] = useState({});
  const [saved, setSaved] = useState(new Set());
  const [toast, setToast] = useState("");
  const [think, setThink] = useState(null);

  const toast$ = (m) => { setToast(m); setTimeout(() => setToast(""), 3000); };

  const withThink = async (key, fn) => {
    const steps = THINKING[key]; let cur = 0;
    setThink({ steps, cur: 0 });
    const iv = setInterval(() => { cur = Math.min(cur + 1, steps.length - 1); setThink({ steps, cur }); }, 1200);
    try { return await fn(); } finally { clearInterval(iv); setThink(null); }
  };

  const buildCtx = async () => {
    const parts = [];
    const pdfParts = pdfs.map((f) => pdfTexts[f.name] ? `<document name="${f.name}">\n${pdfTexts[f.name]}\n</document>` : "").filter(Boolean);
    if (pdfParts.length > 0) parts.push({ type: "text", text: `<attached_documents>\n${pdfParts.join("\n\n")}\n</attached_documents>\n` });
    for (const img of imgs) {
      const data = await imgToBase64(img);
      parts.push({ type: "image", source: { type: "base64", media_type: img.type || "image/jpeg", data } });
    }
    return parts;
  };

  const claude = async (systemPrompt, userParts) => {
    if (!apiKey) { toast$("Add your Anthropic API key in Settings"); return null; }
    let r;
    try {
      r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({ model: MODEL, max_tokens: 2000, system: systemPrompt, messages: [{ role: "user", content: userParts }] }),
      });
    } catch (netErr) { throw new Error(`Network error: ${netErr.message}`); }
    if (!r.ok) {
      let msg = `API error ${r.status}`;
      try { const e = await r.json(); msg = e?.error?.message || msg; } catch {}
      throw new Error(msg);
    }
    return (await r.json()).content?.[0]?.text ?? null;
  };

  const addCat = (name = "", ghost = false) => {
    const idx = cats.length % 6;
    setCats((p) => [...p, { id: uid(), name: name || "New Category", color: CAT_COLORS[idx], values: [], isGhost: ghost }]);
  };
  const delCat = (id) => { setCats((p) => p.filter((c) => c.id !== id)); setSel((p) => { const n = { ...p }; delete n[id]; return n; }); };
  const updCat = (id, name) => setCats((p) => p.map((c) => c.id === id ? { ...c, name } : c));
  const accCat = (id) => setCats((p) => p.map((c) => c.id === id ? { ...c, isGhost: false } : c));
  const addVal = (cid, text = "", ghost = false) => setCats((p) => p.map((c) => c.id === cid ? { ...c, values: [...c.values, { id: uid(), text, isGhost: ghost }] } : c));
  const delVal = (cid, vid) => { setCats((p) => p.map((c) => c.id === cid ? { ...c, values: c.values.filter((v) => v.id !== vid) } : c)); setSel((p) => { if (p[cid] === vid) { const n = { ...p }; delete n[cid]; return n; } return p; }); };
  const updVal = (cid, vid, t) => setCats((p) => p.map((c) => c.id === cid ? { ...c, values: c.values.map((v) => v.id === vid ? { ...v, text: t } : v) } : c));
  const accVal = (cid, vid) => setCats((p) => p.map((c) => c.id === cid ? { ...c, values: c.values.map((v) => v.id === vid ? { ...v, isGhost: false } : v) } : c));
  const togVal = (cid, vid) => setSel((p) => { if (p[cid] === vid) { const n = { ...p }; delete n[cid]; return n; } return { ...p, [cid]: vid }; });

  const saveCbo = () => {
    const active = cats.filter((c) => !c.isGhost);
    const path = active.map((c) => { const vid = sel[c.id]; const v = c.values.find((x) => x.id === vid); return v ? { category: c.name, value: v.text, color: c.color } : null; }).filter(Boolean);
    if (path.length < 2) { toast$("Select at least 2 values first"); return; }
    setCombos((p) => [...p, { id: uid(), path }]);
    setPanelOpen(true); setSel({}); toast$("Combination saved!");
  };

  const sugCats = async () => {
    if (!apiKey) { toast$("Add your Anthropic API key in Settings"); return; }
    if (!problem.trim()) { toast$("Enter your problem statement first"); return; }
    setLoading((p) => ({ ...p, sugCats: true }));
    try {
      const ctx = await buildCtx();
      const t = await withThink("suggestCats", () => claude(
        `You are a Zwicky Box (morphological analysis) expert. Identify the most insightful, independently variable categories for decomposing the user's problem into a morphological matrix.\n\nReturn ONLY a valid JSON array of strings — no markdown, no explanation, no code fences.\nRules: 4 to 6 categories, each 2–4 words, noun phrase format.\nExample: ["Target Audience","Revenue Model","Core Feature","Platform","Pricing Strategy"]`,
        [...ctx, { type: "text", text: `<problem>${problem}</problem>\n\nSuggest the best Zwicky Box categories for this problem. Return only the JSON array.` }]
      ));
      const arr = JSON.parse(t.match(/\[[\s\S]*?\]/)[0]);
      arr.forEach((n) => addCat(n, true));
    } catch (e) { toast$(`Error: ${e.message}`); }
    setLoading((p) => ({ ...p, sugCats: false }));
  };

  const sugVals = async (cid) => {
    if (!apiKey) { toast$("Add your Anthropic API key in Settings"); return; }
    const cat = cats.find((c) => c.id === cid); if (!cat) return;
    setLoading((p) => ({ ...p, sugVals: { ...p.sugVals, [cid]: true } }));
    try {
      const ctx = await buildCtx();
      const ex = cat.values.filter((v) => !v.isGhost && v.text).map((v) => v.text).join(", ") || "none";
      const others = cats.filter((c) => !c.isGhost && c.id !== cid).map((c) => c.name).join(", ");
      const t = await withThink("suggestValues", () => claude(
        `You are a Zwicky Box expert. Generate concrete, diverse values for a specific category in a morphological analysis. Values must span the realistic solution space meaningfully and differ from each other.\n\nReturn ONLY a valid JSON array of strings — no markdown, no explanation, no code fences.\nRules: 4 to 6 values, each 1–5 words, specific and concrete. Must differ from existing values.`,
        [...ctx, { type: "text", text: `<problem>${problem || "a project"}</problem>\n<category>${cat.name}</category>\n<other_categories>${others}</other_categories>\n<existing_values>${ex}</existing_values>\n\nSuggest new values for "${cat.name}". Return only the JSON array.` }]
      ));
      const arr = JSON.parse(t.match(/\[[\s\S]*?\]/)[0]);
      arr.forEach((v) => addVal(cid, v, true));
    } catch (e) { toast$(`Error: ${e.message}`); }
    setLoading((p) => ({ ...p, sugVals: { ...p.sugVals, [cid]: false } }));
  };

  const genCombos = async () => {
    if (!apiKey) { toast$("Add your Anthropic API key in Settings"); return; }
    const active = cats.filter((c) => !c.isGhost && c.values.filter((v) => !v.isGhost && v.text).length > 0);
    if (active.length < 2) { toast$("Add at least 2 categories with values first"); return; }
    setLoading((p) => ({ ...p, gen: true }));
    try {
      const ctx = await buildCtx();
      const cStr = active.map((c) => `<category name="${c.name}">\n  ${c.values.filter((v) => !v.isGhost && v.text).map((v) => `<value>${v.text}</value>`).join("\n  ")}\n</category>`).join("\n");
      const t = await withThink("generate", () => claude(
        `You are a Zwicky Box morphological analysis expert. Select the most novel, coherent, and diverse combinations of values across all categories.\n\nSelection criteria (in order of priority):\n1. Novelty — non-obvious, unexpected pairings\n2. Coherence — values must work together as a real concept\n3. Diversity — each combination must differ meaningfully from the others\n4. Feasibility — realistically achievable\n\nReturn ONLY a valid JSON array — no markdown, no explanation, no code fences.\nFormat exactly: [{"combination":[{"category":"Name","value":"Value"},...]}]\nEvery category must appear in every combination.`,
        [...ctx, { type: "text", text: `<problem>${problem || "a project"}</problem>\n<zwicky_box>\n${cStr}\n</zwicky_box>\n${constraint ? `<constraint>${constraint}</constraint>\n` : ""}Generate ${genCount} combinations. Return only the JSON array.` }]
      ));
      const arr = JSON.parse(t.match(/\[[\s\S]*\]/)[0]);
      setCombos((p) => [...p, ...arr.map((item) => ({ id: uid(), path: item.combination.map((c) => { const cat = active.find((a) => a.name === c.category); return { category: c.category, value: c.value, color: cat?.color || CAT_COLORS[0] }; }) }))]);
      setPanelOpen(true);
    } catch (e) { toast$(`Error: ${e.message}`); }
    setLoading((p) => ({ ...p, gen: false }));
  };

  const sumCombo = async (cid) => {
    if (!apiKey) { toast$("Add your Anthropic API key in Settings"); return; }
    const combo = combos.find((c) => c.id === cid); if (!combo) return;
    setLoading((p) => ({ ...p, sum: { ...p.sum, [cid]: true } }));
    try {
      const t = await withThink("summarize", () => claude(
        `You are a creative strategist. Write one vivid, concrete sentence (under 30 words) describing this Zwicky Box combination as a real product or solution.\n\nRules:\n- Do NOT start with "This is", "This combination", or "A solution"\n- Be specific, concrete, slightly exciting\n- No quotes, no markdown, no extra text — just the sentence`,
        [{ type: "text", text: `<problem>${problem || "a project"}</problem>\n<combination>\n${combo.path.map((p) => `${p.category}: ${p.value}`).join("\n")}\n</combination>` }]
      ));
      setSums((p) => ({ ...p, [cid]: t.trim().replace(/^["']|["']$/g, "") }));
    } catch (e) { toast$(`Error: ${e.message}`); }
    setLoading((p) => ({ ...p, sum: { ...p.sum, [cid]: false } }));
  };

  const togSave = (id) => setSaved((p) => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const selCount = Object.keys(sel).filter((cid) => { const c = cats.find((x) => x.id === cid); return c && !c.isGhost; }).length;

  // ─── Landing ──────────────────────────────────────────────────────────────
  if (screen === "landing") return (
    <div>
      <Landing onLearn={() => { setShowShow(true); setSIdx(0); }} onStart={() => setScreen("app")} />
      {showShow && <Show idx={sIdx} setIdx={setSIdx} onClose={() => setShowShow(false)} onStart={() => setScreen("app")} />}
      <Toast msg={toast} />
    </div>
  );

  // ─── App ──────────────────────────────────────────────────────────────────
  // Layout: full-height flex column — TopBar / Body / BottomPanel all in flow (no fixed positioning)
  // This ensures the matrix scrolls properly when the panel opens
  const TOPBAR_H = 52;
  const PANEL_CLOSED_H = 44;
  const PANEL_OPEN_H_VH = 42; // vh

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: BG, overflow: "hidden" }}>

      {/* ── TOP BAR ── */}
      <div style={{ background: SURFACE, borderBottom: `1px solid ${BORDER}`, padding: "0 20px", height: TOPBAR_H, display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
        {/* Logo — click to go home */}
        <div className="serif ab" onClick={() => setScreen("landing")} title="Back to home"
          style={{ fontSize: 20, color: TEXT, display: "flex", alignItems: "center", gap: 7, flexShrink: 0, cursor: "pointer", userSelect: "none" }}>
          <Spark size={15} /> zwicky
        </div>
        <div style={{ width: 1, height: 16, background: BORDER, flexShrink: 0 }} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <Et value={problem} onChange={setProblem} placeholder="What problem are you solving? Click to edit…" style={{ fontSize: 17, fontWeight: 500, color: TEXT }} />
        </div>

        <button onClick={sugCats} disabled={loading.sugCats} className="ab"
          style={{ background: AI_PURPLE, border: "none", borderRadius: 8, padding: "8px 14px", color: "#fff", fontSize: 12, fontWeight: 500, flexShrink: 0, display: "flex", alignItems: "center", gap: 5, opacity: loading.sugCats ? .75 : 1 }}>
          {loading.sugCats ? <Spark spin size={11} color="#fff" /> : <Spark size={11} color="#fff" />}
          {loading.sugCats ? "Thinking…" : "Suggest Categories"}
        </button>

        {selCount >= 2 && (
          <button onClick={saveCbo} className="ab"
            style={{ background: "#FFF8EE", border: `1px solid ${AMBER}`, borderRadius: 8, padding: "8px 14px", color: AMBER, fontSize: 12, fontWeight: 500, flexShrink: 0 }}>
            Save combo →
          </button>
        )}

        <div onClick={() => setShowSet(true)} style={{ display: "flex", alignItems: "center", gap: 5, cursor: "pointer", flexShrink: 0 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: apiKey ? "#5CBF78" : "#E85555", animation: apiKey ? "pulse 2.5s ease infinite" : "none" }} />
          <span style={{ fontSize: 11, color: MUTED }}>{apiKey ? "Ready" : "No key"}</span>
        </div>

        <button onClick={() => setShowSet(true)} className="ab" title="Settings"
          style={{ background: "none", border: `1.5px solid ${BORDER}`, borderRadius: 9, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0, color: MUTED }}>
          <IconSettings />
        </button>

        <button onClick={() => setSideOpen((s) => !s)} className="ab" title="Attach files"
          style={{ background: sideOpen ? `${AI_PURPLE}14` : "none", border: `1.5px solid ${sideOpen ? AI_PURPLE : BORDER}`, borderRadius: 9, width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <IconPaperclip active={sideOpen} />
        </button>
      </div>

      {/* ── BODY — flex row, fills remaining space ── */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>

        {/* Matrix — scrolls independently */}
        <div style={{ flex: 1, overflowX: "auto", overflowY: "auto", padding: "24px 24px 32px", display: "flex", gap: 16, alignItems: "flex-start" }}>
          {cats.length === 0 ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: 16 }}>
              <svg width="80" height="60" viewBox="0 0 80 60">
                {[0,1,2].map((ci) => [0,1,2].map((ri) => <rect key={`${ci}-${ri}`} x={ci*28+2} y={ri*18+2} width={24} height={14} rx={3} fill="none" stroke={BORDER} strokeWidth={1.5} />))}
              </svg>
              <p style={{ fontSize: 15, color: MUTED, textAlign: "center", margin: 0 }}>Start by naming your categories,<br />or let AI suggest some</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => addCat()} className="ab" style={{ padding: "10px 20px", borderRadius: 9, border: `1.5px solid ${BORDER}`, background: SURFACE, color: TEXT, fontSize: 13, fontWeight: 500 }}>+ Add Category</button>
                <button onClick={sugCats} className="ab" style={{ padding: "10px 20px", borderRadius: 9, border: "none", background: AI_PURPLE, color: "#fff", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                  <Spark size={11} color="#fff" />{loading.sugCats ? "Thinking…" : "Suggest Categories"}
                </button>
              </div>
            </div>
          ) : (
            <>
              {cats.map((cat, ci) => (
                <CCol key={cat.id} cat={cat} ci={ci} sel={sel[cat.id]}
                  onTV={(vid) => togVal(cat.id, vid)} onDC={() => delCat(cat.id)}
                  onUN={(n) => updCat(cat.id, n)} onAV={() => addVal(cat.id)}
                  onDV={(vid) => delVal(cat.id, vid)} onUV={(vid, t) => updVal(cat.id, vid, t)}
                  onAV2={(vid) => accVal(cat.id, vid)} onAC={() => accCat(cat.id)}
                  onSV={() => sugVals(cat.id)} loadS={loading.sugVals?.[cat.id]} />
              ))}
              <div onClick={() => addCat()} style={{ minWidth: 48, height: 48, border: `1.5px dashed ${BORDER}`, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: MUTED, fontSize: 22, alignSelf: "flex-start" }} title="Add category">+</div>
            </>
          )}
        </div>

        {/* Side file panel */}
        {sideOpen && (
          <div className="oi" style={{ width: 232, borderLeft: `1px solid ${BORDER}`, background: SURFACE, padding: "18px 14px", overflowY: "auto", flexShrink: 0 }}>
            <FilePanel pdfs={pdfs} setPdfs={setPdfs} imgs={imgs} setImgs={setImgs} pdfTexts={pdfTexts} setPdfTexts={setPdfTexts} pdfOk={pdfOk} />
          </div>
        )}
      </div>

      {/* ── BOTTOM PANEL — part of flex column, NOT fixed ── */}
      <div style={{ background: SURFACE, borderTop: `1px solid ${BORDER}`, flexShrink: 0, boxShadow: "0 -4px 20px rgba(0,0,0,.06)", zIndex: 10 }}>
        {!panelOpen ? (
          <div style={{ padding: "0 24px", height: PANEL_CLOSED_H, display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setPanelOpen(true)}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Spark size={13} />
              <span style={{ fontSize: 14, fontWeight: 500, color: TEXT }}>Combinations</span>
              {combos.length > 0 && <span style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 20, padding: "1px 9px", fontSize: 11, color: MUTED }}>{combos.length}</span>}
            </div>
            <span style={{ fontSize: 12, color: MUTED }}>Click to expand ↑</span>
          </div>
        ) : (
          <div className="pu" style={{ height: `${PANEL_OPEN_H_VH}vh`, display: "flex", flexDirection: "column" }}>
            {/* Panel header */}
            <div style={{ padding: "0 24px", height: 48, borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: 12, flexShrink: 0, position: "relative" }}>
              <div style={{ position: "absolute", top: 6, left: "50%", transform: "translateX(-50%)", width: 32, height: 4, background: BORDER, borderRadius: 2, cursor: "pointer" }} onClick={() => setPanelOpen(false)} />
              <span style={{ fontSize: 14, fontWeight: 600, color: TEXT }}>Combinations</span>
              <span style={{ fontSize: 12, color: MUTED }}>Generate</span>
              {[3, 5, 10].map((n) => (
                <button key={n} onClick={() => setGenCount(n)} style={{ background: genCount === n ? TEXT : "none", color: genCount === n ? "#fff" : MUTED, border: `1px solid ${genCount === n ? TEXT : BORDER}`, borderRadius: 6, padding: "3px 9px", fontSize: 11, cursor: "pointer" }}>{n}</button>
              ))}
              <input value={constraint} onChange={(e) => setConstraint(e.target.value)} placeholder="Any constraints?" style={{ border: `1px solid ${BORDER}`, borderRadius: 7, padding: "5px 10px", fontSize: 12, outline: "none", color: TEXT, width: 160 }} />
              <button onClick={genCombos} disabled={loading.gen} className="ab"
                style={{ background: AI_PURPLE, border: "none", borderRadius: 8, padding: "7px 14px", color: "#fff", fontSize: 12, fontWeight: 500, display: "flex", alignItems: "center", gap: 5, opacity: loading.gen ? .75 : 1 }}>
                {loading.gen ? <Spark spin size={11} color="#fff" /> : <Spark size={11} color="#fff" />}
                {loading.gen ? "Thinking…" : "Generate →"}
              </button>
              <div style={{ flex: 1 }} />
              <button onClick={() => setPanelOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED, fontSize: 16, padding: "0 4px" }}>↓</button>
            </div>

            {/* Cards scroll area */}
            <div style={{ flex: 1, overflowX: "auto", overflowY: "auto", padding: "14px 24px 16px", display: "flex", gap: 12, alignItems: "flex-start", minHeight: 0 }}>
              {combos.length === 0 ? (
                <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: MUTED, fontSize: 14, textAlign: "center", gap: 8, height: "100%" }}>
                  <div style={{ fontSize: 24 }}>⊙</div>
                  Select values across categories or let AI generate.
                </div>
              ) : (
                combos.map((c, i) => (
                  <CCard key={c.id} combo={c} idx={i} summary={sums[c.id]} loadS={loading.sum?.[c.id]} saved={saved.has(c.id)} onSave={() => togSave(c.id)} onSum={() => sumCombo(c.id)} />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Overlays */}
      {think && <ThinkPanel steps={think.steps} cur={think.cur} />}
      {showShow && <Show idx={sIdx} setIdx={setSIdx} onClose={() => setShowShow(false)} onStart={() => setScreen("app")} />}
      {showSet && <SettingsModal apiKey={apiKey} onChange={(k) => { setApiKey(k); localStorage.setItem(STORAGE_KEY, k); }} onClose={() => setShowSet(false)} />}
      <Toast msg={toast} />
    </div>
  );
}