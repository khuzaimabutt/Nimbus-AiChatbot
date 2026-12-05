import { useCallback, useEffect, useRef, useState } from "react";
import ChatBot from "./components/ChatBot.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import * as Icon from "./components/Icons.jsx";
import { prefersReduced, useInView } from "./motion.js";
import { ENTRIES } from "../../lib/entries.js";

const openChat = () => window.dispatchEvent(new Event("nimbus:open"));

const STEPS = [
  { n: "01", t: "Write down what you know", d: "Prices, policies, hours, integrations. One file holds the facts your assistant is allowed to use." },
  { n: "02", t: "The assistant answers from it", d: "Replies stay short and grounded. When it does not know, it says so and offers a human follow-up." },
  { n: "03", t: "Leads land in your inbox", d: "Emails shared in chat, or through the lead form, are stored with the full conversation." },
];

const FEATURES = [
  { i: Icon.Shield, t: "Grounded answers", d: "The prompt restricts the model to your facts, so it does not invent prices or policies." },
  { i: Icon.Mail, t: "Lead capture", d: "Detects emails mid-chat and offers a form when a person is needed." },
  { i: Icon.Database, t: "Every chat stored", d: "Conversations and leads are saved to Supabase, or kept in memory for local runs." },
  { i: Icon.Plug, t: "Bring your own model", d: "Any OpenAI-compatible endpoint. Change provider and model with environment variables only." },
  { i: Icon.Window, t: "Three sizes", d: "Corner bubble, side panel, or full screen, with keyboard and screen reader support." },
  { i: Icon.Layers, t: "Plain stack", d: "React, Node and Postgres. Nothing exotic to host or maintain." },
];

const WIDGET_SIZES = ["Bubble", "Panel", "Full screen"];
const SNIPPET = `<script src="https://nimbus-ai-chatbot.vercel.app/embed.js" async></script>`;
const CHIP_IDS = ["plan-pro", "trial", "refunds"];
const CHIPS = CHIP_IDS.map((id) => ENTRIES.find((e) => e.id === id)?.question).filter(Boolean);
const TILES = [
  { n: ENTRIES.length, l: "knowledge entries", d: "Every answer comes from one of them.", c: "ember" },
  { n: WIDGET_SIZES.length, l: "widget sizes", d: WIDGET_SIZES.join(", ").toLowerCase() + ".", c: "night" },
  { n: (SNIPPET.match(/<script/g) || []).length, l: "script tag to install", d: "Paste it before the closing body tag.", c: "sky" },
];

const askHero = (text) => window.dispatchEvent(new CustomEvent("nimbus:ask", { detail: text }));
function tryHero() {
  const el = document.getElementById("hero-chat");
  el?.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "center" });
  setTimeout(() => el?.querySelector(".cb-text")?.focus({ preventScroll: true }), 350);
}

