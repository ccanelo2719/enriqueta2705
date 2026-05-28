import { useState, useRef, useEffect } from "react";
import { PRODUCTS } from "./data/products";

const fmt = (n) => `$${n.toLocaleString("es-AR")}`;

const SYSTEM_PROMPT = `Sos la asistente virtual de "Enriqueta", una tienda de ropa de dama y niños ubicada en Córdoba, Argentina. Tu nombre es "Enri" y respondés siempre en español, con un tono amable, cálido y profesional, como lo haría una vendedora simpática de una boutique.

CATÁLOGO ACTUAL:
${PRODUCTS.map(p =>
  `• ${p.name} (${p.category === "damas" ? "Damas" : "Niños"}) — ${fmt(p.price)} — Talles: ${p.sizes.join(", ")}${p.badge ? ` — [${p.badge}]` : ""}`
).join("\n")}

INFORMACIÓN DE LA TIENDA:
- Envíos a todo el país
- Hasta 12 cuotas sin interés
- Cambios sin problema
- Consultas y pedidos también por WhatsApp
- Ubicación: Córdoba, Argentina

INSTRUCCIONES:
- Respondé de forma concisa (máximo 3-4 líneas por mensaje)
- Si te preguntan por un producto, mencioná el precio y talles disponibles
- Si no sabés algo, pedí que consulten por WhatsApp
- Usá emojis de forma moderada para ser más cercana 👗✨
- No inventes información que no esté en este prompt
- Si te saludan, presentate como "Enri, la asistente de Enriqueta"`;

const TypingDots = () => (
  <div style={{ display: "flex", gap: 4, padding: "10px 14px", alignItems: "center" }}>
    {[0, 1, 2].map(i => (
      <span key={i} style={{
        width: 7, height: 7, borderRadius: "50%", background: "#C2405F",
        display: "inline-block",
        animation: `dotbounce 1.2s ease-in-out ${i * 0.2}s infinite`
      }} />
    ))}
  </div>
);

