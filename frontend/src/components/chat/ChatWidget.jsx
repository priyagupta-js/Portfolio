"use client";
// Chat in the hero's right column. Three states, same as the prototype:
//   docked   – sits in the hero
//   floating – fixed panel next to the draggable bubble
//   hidden   – only the bubble is shown
// While the chat is not docked, the hero shows the "Recently shipped" card.
// The bubble also appears when the docked chat scrolls out of view.
//
// Answers are pre-defined (data/chat.js) until the FastAPI chat is connected.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { CHAT_GREETING, CHAT_NOTE, CHAT_QA, findAnswer } from "@/data/chat";
import ShippedCard from "./ShippedCard";
import ChatPanel from "./ChatPanel";

const BUBBLE = 60; // bubble size in px

export default function ChatWidget() {
  const [chatState, setChatState] = useState("docked");
  const [heroVisible, setHeroVisible] = useState(true);
  const [bubbleLeft, setBubbleLeft] = useState(false); // bubble on the left half → hint on its right
  const [dragging, setDragging] = useState(false);
  const [messages, setMessages] = useState([{ id: 0, who: "bot", text: CHAT_GREETING }]);
  const [used, setUsed] = useState([]);

  const heroRightRef = useRef(null);
  const chatRef = useRef(null);
  const bubbleRef = useRef(null);
  const inputRef = useRef(null);
  const pos = useRef(null); // bubble top-left { x, y }
  const drag = useRef(null);
  const nextId = useRef(1);

  const showBubble = chatState !== "docked" || !heroVisible;

  // ---------- Positioning (direct DOM writes, so dragging stays smooth) ----------
  const clamp = (p) => ({
    x: Math.min(Math.max(12, p.x), window.innerWidth - 72),
    y: Math.min(Math.max(84, p.y), window.innerHeight - 72),
  });

  const placeBubble = useCallback(() => {
    pos.current = clamp(pos.current || { x: window.innerWidth - BUBBLE - 24, y: window.innerHeight - BUBBLE - 24 });
    const b = bubbleRef.current;
    b.style.left = `${pos.current.x}px`;
    b.style.top = `${pos.current.y}px`;
    setBubbleLeft(pos.current.x < window.innerWidth / 2);
  }, []);

  // Floating panel opens above/below and left/right of the bubble, kept on screen.
  const placePanel = useCallback(() => {
    const chat = chatRef.current, p = pos.current, gap = 12;
    const w = chat.offsetWidth, h = chat.offsetHeight;
    let x = p.x < window.innerWidth / 2 ? p.x : p.x + BUBBLE - w;
    let y = p.y > window.innerHeight / 2 ? p.y - h - gap : p.y + BUBBLE + gap;
    x = Math.min(Math.max(12, x), window.innerWidth - w - 12);
    y = Math.min(Math.max(80, y), window.innerHeight - h - 12);
    chat.style.left = `${x}px`;
    chat.style.top = `${y}px`;
  }, []);

  // Re-position whenever the state changes (runs before paint, so no jump).
  useLayoutEffect(() => {
    if (chatState !== "floating") { chatRef.current.style.left = ""; chatRef.current.style.top = ""; }
    if (showBubble) placeBubble();
    if (chatState === "floating") placePanel();
  }, [chatState, showBubble, placeBubble, placePanel]);

  // Hero visible? (shows the bubble when the docked chat scrolls away)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0.15 });
    obs.observe(heroRightRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (!showBubble) return;
      placeBubble();
      if (chatState === "floating") placePanel();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [showBubble, chatState, placeBubble, placePanel]);

  const toggleFloating = (focus) => {
    setChatState((s) => (s === "floating" ? "hidden" : "floating"));
    if (focus) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 0);
  };

  // ---------- Bubble drag (mouse, touch and pen) ----------
  const onPointerDown = (e) => {
    bubbleRef.current.setPointerCapture(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.current.x, oy: pos.current.y, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 5) { d.moved = true; setDragging(true); }
    if (d.moved) {
      pos.current = clamp({ x: d.ox + dx, y: d.oy + dy });
      placeBubble();
      if (chatState === "floating") placePanel();
    }
  };
  const onPointerUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    setDragging(false);
    if (!d.moved) toggleFloating(true); // a tap, not a drag
  };
  // Keyboard: arrow keys move the bubble; Enter/Space toggles (click with detail 0).
  const onKeyDown = (e) => {
    const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (!step) return;
    e.preventDefault();
    pos.current = clamp({ x: pos.current.x + step[0], y: pos.current.y + step[1] });
    placeBubble();
    if (chatState === "floating") placePanel();
  };
  const onClick = (e) => { if (e.detail === 0) toggleFloating(false); };

  // ---------- Questions and answers ----------
  const ask = (text) => {
    const hit = findAnswer(text);
    if (hit && !used.includes(hit.q)) setUsed((u) => [...u, hit.q]);

    const meId = nextId.current++, botId = nextId.current++;
    setMessages((m) => [...m, { id: meId, who: "me", text }, { id: botId, who: "bot", typing: true }]);

    // Short "typing…" pause, then the answer (or a friendly fallback).
    setTimeout(() => {
      setMessages((m) => m.map((msg) =>
        msg.id !== botId ? msg
          : hit ? { id: botId, who: "bot", text: hit.a, sources: hit.sources }
          : { id: botId, who: "bot", fallback: true },
      ));
    }, 700);
  };

  const suggestions = CHAT_QA.filter((x) => !used.includes(x.q)).map((x) => x.q);

  return (
    <>
      <div className="hero-right" ref={heroRightRef} data-chat={chatState === "docked" ? "docked" : "away"}>
        <ShippedCard onOpenChat={() => setChatState("floating")} />
        <ChatPanel
          ref={chatRef}
          inputRef={inputRef}
          state={chatState}
          messages={messages}
          suggestions={suggestions}
          note={CHAT_NOTE}
          onAsk={ask}
          onMinimise={() => setChatState("hidden")}
        />
      </div>

      <button
        ref={bubbleRef}
        className={["bubble", showBubble && "show", bubbleLeft && "left", dragging && "dragging"].filter(Boolean).join(" ")}
        aria-label="Open chat. Drag to move."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onKeyDown={onKeyDown}
        onClick={onClick}
      >
        <MessageCircle aria-hidden="true" />
        <span className="hint">Ask about my work</span>
      </button>
    </>
  );
}