function Landing({ heroSeen }) {
  const heroRef = useRef(null);
  useEffect(() => {
    const el = heroRef.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([e]) => heroSeen(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => { io.disconnect(); heroSeen(false); };
  }, [heroSeen]);
  const [stepsRef, stepsIn] = useInView(0.2);
  const [bentoRef, bentoIn] = useInView(0.15);
  const [sizesRef, sizesIn] = useInView(0.4);
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="pill"><span aria-hidden="true" /> Demo product</p>
            <h1>Customer support that answers from <em>your</em> facts.</h1>
            <p className="lede">
              Nimbus is an embeddable AI chat assistant. It handles the routine questions, collects the
              leads, and stores every conversation, with a widget that stays out of the way until it is needed.
            </p>
            <div className="hero-chips" role="group" aria-label="Ask a sample question">
              <span className="hero-chips-h">Tap to ask</span>
              {CHIPS.map((q) => (
                <button key={q} type="button" className="hero-chip" onClick={() => askHero(q)}>{q}</button>
              ))}
            </div>
            <div className="cta-row">
              <button className="btn primary lg" onClick={tryHero}>
                <Icon.Chat width={20} height={20} /> Try the assistant
              </button>
              <a className="btn ghost" href="#how">How it works</a>
            </div>
            <p className="stack-note">React, Node, Supabase, any OpenAI-compatible model.</p>
          </div>
          <div id="hero-chat" className="hero-chat" ref={heroRef}>
            <ChatBot inline />
          </div>
        </div>
      </section>

      <section className="proof" aria-label="By the numbers">
        <ul className="wrap proof-grid">
          {TILES.map((t) => (
            <li key={t.l} className={`tile ${t.c}`}>
              <b>{t.n}</b>
              <span>{t.l}</span>
              <p>{t.d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" id="how" aria-labelledby="how-h">
        <div className="wrap">
          <p className="eyebrow">How it works</p>
          <h2 id="how-h">Three steps, one source of truth</h2>
          <ol className={`steps reveal${stepsIn ? " in" : ""}`} ref={stepsRef}>
            {STEPS.map((s, n) => (
              <li key={s.n} style={{ "--i": n }}>
                <span className="step-n">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section tint" id="features" aria-labelledby="feat-h">
        <div className="wrap">
          <p className="eyebrow">What is in it</p>
          <h2 id="feat-h">Built for the unglamorous parts of support</h2>
          <ul className={`bento reveal${bentoIn ? " in" : ""}`} ref={bentoRef}>
            {FEATURES.map(({ i: Ico, t, d, wide }, n) => (
              <li key={t} className={wide ? "wide" : ""} style={{ "--i": n }}>
                <span className="b-ico"><Ico width={20} height={20} /></span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="widget" aria-labelledby="w-h">
        <div className="wrap sizes">
          <div>
            <p className="eyebrow">The widget</p>
            <h2 id="w-h">One widget, three sizes</h2>
            <p className="lede-sm">
              Visitors can park it as a bubble, work in a side panel, or open it full screen. Focus moves
              into the chat when it opens and returns to the bubble when it closes. Escape closes it.
            </p>
            <button className="btn primary" onClick={openChat}>Open it now</button>
          </div>
          <div className={`size-demo${sizesIn ? " in" : ""}`} ref={sizesRef} aria-hidden="true">
            <div className="sd-col"><div className="sd s1"><i /></div><span>Bubble</span></div>
            <div className="sd-col"><div className="sd s2"><i /><i /><i /></div><span>Panel</span></div>
            <div className="sd-col grow"><div className="sd s3"><i /><i /><i /><i /><i /></div><span>Full screen</span></div>
          </div>
        </div>
      </section>

      <section className="section" id="install" aria-labelledby="ins-h">
        <div className="wrap install">
          <div>
            <p className="eyebrow">Install</p>
            <h2 id="ins-h">One script tag. Any site.</h2>
            <p className="lede-sm">
              Paste this before the closing body tag of your site. It adds a chat button in the corner and opens
              the assistant in its own frame, so your site's styles and scripts cannot break it.
            </p>
          </div>
          <div className="install-code">
            <div className="install-code-top">index.html</div>
            <pre><code>{SNIPPET}</code></pre>
          </div>
        </div>
      </section>

      <section className="section tint" aria-labelledby="notes-h">
        <div className="wrap notes">
          <h2 id="notes-h">Build notes</h2>
          <div className="notes-grid">
            <div>
              <h3>The problem</h3>
              <p>A support chat that invents a policy costs trust and money. Small teams need answers they can stand behind.</p>
            </div>
            <div>
              <h3>The approach</h3>
              <p>Each question is matched to one knowledge entry. Below the match bar, nothing is answered and the question goes to the team. The model only ever sees the entry it was given.</p>
            </div>
            <div>
              <h3>What it does</h3>
              <ul>
                <li>Answers from entries, with the source shown on each reply</li>
                <li>Captures leads and stores every conversation</li>
                <li>Lists unanswered questions for the owner</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section closing" aria-labelledby="c-h">
        <div className="wrap">
          <h2 id="c-h">Ask it something.</h2>
          <p className="lede-sm">
            The demo assistant is loaded with facts about a fictional project management company, so you
            can see grounded answers. Swap one file for your own business.
          </p>
          <button className="btn primary" onClick={openChat}>Start a conversation</button>
        </div>
      </section>
    </main>
  );
}

// The widget alone, opened, for the embed.js frame (App.jsx ?embed=1).
function EmbedChat() {
  useEffect(() => {
    window.dispatchEvent(new Event("nimbus:open"));
  }, []);
  return (
    <div className="embed-root">
      <ChatBot />
    </div>
  );
}

export default function App() {
  const embed = new URLSearchParams(location.search).has("embed");
  const [heroOn, setHeroOn] = useState(false);
  const heroSeen = useCallback((v) => setHeroOn(v), []);
  const [view, setView] = useState(() => (location.hash === "#admin" ? "admin" : "site"));

  useEffect(() => {
    const sync = () => setView(location.hash === "#admin" ? "admin" : "site");
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function go(v) {
    setView(v);
    if (v === "admin") history.replaceState(null, "", "#admin");
    else history.replaceState(null, "", location.pathname);
    window.scrollTo(0, 0);
  }

  if (embed) return <EmbedChat />;

  return (
    <div className="page">
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav">
        <div className="wrap nav-in">
          <a className="brand" href="/" onClick={(e) => { e.preventDefault(); go("site"); }} aria-label="Nimbus home">
            <Icon.Logo /> <span>Nimbus</span>
          </a>
          <nav className="nav-links" aria-label="Primary">
            {view === "site" && (
              <>
                <a href="#how">How it works</a>
                <a href="#features">Features</a>
                <a href="#widget">Widget</a>
              </>
            )}
            <button
              className={`admin-toggle ${view === "admin" ? "on" : ""}`}
              onClick={() => go(view === "admin" ? "site" : "admin")}
            >
              {view === "admin" ? "Back to site" : "See the owner's view"}
            </button>
          </nav>
        </div>
      </header>

      {view === "admin" ? <AdminPanel /> : <Landing heroSeen={heroSeen} />}

      <footer className="foot">
        <div className="wrap">
          <span>Nimbus is a portfolio demo. The sample company and its prices are fictional.</span>
        </div>
      </footer>

      <ChatBot hideFab={view === "site" && heroOn} />
    </div>
  );
}