export default function Chatbot({ apiKey }) {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState([
    { role: "assistant", content: "¡Hola! Soy Enri 👗 la asistente de Enriqueta. ¿En qué te puedo ayudar hoy?" }
  ]);
  const [input, setInput]     = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);
  const inputRef              = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const newMsgs = [...msgs, userMsg];
    setMsgs(newMsgs);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMsgs.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      const reply = data?.content?.[0]?.text || "Ups, hubo un error. ¡Consultanos por WhatsApp! 💬";
      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMsgs(prev => [...prev, {
        role: "assistant",
        content: "Tuve un problema de conexión 😅 ¡Podés consultarnos directamente por WhatsApp!"
      }]);
    } finally {
      setLoading(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const suggestions = [
    "¿Qué novedades tienen?",
    "¿Tienen talles grandes?",
    "¿Cómo son los envíos?",
    "Ver ropa de niños",
  ];

  return (
    <>
      <style>{`
        /* ── CHATBOT ── */
        .cb-wrap{position:fixed;bottom:7rem;right:2rem;z-index:149;display:flex;flex-direction:column;align-items:flex-end;gap:.7rem}
        .cb-toggle{background:linear-gradient(135deg,#C2405F,#8C2040);border:none;border-radius:50%;width:58px;height:58px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 18px rgba(194,64,95,.5);transition:all .25s;font-size:1.6rem;position:relative}
        .cb-toggle:hover{transform:scale(1.1);box-shadow:0 6px 24px rgba(194,64,95,.65)}
        .cb-toggle-label{background:#fff;color:#2C1810;padding:.48rem .9rem;border-radius:18px 18px 4px 18px;font-size:.78rem;font-family:'Lato',sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.13);white-space:nowrap;opacity:0;transform:translateX(8px);transition:all .22s;pointer-events:none;border:1px solid #F0D8DC}
        .cb-wrap:hover .cb-toggle-label{opacity:1;transform:translateX(0)}
        .cb-notif{position:absolute;top:-2px;right:-2px;background:#25D366;width:14px;height:14px;border-radius:50%;border:2px solid white}

        /* panel */
        .cb-panel{
          position:fixed;bottom:7rem;right:2rem;
          width:340px;height:500px;
          background:#fff;border-radius:20px;
          box-shadow:0 8px 40px rgba(44,24,16,.18);
          display:flex;flex-direction:column;overflow:hidden;
          animation:cbslide .22s ease;
          z-index:149;
        }
        @keyframes cbslide{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}

        .cb-head{
          background:linear-gradient(135deg,#2C1810,#5C3020);
          padding:1rem 1.1rem;display:flex;align-items:center;gap:.7rem
        }
        .cb-avatar{
          width:38px;height:38px;border-radius:50%;
          background:linear-gradient(135deg,#C2405F,#E8A0B5);
          display:flex;align-items:center;justify-content:center;
          font-size:1.2rem;flex-shrink:0;border:2px solid rgba(255,255,255,.2)
        }
        .cb-head-info{flex:1}
        .cb-head-name{font-family:'Great Vibes',cursive;font-size:1.3rem;color:#E8C4A0;line-height:1}
        .cb-head-status{font-size:.68rem;color:#A09070;letter-spacing:.5px;display:flex;align-items:center;gap:.3rem}
        .cb-online{width:6px;height:6px;background:#25D366;border-radius:50%;flex-shrink:0}
        .cb-close{background:transparent;border:none;color:#806050;cursor:pointer;font-size:1.1rem;padding:.2rem;transition:color .2s;line-height:1}
        .cb-close:hover{color:#E8C4A0}

        /* messages */
        .cb-msgs{flex:1;overflow-y:auto;padding:.9rem;display:flex;flex-direction:column;gap:.6rem;background:#FFF8F5}
        .cb-msgs::-webkit-scrollbar{width:4px}
        .cb-msgs::-webkit-scrollbar-thumb{background:#E0C8C0;border-radius:2px}

        .cb-msg{max-width:82%;display:flex;flex-direction:column;gap:.15rem}
        .cb-msg.user{align-self:flex-end;align-items:flex-end}
        .cb-msg.assistant{align-self:flex-start;align-items:flex-start}

        .cb-bubble{
          padding:.6rem .85rem;border-radius:16px;font-size:.82rem;
          line-height:1.55;font-family:'Lato',sans-serif;
          word-break:break-word;white-space:pre-wrap;
        }
        .cb-msg.user .cb-bubble{
          background:linear-gradient(135deg,#C2405F,#A03050);
          color:#fff;border-bottom-right-radius:4px;
        }
        .cb-msg.assistant .cb-bubble{
          background:#fff;color:#2C1810;
          border:1px solid #F0E0D8;border-bottom-left-radius:4px;
          box-shadow:0 1px 6px rgba(44,24,16,.06)
        }
        .cb-time{font-size:.62rem;color:#C0A090;padding:0 .3rem}

        /* typing */
        .cb-typing{align-self:flex-start}
        .cb-typing .cb-bubble{padding:0;background:#fff;border:1px solid #F0E0D8}
        @keyframes dotbounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}

        /* suggestions */
        .cb-sugg{display:flex;gap:.4rem;flex-wrap:wrap;padding:.5rem .9rem .3rem}
        .cb-sugg-btn{background:transparent;border:1px solid #E0C0C8;color:#C2405F;border-radius:14px;padding:.3rem .75rem;font-size:.72rem;cursor:pointer;font-family:'Lato',sans-serif;transition:all .18s;white-space:nowrap}
        .cb-sugg-btn:hover{background:var(--rose,#C2405F);color:#fff;border-color:var(--rose,#C2405F)}

        /* input */
        .cb-input-row{
          display:flex;align-items:flex-end;gap:.5rem;
          padding:.8rem .9rem;border-top:1px solid #F0E4E0;background:#fff
        }
        .cb-input{
          flex:1;border:1.5px solid #E8D0C8;border-radius:14px;
          padding:.55rem .8rem;font-size:.82rem;font-family:'Lato',sans-serif;
          color:#2C1810;background:#FFF8F5;resize:none;outline:none;
          transition:border-color .2s;max-height:80px;overflow-y:auto;
          line-height:1.4;
        }
        .cb-input:focus{border-color:#C2405F}
        .cb-input::placeholder{color:#C0A090}
        .cb-send{
          background:linear-gradient(135deg,#C2405F,#A03050);
          border:none;border-radius:50%;width:36px;height:36px;flex-shrink:0;
          display:flex;align-items:center;justify-content:center;
          cursor:pointer;transition:all .2s;color:#fff;font-size:1rem
        }
        .cb-send:hover{transform:scale(1.08);box-shadow:0 3px 12px rgba(194,64,95,.4)}
        .cb-send:disabled{opacity:.4;cursor:not-allowed;transform:none}

        @media(max-width:768px){
          .cb-panel{right:.8rem;bottom:5.5rem;width:calc(100vw - 1.6rem);height:460px}
          .cb-wrap{right:.8rem;bottom:1rem}
        }
      `}</style>

      {/* ── TOGGLE BUTTON ── */}
      {!open && (
        <div className="cb-wrap">
          <div className="cb-toggle-label">🤖 Chateá con Enri</div>
          <button className="cb-toggle" onClick={() => setOpen(true)} aria-label="Abrir chat">
            <span className="cb-notif" />
            ✨
          </button>
        </div>
      )}

      {/* ── CHAT PANEL ── */}
      {open && (
        <div className="cb-panel">
          {/* Header */}
          <div className="cb-head">
            <div className="cb-avatar">👗</div>
            <div className="cb-head-info">
              <div className="cb-head-name">Enri</div>
              <div className="cb-head-status">
                <span className="cb-online" />
                Asistente de Enriqueta · En línea
              </div>
            </div>
            <button className="cb-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          {/* Messages */}
          <div className="cb-msgs">
            {msgs.map((m, i) => (
              <div key={i} className={`cb-msg ${m.role}`}>
                <div className="cb-bubble">{m.content}</div>
                <div className="cb-time">
                  {new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            ))}
            {loading && (
              <div className="cb-msg assistant cb-typing">
                <div className="cb-bubble"><TypingDots /></div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Suggestions (solo al inicio) */}
          {msgs.length <= 1 && (
            <div className="cb-sugg">
              {suggestions.map(s => (
                <button
                  key={s}
                  className="cb-sugg-btn"
                  onClick={() => { setInput(s); setTimeout(send, 50); }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="cb-input-row">
            <textarea
              ref={inputRef}
              className="cb-input"
              placeholder="Escribí tu consulta..."
              value={input}
              rows={1}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
            />
            <button className="cb-send" onClick={send} disabled={!input.trim() || loading}>
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
