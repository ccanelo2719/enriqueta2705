import { useState } from "react";
import { PRODUCTS } from "./data/products";
import Chatbot from "./Chatbot";

const fmt = (n) => `$${n.toLocaleString("es-AR")}`;

/* ─────────────────────────────────────────────
   PRODUCT CARD
───────────────────────────────────────────── */
function ProductCard({ product, onAdd, isWished, onToggleWish }) {
  return (
    <div className="card">
      <div
        className="card-img"
        style={{ background: `linear-gradient(135deg,${product.bgFrom},${product.bgTo})` }}
      >
        {product.badge && <span className="badge">{product.badge}</span>}
        <button
          className="wish-btn"
          onClick={() => onToggleWish(product.id)}
          aria-label="Favorito"
        >
          {isWished ? "❤️" : "🤍"}
        </button>
        <span style={{ fontSize: "4.8rem" }}>{product.icon}</span>
      </div>

      <div className="card-body">
        <div className="card-name">{product.name}</div>
        <div className="card-desc">{product.desc}</div>

        <div className="stars-row">
          <span className="stars">
            {"★".repeat(Math.round(product.rating))}
            {"☆".repeat(5 - Math.round(product.rating))}
          </span>
          <span className="rcnt">({product.reviews} reseñas)</span>
        </div>

        <div className="sizes">
          {product.sizes.slice(0, 5).map((s) => (
            <span className="sz" key={s}>{s}</span>
          ))}
          {product.sizes.length > 5 && (
            <span className="sz">+{product.sizes.length - 5}</span>
          )}
        </div>

        <div className="card-foot">
          <div className="price">{fmt(product.price)}</div>
          <button className="add-btn" onClick={() => onAdd(product)}>
            + Agregar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   CART PANEL
───────────────────────────────────────────── */
function CartPanel({ cart, onClose, onUpdateQty, cartTotal }) {
  return (
    <div className="overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel">
        <div className="c-hdr">
          <div className="c-title">Mi Carrito</div>
          <button className="x-btn" onClick={onClose}>✕</button>
        </div>

        <div className="c-items">
          {cart.length === 0 ? (
            <div className="empty-c">
              <span className="empty-ico">🛍️</span>
              <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem" }}>
                Tu carrito está vacío
              </div>
              <div style={{ fontSize: ".8rem", color: "#C0A090" }}>
                ¡Agregá tus prendas favoritas!
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div className="c-item" key={item.id}>
                <div
                  className="c-img"
                  style={{ background: `linear-gradient(135deg,${item.bgFrom},${item.bgTo})` }}
                >
                  {item.icon}
                </div>
                <div className="c-info">
                  <div className="c-name">{item.name}</div>
                  <div className="c-price">{fmt(item.price)} c/u</div>
                  <div className="qty-row">
                    <button className="qb" onClick={() => onUpdateQty(item.id, -1)}>−</button>
                    <span className="qn">{item.qty}</span>
                    <button className="qb" onClick={() => onUpdateQty(item.id, 1)}>+</button>
                  </div>
                </div>
                <div className="c-sub">{fmt(item.price * item.qty)}</div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="c-foot">
            <div className="total-row">
              <span className="total-lbl">Total del pedido</span>
              <span className="total-amt">{fmt(cartTotal)}</span>
            </div>
            <button className="ck-btn">Finalizar Compra</button>
            <button
              className="wa-btn"
              onClick={() => {
                const msg = cart
                  .map((i) => `• ${i.name} x${i.qty} = ${fmt(i.price * i.qty)}`)
                  .join("%0A");
                window.open(
                  `https://wa.me/?text=Hola! Quiero hacer el siguiente pedido:%0A${msg}%0A%0ATotal: ${fmt(cartTotal)}`,
                  "_blank"
                );
              }}
            >
              💬 Consultar por WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   APP PRINCIPAL
───────────────────────────────────────────── */
export default function App() {
  const [cart, setCart]         = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [filter, setFilter]     = useState("todos");
  const [wishlist, setWishlist] = useState([]);
  const [toast, setToast]       = useState(null);

  const visible   = filter === "todos" ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const addCart = (p) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.id === p.id);
      return ex
        ? prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { ...p, qty: 1 }];
    });
    setToast(p.name);
    setTimeout(() => setToast(null), 2200);
  };

  const updQty = (id, d) =>
    setCart((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + d) } : i))
          .filter((i) => i.qty > 0)
    );

  const toggleWish = (id) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

  const scrollTo = (id, cat) => {
    if (cat) setFilter(cat);
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;700&display=swap');
        :root{
          --rose:#C2405F; --rose-dark:#A0304F; --rose-pale:#FBF0F3;
          --brown:#2C1810; --brown-mid:#5C3020; --brown-light:#8C6050;
          --gold:#C4994A; --cream:#FFF8F5; --cream-dark:#F5ECE5;
        }

        /* ── HEADER ── */
        .hdr{background:var(--brown);padding:0 2.5rem;display:flex;align-items:center;justify-content:space-between;height:74px;position:sticky;top:0;z-index:100;box-shadow:0 2px 20px rgba(0,0,0,.4)}
        .logo-wrap{line-height:1;cursor:pointer}
        .logo-name{font-family:'Great Vibes',cursive;font-size:2.5rem;color:#E8C4A0}
        .logo-sub{font-size:.58rem;color:#806050;letter-spacing:3px;text-transform:uppercase;text-align:center}
        .nav{display:flex;gap:1.8rem}
        .nav a{color:#C0A888;text-decoration:none;font-size:.78rem;letter-spacing:1.5px;text-transform:uppercase;transition:color .2s;cursor:pointer}
        .nav a:hover{color:#E8C4A0}
        .cart-btn{background:var(--rose);border:none;color:#fff;padding:.5rem 1.2rem;border-radius:24px;cursor:pointer;display:flex;align-items:center;gap:.45rem;font-size:.82rem;font-family:'Lato',sans-serif;transition:background .2s;letter-spacing:.5px}
        .cart-btn:hover{background:var(--rose-dark)}
        .cbadge{background:#E8C4A0;color:var(--brown);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:700}

        /* ── HERO ── */
        .hero{background:linear-gradient(150deg,#1C100A 0%,#3C2015 45%,#6C3828 100%);padding:6rem 2rem 5.5rem;text-align:center;position:relative;overflow:hidden}
        .hero::before{content:'';position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.04) 1px,transparent 1px);background-size:28px 28px}
        .hero-script{font-family:'Great Vibes',cursive;font-size:5rem;color:#E8C4A0;position:relative;line-height:1.1;margin-bottom:.5rem}
        .hero-tag{font-family:'Lato',sans-serif;font-size:.75rem;color:#A08070;letter-spacing:4px;text-transform:uppercase;position:relative;margin-bottom:1.5rem}
        .hero-sep{width:80px;height:1px;background:linear-gradient(90deg,transparent,var(--gold),transparent);margin:.8rem auto 1.5rem;position:relative}
        .hero-p{color:#9C8070;font-size:.94rem;line-height:1.9;max-width:420px;margin:0 auto 2.8rem;position:relative}
        .hero-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;position:relative}
        .btn-p{background:var(--rose);color:#fff;border:none;padding:.85rem 2rem;border-radius:32px;font-family:'Lato',sans-serif;font-size:.88rem;letter-spacing:1px;cursor:pointer;transition:all .2s}
        .btn-p:hover{background:var(--rose-dark);transform:translateY(-2px)}
        .btn-o{background:transparent;color:#E8C4A0;border:1.5px solid rgba(232,196,160,.5);padding:.85rem 2rem;border-radius:32px;font-family:'Lato',sans-serif;font-size:.88rem;letter-spacing:1px;cursor:pointer;transition:all .2s}
        .btn-o:hover{border-color:#E8C4A0;background:rgba(232,196,160,.08);transform:translateY(-2px)}

        /* ── FEATURES ── */
        .feats{background:linear-gradient(90deg,#1C100A,#2C1810,#1C100A);padding:1.4rem 2rem;display:flex;justify-content:center;gap:2.5rem;flex-wrap:wrap;border-top:1px solid #402010;border-bottom:1px solid #402010}
        .feat{display:flex;align-items:center;gap:.6rem;color:#C0A070;font-size:.8rem;letter-spacing:.5px}
        .feat-ico{font-size:1.1rem}

        /* ── ABOUT ── */
        .about{background:linear-gradient(90deg,var(--rose-pale),#FFF5F8,var(--rose-pale));padding:3.5rem 2rem;text-align:center;border-top:1px solid #F0D0D8;border-bottom:1px solid #F0D0D8}
        .about-script{font-family:'Great Vibes',cursive;font-size:2.2rem;color:var(--rose-dark);margin-bottom:.8rem}
        .about-p{color:var(--brown-light);font-size:.9rem;line-height:1.9;max-width:580px;margin:0 auto}
        .about-p em{font-family:'Playfair Display',serif;font-style:italic;color:var(--brown-mid)}

        /* ── SECTION ── */
        .sec{max-width:1280px;margin:0 auto;padding:1rem 2rem 3.5rem}
        .orn{display:flex;align-items:center;gap:.8rem;justify-content:center;margin:2.5rem 0 1.5rem}
        .orn-line{height:1px;width:80px;background:linear-gradient(90deg,transparent,var(--rose))}
        .orn-line.r{background:linear-gradient(90deg,var(--rose),transparent)}
        .orn-dot{width:6px;height:6px;background:var(--rose);transform:rotate(45deg);flex-shrink:0}
        .sec-title{font-family:'Playfair Display',serif;font-size:2rem;color:var(--brown);text-align:center;margin-bottom:.4rem}
        .sec-sub{text-align:center;color:var(--brown-light);font-size:.85rem;margin-bottom:2rem;letter-spacing:1px}

        /* ── TABS ── */
        .tabs{display:flex;gap:.7rem;justify-content:center;margin-bottom:2.5rem;flex-wrap:wrap}
        .tab{padding:.55rem 1.8rem;border-radius:24px;border:1.5px solid #D0A090;background:transparent;color:var(--brown-light);font-family:'Lato',sans-serif;font-size:.8rem;letter-spacing:1px;cursor:pointer;transition:all .2s;text-transform:uppercase}
        .tab:hover{border-color:var(--rose);color:var(--rose)}
        .tab.on{background:var(--rose);border-color:var(--rose);color:#fff}

        /* ── GRID ── */
        .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.5rem}

        /* ── CARD ── */
        .card{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 2px 14px rgba(44,24,16,.07);transition:all .28s}
        .card:hover{transform:translateY(-5px);box-shadow:0 10px 28px rgba(44,24,16,.14)}
        .card-img{height:200px;display:flex;align-items:center;justify-content:center;position:relative}
        .badge{position:absolute;top:11px;left:11px;background:var(--rose);color:#fff;font-size:.67rem;padding:3px 10px;border-radius:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase}
        .wish-btn{position:absolute;top:10px;right:10px;background:rgba(255,255,255,.85);border:none;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1rem;transition:transform .2s;backdrop-filter:blur(4px)}
        .wish-btn:hover{transform:scale(1.15)}
        .card-body{padding:1rem 1.2rem 1.2rem}
        .card-name{font-family:'Playfair Display',serif;font-size:1.02rem;color:var(--brown);margin-bottom:.3rem}
        .card-desc{font-size:.76rem;color:var(--brown-light);line-height:1.55;margin-bottom:.6rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        .stars-row{display:flex;align-items:center;gap:.3rem;margin-bottom:.55rem}
        .stars{color:var(--gold);font-size:.76rem}
        .rcnt{font-size:.72rem;color:var(--brown-light)}
        .sizes{display:flex;gap:.28rem;margin-bottom:.85rem;flex-wrap:wrap}
        .sz{border:1px solid #E0C8C0;color:var(--brown-light);border-radius:4px;padding:1px 6px;font-size:.65rem;letter-spacing:.4px}
        .card-foot{display:flex;align-items:center;justify-content:space-between}
        .price{font-family:'Playfair Display',serif;font-size:1.28rem;color:var(--rose);font-weight:700}
        .add-btn{background:var(--brown);color:#E8C4A0;border:none;padding:.5rem 1rem;border-radius:24px;font-size:.78rem;font-family:'Lato',sans-serif;cursor:pointer;transition:all .2s;letter-spacing:.4px}
        .add-btn:hover{background:var(--rose);transform:scale(1.04)}

        /* ── CART OVERLAY ── */
        .overlay{position:fixed;inset:0;background:rgba(20,8,4,.55);z-index:200;display:flex;justify-content:flex-end}
        .panel{background:#fff;width:390px;max-width:100vw;height:100%;display:flex;flex-direction:column;overflow:hidden;box-shadow:-4px 0 24px rgba(0,0,0,.2)}
        .c-hdr{background:var(--brown);padding:1.5rem;display:flex;align-items:center;justify-content:space-between}
        .c-title{font-family:'Great Vibes',cursive;font-size:2rem;color:#E8C4A0}
        .x-btn{background:transparent;border:1px solid #504030;color:#D0B890;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1rem;transition:background .2s}
        .x-btn:hover{background:rgba(255,255,255,.12)}
        .c-items{flex:1;overflow-y:auto;padding:1rem}
        .c-item{display:flex;align-items:center;gap:.9rem;padding:.9rem 1rem;border-radius:12px;border:1px solid #F0E0D8;margin-bottom:.7rem;background:var(--cream)}
        .c-img{width:54px;height:54px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;flex-shrink:0}
        .c-info{flex:1}
        .c-name{font-family:'Playfair Display',serif;font-size:.9rem;color:var(--brown);margin-bottom:.15rem}
        .c-price{color:var(--rose);font-size:.82rem;font-weight:700}
        .qty-row{display:flex;align-items:center;gap:.35rem;margin-top:.35rem}
        .qb{background:#F0E0D8;border:none;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:.9rem;transition:all .2s}
        .qb:hover{background:var(--rose);color:#fff}
        .qn{font-size:.9rem;font-weight:700;min-width:20px;text-align:center}
        .c-sub{font-weight:700;color:var(--rose);font-size:.9rem;white-space:nowrap}
        .c-foot{padding:1.4rem;border-top:1px solid #F0E0D8;background:var(--cream-dark)}
        .total-row{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:1rem}
        .total-lbl{font-family:'Playfair Display',serif;font-size:1rem;color:var(--brown-mid)}
        .total-amt{font-family:'Playfair Display',serif;font-size:1.5rem;color:var(--rose);font-weight:700}
        .ck-btn{width:100%;background:var(--rose);color:#fff;border:none;padding:1rem;border-radius:32px;font-family:'Lato',sans-serif;font-size:.88rem;letter-spacing:1px;text-transform:uppercase;cursor:pointer;transition:background .2s;margin-bottom:.7rem}
        .ck-btn:hover{background:var(--rose-dark)}
        .wa-btn{width:100%;background:#25D366;color:#fff;border:none;padding:.9rem;border-radius:32px;font-family:'Lato',sans-serif;font-size:.82rem;cursor:pointer;transition:background .2s;display:flex;align-items:center;justify-content:center;gap:.45rem}
        .wa-btn:hover{background:#1AAB52}
        .empty-c{display:flex;flex-direction:column;align-items:center;justify-content:center;height:220px;color:#B09080;gap:.8rem;text-align:center}
        .empty-ico{font-size:3rem}

        /* ── TOAST ── */
        .toast{position:fixed;bottom:2rem;left:50%;transform:translateX(-50%);background:var(--brown);color:#E8C4A0;padding:.7rem 1.6rem;border-radius:24px;font-size:.82rem;z-index:300;box-shadow:0 4px 22px rgba(0,0,0,.25);white-space:nowrap;pointer-events:none;animation:fdin .22s ease}
        @keyframes fdin{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}

        /* ── FOOTER ── */
        .footer{background:linear-gradient(180deg,#1C1008,#0E0806);padding:3.5rem 2rem 1.8rem;text-align:center}
        .f-logo{font-family:'Great Vibes',cursive;font-size:2.8rem;color:#E8C4A0;margin-bottom:.4rem}
        .f-tag{color:#604838;font-size:.75rem;letter-spacing:2px;text-transform:uppercase;margin-bottom:2rem}
        .f-links{display:flex;gap:1.8rem;justify-content:center;margin-bottom:1.8rem;flex-wrap:wrap}
        .f-links a{color:#604838;text-decoration:none;font-size:.76rem;letter-spacing:1px;text-transform:uppercase;transition:color .2s;cursor:pointer}
        .f-links a:hover{color:#E8C4A0}
        .f-copy{color:#402820;font-size:.72rem;border-top:1px solid #201008;padding-top:1rem;margin-top:.5rem}

        /* ── WHATSAPP FLOTANTE ── */
        .wa-float{position:fixed;bottom:2rem;right:2rem;z-index:150;display:flex;flex-direction:column;align-items:flex-end;gap:.6rem}
        .wa-float-btn{background:#25D366;border:none;border-radius:50%;width:60px;height:60px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 20px rgba(37,211,102,.45);transition:all .25s;font-size:1.7rem;animation:wapulse 2.5s ease-in-out infinite}
        .wa-float-btn:hover{transform:scale(1.12);box-shadow:0 6px 28px rgba(37,211,102,.6);animation:none}
        .wa-float-bubble{background:#fff;color:#2C1810;padding:.55rem 1rem;border-radius:20px 20px 4px 20px;font-size:.8rem;font-family:'Lato',sans-serif;box-shadow:0 2px 14px rgba(0,0,0,.14);white-space:nowrap;opacity:0;transform:translateX(10px);transition:all .25s;pointer-events:none;border:1px solid #E8F5E9}
        .wa-float:hover .wa-float-bubble{opacity:1;transform:translateX(0)}
        @keyframes wapulse{0%,100%{box-shadow:0 4px 20px rgba(37,211,102,.45)}50%{box-shadow:0 4px 28px rgba(37,211,102,.75),0 0 0 8px rgba(37,211,102,.1)}}
        @media(max-width:768px){.wa-float{bottom:1.2rem;right:1.2rem}.wa-float-btn{width:52px;height:52px;font-size:1.5rem}}

        /* ── MOBILE ── */
        @media(max-width:768px){
          .nav{display:none}
          .hdr{padding:0 1.2rem}
          .hero-script{font-size:3.2rem}
          .grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:1rem}
          .card-img{height:150px}
          .panel{width:100vw}
          .feats{gap:1.2rem}
        }
      `}</style>

      {/* ── HEADER ── */}
      <header className="hdr">
        <div className="logo-wrap" onClick={() => setFilter("todos")}>
          <div className="logo-name">Enriqueta</div>
          <div className="logo-sub">Moda · Estilo · Elegancia</div>
        </div>

        <nav className="nav">
          <a onClick={() => setFilter("todos")}>Inicio</a>
          <a onClick={() => scrollTo("prods", "damas")}>Damas</a>
          <a onClick={() => scrollTo("prods", "ninos")}>Niños</a>
          <a onClick={() => scrollTo("prods", "todos")}>Novedades</a>
          <a href="https://wa.me/" target="_blank" rel="noreferrer">Contacto</a>
        </nav>

        <button className="cart-btn" onClick={() => setCartOpen(true)}>
          🛍️ Carrito
          {cartCount > 0 && <span className="cbadge">{cartCount}</span>}
        </button>
      </header>

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-script">Moda que enamora</div>
        <div className="hero-tag">Ropa de Dama y Niños · Córdoba, Argentina</div>
        <div className="hero-sep" />
        <p className="hero-p">
          Prendas con estilo, calidad y amor artesanal. Encontrá tu look perfecto para cada momento, y el de los más chicos también.
        </p>
        <div className="hero-btns">
          <button className="btn-p" onClick={() => scrollTo("prods", "damas")}>
            Ver Colección Damas
          </button>
          <button className="btn-o" onClick={() => scrollTo("prods", "ninos")}>
            Ropa de Niños ✂️
          </button>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <div className="feats">
        {[
          ["✂️", "Confección artesanal"],
          ["🚚", "Envíos a todo el país"],
          ["💳", "Hasta 12 cuotas sin interés"],
          ["↩️", "Cambios sin problema"],
        ].map(([ico, txt]) => (
          <div className="feat" key={txt}>
            <span className="feat-ico">{ico}</span>
            {txt}
          </div>
        ))}
      </div>

      {/* ── ABOUT ── */}
      <section className="about">
        <div className="about-script">Nuestra historia</div>
        <p className="about-p">
          Enriqueta nació del <em>amor por la costura y la moda femenina</em>. Cada prenda está pensada para que vos y los más pequeños de la casa se sientan únicos y especiales. Calidad, cariño y estilo en cada puntada.
        </p>
      </section>

      {/* ── PRODUCTS ── */}
      <section id="prods" className="sec">
        <div className="orn">
          <div className="orn-line" />
          <div className="orn-dot" />
          <div className="orn-dot" style={{ margin: "0 4px" }} />
          <div className="orn-dot" />
          <div className="orn-line r" />
        </div>

        <h2 className="sec-title">Nuestra Colección</h2>
        <p className="sec-sub">Prendas seleccionadas con amor para cada momento especial</p>

        <div className="tabs">
          {[
            ["todos", "✨ Todos"],
            ["damas", "👩 Damas"],
            ["ninos", "👶 Niños"],
          ].map(([k, l]) => (
            <button
              key={k}
              className={`tab ${filter === k ? "on" : ""}`}
              onClick={() => setFilter(k)}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="grid">
          {visible.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAdd={addCart}
              isWished={wishlist.includes(p.id)}
              onToggleWish={toggleWish}
            />
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="f-logo">Enriqueta</div>
        <div className="f-tag">Ropa de Dama y Niños · Hecho con amor</div>
        <div className="f-links">
          {["Inicio", "Catálogo", "Guía de Tallas", "Envíos", "Contacto", "Instagram"].map(
            (l) => <a key={l}>{l}</a>
          )}
        </div>
        <div className="f-copy">
          © 2026 Enriqueta · Todos los derechos reservados · Córdoba, Argentina
        </div>
      </footer>

      {/* ── CART ── */}
      {cartOpen && (
        <CartPanel
          cart={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={updQty}
          cartTotal={cartTotal}
        />
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className="toast">✓ "{toast}" agregado al carrito 🛍️</div>
      )}

      {/* ── CHATBOT ── */}
      <Chatbot />

      {/* ── WHATSAPP FLOTANTE ── */}
      <div className="wa-float">
        <div className="wa-float-bubble">💬 ¡Hablanos por WhatsApp!</div>
        <button
          className="wa-float-btn"
          aria-label="Contactar por WhatsApp"
          onClick={() =>
            window.open(
              "https://wa.me/5493510000000?text=Hola%20Enriqueta!%20Me%20gustar%C3%ADa%20consultar%20sobre%20sus%20productos%20%F0%9F%91%97",
              "_blank"
            )
          }
        >
          <svg viewBox="0 0 24 24" width="30" height="30" fill="white" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </button>
      </div>
    </>
  );
}
