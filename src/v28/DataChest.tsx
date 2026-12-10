// "এক বছরের ডেটা, যেন গুপ্তধনের সিন্দুক" — মিষ্টি আপুর কেক ব্যবসার ক্লাস (Mishtio).
// 9:16 reel for Facebook: laid out in 1080x1920 design units, zoomed 2x (2160x3840 composition,
// rendered at scale 0.5 to deliver 1080x1920). One narrator voice plays every part, so the talking
// bust and name tag in the speaker card show who speaks. Spoken lines are word ranges of
// src/v28/timeline.ts; the other on-screen lines (key titles, lessons, end card) are the script's.
// Every number and name on screen is an example, as the script says.
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
import React from "react";
import { Audio } from "@remotion/media";
import {
  CalendarDays,
  Check,
  ClipboardList,
  Crown,
  Gem,
  Heart,
  Hourglass,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  MapPin,
  Megaphone,
  MousePointerClick,
  NotebookPen,
  Repeat,
  RotateCcw,
  Search,
  ShoppingBag,
  ShoppingBasket,
  Star,
  Target,
  Ticket,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, bn, Float, Glass, IconTile, PaletteProvider, Pop, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { C } from "../v11/ui";
import { LOGO, PINK } from "../mishtio/kit";
import { SlideScene, T_OUT } from "../v24/transition";
import { Avatar, NameTag, type Who } from "../v27/people";
import { audioDuration, DISPLAY, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_28 = audioDuration + tail;
const END_AT = audioDuration + 0.15; // the wordless end card (candles, logo)
const VW = 1080;
const VH = 1920;
const INK = "#3B1A10";
const MUTED = "#7A5A50";
const BRAND = "#E11D74";
const GOLD: [string, string] = ["#FDE68A", "#D97706"];

// Who says which words (one voice reads every part; [হাসির শব্দ] is Apu laughing).
const TURNS: [number, number, Who][] = [
  [0, 8, "tania"],
  [9, 16, "apu"],
  [17, 18, "tania"],
  [19, 87, "apu"],
  [88, 95, "rumana"],
  [96, 145, "apu"],
  [146, 153, "tania"],
  [154, 304, "apu"],
  [305, 319, "tania"],
  [320, 355, "apu"],
];
const whoAt = (i: number): Who => TURNS.find(([a, b]) => i >= a && i <= b)?.[2] ?? "apu";

const useTalk = (who: Who) => {
  const { frame, f } = useTime();
  const g = frame - f(0);
  for (let i = 0; i < W.length; i++) {
    const s = Math.round(W[i] * 30);
    if (s > g) break;
    const e = Math.min(s + 9, i + 1 < W.length ? Math.round(W[i + 1] * 30) : s + 9);
    if (g >= s && g < e && whoAt(i) === who && DISPLAY[i] !== "") return 0.45 + 0.55 * Math.abs(Math.sin(g * 0.9));
  }
  return 0;
};

const TalkingHead: React.FC<{ who: Who; size: number; mood?: "calm" | "worried" | "happy" }> = ({ who, size, mood }) => {
  const talk = useTalk(who);
  return <Avatar who={who} size={size} talk={talk} mood={mood} />;
};

// ---------- speaker card ----------

// [first word, last word] shows that line; [first word, -1] keeps the face but clears the text.
type Ln = [number, number];

const Talk: React.FC<{ lines: Ln[]; size?: number }> = ({ lines, size = 46 }) => {
  const { frame, f } = useTime();
  let k = -1;
  lines.forEach(([a], i) => {
    if (frame >= f(t(a)) - 8) k = i;
  });
  const line = k >= 0 ? lines[k] : null;
  const who: Who = line ? whoAt(line[0]) : whoAt(lines[0][0]);
  const fade = interpolate(frame, [f(t(lines[0][0])) - 26, f(t(lines[0][0])) - 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 50, top: 1150, width: 890, opacity: Math.max(fade, k >= 0 ? 1 : 0) }}>
      <Glass style={{ padding: "22px 30px 22px 22px", borderRadius: 40, display: "flex", gap: 26, alignItems: "center", minHeight: 214, background: "rgba(255,255,255,0.9)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: "none", width: 150 }}>
          <TalkingHead who={who} size={128} mood={who === "rumana" ? "happy" : "calm"} />
          <NameTag who={who} />
        </div>
        <div style={{ flex: 1, minHeight: 120, display: "flex", alignItems: "center" }}>
          {line && line[1] >= 0 ? <Say key={line[0]} from={line[0]} to={line[1]} size={size} align="left" /> : null}
        </div>
      </Glass>
    </div>
  );
};

// ---------- shared pieces ----------

const Grad: React.FC<{ children: React.ReactNode; size: number; gold?: boolean; style?: React.CSSProperties }> = ({ children, size, gold, style }) => (
  <span
    style={{
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: size,
      backgroundImage: gold ? "linear-gradient(90deg, #D97706, #B45309)" : "linear-gradient(90deg, #E11D74, #A21CAF)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

const Txt: React.FC<{ size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, weight = 700, color = INK, children, style }) => (
  <span style={{ fontFamily: fonts.display, fontWeight: weight, fontSize: size, color, lineHeight: 1.2, ...style }}>{children}</span>
);

// A part of a scene that fades in at `from` and out at `to` (seconds).
const Phase: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = Infinity, children }) => {
  const { frame, f } = useTime();
  const i = interpolate(frame, [f(from) - 12, f(from) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = to === Infinity ? 0 : interpolate(frame, [f(to) - 12, f(to)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (i <= 0 || o >= 1) return null;
  return <AbsoluteFill style={{ opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 26}px) scale(${1 - o * 0.04})` }}>{children}</AbsoluteFill>;
};

const Corner: React.FC = () => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 300, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Glass style={{ padding: "8px 20px 8px 10px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.94)" }}>
      <img src={LOGO} style={{ width: 52, height: 49, mixBlendMode: "multiply" }} />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: "#7A2E4F" }}>মিষ্টি আপুর কেক ব্যবসার ক্লাস</span>
    </Glass>
    <div style={{ padding: "6px 16px", borderRadius: 999, background: "rgba(255,255,255,0.8)", fontFamily: fonts.body, fontWeight: 500, fontSize: 21, color: MUTED }}>কাল্পনিক দৃশ্য</div>
  </div>
);

const VBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const d = (p: number, a: number, ph = 0) => Math.sin(frame / p + ph) * a;
  return (
    <AbsoluteFill style={{ background: "#FFF7FA", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1100, height: 1100, left: -420 + d(120, 50), top: -160 + d(140, 40, 1), background: "radial-gradient(closest-side, rgba(249,168,212,0.5), rgba(249,168,212,0))" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(130, 50, 2), top: 640 + d(110, 50, 3), background: "radial-gradient(closest-side, rgba(253,224,150,0.45), rgba(253,224,150,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -200 + d(150, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(216,180,254,0.22), rgba(216,180,254,0))" }} />
    </AbsoluteFill>
  );
};

// "চাবি N" badge + the key's title (the script's titles), at the top of the visual area.
const KeyHeader: React.FC<{ n: number; title: string; at: number }> = ({ n, title, at }) => (
  <Appear at={at} style={{ position: "absolute", left: 50, top: 395, width: 980 }}>
    <Glass style={{ padding: "12px 28px 12px 12px", borderRadius: 999, display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,0.94)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px 10px 14px", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #D97706)", boxShadow: "0 8px 20px rgba(217,119,6,0.3)" }}>
        <KeyRound size={36} color="white" strokeWidth={2.6} />
        <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 32, color: "white", whiteSpace: "nowrap" }}>চাবি {bn(n)}</span>
      </div>
      <Txt size={38} style={{ whiteSpace: "nowrap" }}>
        {title}
      </Txt>
      <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <div key={k} style={{ width: 14, height: 14, borderRadius: 9, background: k <= n ? "#F59E0B" : "#F3E3D3" }} />
        ))}
      </div>
    </Glass>
  </Appear>
);

// Lesson line from the script, as a pill with an icon.
const Lesson: React.FC<{ at: number; icon: LucideIcon; tint?: [string, string]; top?: number; children: React.ReactNode }> = ({ at, icon, tint = PINK, top = 1020, children }) => (
  <Pop at={at} style={{ position: "absolute", left: 50, width: 890, top, display: "flex", justifyContent: "center" }}>
    <Glass active={1} style={{ padding: "14px 34px 14px 16px", borderRadius: 999, display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,0.96)" }}>
      <IconTile icon={icon} tint={tint} size={66} />
      <Txt size={38} style={{ whiteSpace: "nowrap" }}>
        {children}
      </Txt>
    </Glass>
  </Pop>
);

// ---------- art ----------

// Flat cake drawing; `top` is the frosting colour, `body` the sponge.
const CakeArt: React.FC<{ size: number; body: string; top: string; berry?: string }> = ({ size, body, top, berry = "#E11D48" }) => (
  <svg viewBox="0 0 120 100" width={size} height={size * 0.83} style={{ display: "block", overflow: "visible" }}>
    <ellipse cx="60" cy="92" rx="54" ry="7" fill="#F1E4EA" />
    <rect x="14" y="40" width="92" height="50" rx="10" fill={body} />
    <rect x="14" y="62" width="92" height="7" fill="rgba(255,255,255,0.45)" />
    <path d={`M12 44 Q12 32 24 32 L96 32 Q108 32 108 44 L108 48 Q101 56 96 48 Q90 60 82 48 Q75 56 68 48 Q60 62 52 48 Q45 56 38 48 Q30 60 24 48 Q18 56 12 48 Z`} fill={top} />
    <circle cx="60" cy="26" r="7" fill={berry} />
    <path d="M60 19 Q63 12 68 11" stroke="#15803D" strokeWidth="2" fill="none" />
  </svg>
);

const Flame: React.FC<{ size: number; lit: number }> = ({ size, lit }) => {
  const frame = useCurrentFrame();
  const fl = 1 + Math.sin(frame * 0.9) * 0.06 + Math.sin(frame * 2.3) * 0.04;
  if (lit <= 0.01) return null;
  return (
    <div style={{ position: "relative", width: size, height: size * 1.5, opacity: lit, transform: `scale(${lit * fl})`, transformOrigin: "bottom center" }}>
      <div style={{ position: "absolute", inset: -size * 0.8, borderRadius: 999, background: "radial-gradient(closest-side, rgba(253,224,71,0.55), rgba(253,224,71,0))" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50% 50% 50% 50% / 62% 62% 38% 38%", background: "radial-gradient(circle at 50% 70%, #FEF9C3 0%, #FDE047 35%, #F97316 80%)" }} />
    </div>
  );
};

// Birthday cake with number candles (`lit` 0..1 per candle; `smoke` after blowing out).
const CandleCake: React.FC<{ w: number; candles: { num: string; lit: number; show?: number; smoke?: number }[] }> = ({ w, candles }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "relative", width: w, height: w * 1.05 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: w * 0.42, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: w * 0.06 }}>
        {candles.map((c, i) => (
          <div key={i} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", opacity: c.show ?? 1, transform: `translateY(${(1 - (c.show ?? 1)) * 30}px)` }}>
            <div style={{ height: w * 0.12, display: "flex", alignItems: "flex-end", position: "relative" }}>
              <Flame size={w * 0.06} lit={c.lit} />
              {(c.smoke ?? 0) > 0 && (c.smoke ?? 0) < 1 ? (
                <div style={{ position: "absolute", left: -w * 0.03, bottom: w * 0.02 + (c.smoke ?? 0) * w * 0.15, width: w * 0.12, height: w * 0.12, borderRadius: 99, background: "rgba(160,140,150,0.35)", filter: "blur(6px)", opacity: 1 - (c.smoke ?? 0), transform: `translateX(${Math.sin(frame / 5) * 6}px)` }} />
              ) : null}
            </div>
            <div style={{ width: 3, height: w * 0.025, background: "#3B1A10" }} />
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: w * 0.3, lineHeight: 0.9, color: "#F472B6", WebkitTextStroke: `${w * 0.008}px white`, textShadow: "0 8px 18px rgba(225,29,116,0.3)" }}>{c.num}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, top: w * 0.4 }}>
        <svg viewBox="0 0 300 190" width={w} height={w * 0.63} style={{ display: "block" }}>
          <ellipse cx="150" cy="176" rx="148" ry="14" fill="#EADBE2" />
          <rect x="34" y="52" width="232" height="120" rx="20" fill="#FBCFE8" />
          <rect x="34" y="122" width="232" height="14" fill="#F9A8D4" />
          <path d="M30 60 Q30 36 56 36 L244 36 Q270 36 270 60 L270 70 Q258 86 248 70 Q238 94 224 70 Q212 86 200 70 Q188 98 172 70 Q160 86 150 70 Q138 96 124 70 Q112 86 100 70 Q88 94 74 70 Q62 86 52 70 Q40 90 30 70 Z" fill="white" />
          {[60, 104, 150, 196, 240].map((x, i) => (
            <circle key={i} cx={x} cy={150} r="6" fill={i % 2 ? "#F472B6" : "#FDE68A"} />
          ))}
        </svg>
      </div>
    </div>
  );
};

const Confetti: React.FC<{ at: number; n?: number }> = ({ at, n = 36 }) => {
  const { frame, f } = useTime();
  const s = frame - f(at);
  if (s < 0 || s > 110) return null;
  const cols = ["#F472B6", "#FDE047", "#A78BFA", "#34D399", "#FB923C", "#E11D74"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = 540 + Math.sin(i * 12.9898) * 80;
        const vx = Math.sin(i * 78.233) * 11;
        const vy = -18 - ((i * 37) % 13);
        const x = x0 + vx * s;
        const y = 700 + vy * s + 0.42 * s * s;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 16, height: 26, borderRadius: 4, background: cols[i % cols.length], transform: `rotate(${i * 40 + s * (6 + (i % 5))}deg)`, opacity: interpolate(s, [80, 110], [1, 0], clamp) }} />;
      })}
    </AbsoluteFill>
  );
};

// Gold-trimmed wooden chest; `open` 0..1 lifts the lid, `label` sits on the front plate.
const Chest: React.FC<{ w: number; open: number; label: React.ReactNode; glow?: number }> = ({ w, open, label, glow = 0 }) => {
  const frame = useCurrentFrame();
  const lidH = w * 0.34;
  const baseH = w * 0.56;
  const g = Math.max(glow, open * 0.8);
  return (
    <div style={{ position: "relative", width: w, height: lidH + baseH, perspective: w * 3 }}>
      <div style={{ position: "absolute", left: -w * 0.35, right: -w * 0.35, top: -w * 0.45, height: w * 1.2, borderRadius: 999, background: "radial-gradient(closest-side, rgba(253,224,71,0.6), rgba(253,224,71,0))", opacity: g * (0.85 + 0.15 * Math.sin(frame / 8)) }} />
      {/* light from inside, seen when the lid is up */}
      <div style={{ position: "absolute", left: w * 0.08, right: w * 0.08, top: lidH - w * 0.05, height: w * 0.12, borderRadius: 999, background: "linear-gradient(180deg, #FEF9C3, #FCD34D)", opacity: open, boxShadow: `0 0 ${w * 0.12}px rgba(253,224,71,${0.9 * open})` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: lidH, transformOrigin: "50% 100%", transform: `rotateX(${open * 68}deg)` }}>
        <svg viewBox="0 0 200 68" width={w} height={lidH} style={{ display: "block" }}>
          <defs>
            <linearGradient id="lidwood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C98A45" />
              <stop offset="1" stopColor="#8A5220" />
            </linearGradient>
          </defs>
          <path d="M4 68 L4 34 Q4 2 100 2 Q196 2 196 34 L196 68 Z" fill="url(#lidwood)" stroke="#6B3A12" strokeWidth="2" />
          <path d="M24 68 L24 18 Q34 10 46 8 L46 68 Z" fill="#F5C542" />
          <path d="M176 68 L176 18 Q166 10 154 8 L154 68 Z" fill="#F5C542" />
          <rect x="4" y="60" width="192" height="8" fill="#F5C542" />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 0, top: lidH, width: w, height: baseH }}>
        <svg viewBox="0 0 200 112" width={w} height={baseH} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="basewood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#B8772F" />
              <stop offset="1" stopColor="#7A4518" />
            </linearGradient>
          </defs>
          <rect x="4" y="0" width="192" height="108" rx="8" fill="url(#basewood)" stroke="#6B3A12" strokeWidth="2" />
          {[24, 44, 64, 84].map((y) => (
            <path key={y} d={`M6 ${y} L194 ${y}`} stroke="rgba(60,30,10,0.18)" strokeWidth="1.5" />
          ))}
          <rect x="24" y="0" width="22" height="108" fill="#F5C542" />
          <rect x="154" y="0" width="22" height="108" fill="#F5C542" />
          <rect x="4" y="0" width="192" height="8" fill="#F5C542" />
          <rect x="4" y="100" width="192" height="8" fill="#E0A82E" />
          <rect x="88" y="4" width="24" height="26" rx="5" fill="#FCD34D" stroke="#B45309" strokeWidth="2" />
          <circle cx="100" cy="15" r="4" fill="#78350F" />
          <rect x="98" y="16" width="4" height="9" fill="#78350F" />
        </svg>
        <div style={{ position: "absolute", left: w * 0.25, right: w * 0.25, top: baseH * 0.36, height: baseH * 0.44, borderRadius: w * 0.03, background: "#FFF8E7", border: `${w * 0.008}px solid #E0A82E`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          {label}
        </div>
      </div>
    </div>
  );
};

const Sparkles: React.FC<{ w: number; h: number; on: number }> = ({ w, h, on }) => {
  const frame = useCurrentFrame();
  if (on <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const cyc = (frame * 0.9 + i * 17) % 60;
        const x = w * (0.2 + 0.6 * ((Math.sin(i * 9.1) + 1) / 2));
        const y = h * 0.35 - cyc * 4;
        const s = 10 + (i % 3) * 6;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, transform: "rotate(45deg)", background: i % 2 ? "#FDE047" : "white", opacity: on * interpolate(cyc, [0, 10, 50, 60], [0, 1, 1, 0]), borderRadius: 3 }} />;
      })}
    </div>
  );
};

// ---------- 1. hook: the shop's first birthday ----------

const Hook: React.FC = () => {
  const lift = useProgress(t(14), t(16));
  return (
    <>
      <Pop at={t(5) - 0.4} style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center" }}>
        <Glass active={1} style={{ padding: "14px 40px 14px 16px", borderRadius: 999, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.96)" }}>
          <IconTile icon={CalendarDays} tint={PINK} size={70} />
          <Txt size={52}>
            শপের <Grad size={60}>১ বছর</Grad> পূর্ণ
          </Txt>
        </Glass>
      </Pop>
      <div style={{ position: "absolute", left: 350, top: 540, transform: `translateY(${-lift * 10}px)` }}>
        <CandleCake w={380} candles={[{ num: "১", lit: 1 }]} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 26, background: "linear-gradient(180deg, #E9C9A7, #D7AE86)", borderRadius: 13, marginLeft: 60, marginRight: 60 }} />
      <Appear at={0} style={{ position: "absolute", left: 90, top: 720 }}>
        <TalkingHead who="tania" size={220} mood="happy" />
      </Appear>
      <Appear at={t(10) - 0.2} style={{ position: "absolute", left: 790, top: 740 }}>
        <TalkingHead who="apu" size={200} mood="happy" />
      </Appear>
      <Confetti at={t(10)} />
      <Pop at={t(15)} style={{ position: "absolute", left: 770, top: 560 }}>
        <Float amp={6}>
          <div style={{ width: 120, height: 120, borderRadius: 999, background: "radial-gradient(closest-side, #FEF3C7, #FCD34D)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 50px rgba(253,224,71,0.8)" }}>
            <Gem size={64} color="#B45309" />
          </div>
        </Float>
      </Pop>
      <Talk lines={[[0, 8], [10, 16]]} />
    </>
  );
};

// ---------- 2. the chest of one year's data ----------

const PhoneMini: React.FC = () => (
  <div style={{ width: 250, height: 470, borderRadius: 44, background: "#2A1A16", padding: 12, boxShadow: "0 24px 50px rgba(59,26,16,0.25)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 34, background: "#FFF7FA", padding: 18, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ height: 40, borderRadius: 14, background: "linear-gradient(90deg, #E11D74, #F472B6)" }} />
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ height: 50, borderRadius: 14, background: "white", border: "1px solid #FBE4EF", display: "flex", alignItems: "center", gap: 10, padding: "0 10px" }}>
          <div style={{ width: 28, height: 28, borderRadius: 9, background: ["#F9A8D4", "#C4B5FD", "#FCD34D"][i] }} />
          <div style={{ height: 9, flex: 1, borderRadius: 5, background: "#F1E4EA" }} />
        </div>
      ))}
      <div style={{ flex: 1, borderRadius: 16, background: "white", border: "1px solid #FBE4EF", display: "flex", alignItems: "flex-end", gap: 8, padding: 12 }}>
        {[40, 70, 50, 90, 60].map((h, i) => (
          <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 5, background: i === 3 ? BRAND : "#F9A8D4" }} />
        ))}
      </div>
    </div>
  </div>
);

// A data chip that flies from the phone into the chest.
const FlyChip: React.FC<{ at: number; icon: LucideIcon; tint: [string, string]; from: [number, number]; to: [number, number]; word: number }> = ({ at, icon, tint, from, to, word }) => {
  const p = useProgress(at - 0.1, at + 1.1, Easing.inOut(Easing.cubic));
  const show = useProgress(at - 0.35, at - 0.05);
  if (show <= 0 || p >= 1) return null;
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 160;
  const s = 1 - p * 0.55;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: Math.min(show, 1 - Math.max(0, (p - 0.8) / 0.2)) }}>
      <Glass style={{ padding: "10px 24px 10px 10px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "white" }}>
        <IconTile icon={icon} tint={tint} size={56} />
        <Say from={word} to={word} size={34} />
      </Glass>
    </div>
  );
};

const PAPERS = [
  [0, -1.2, 0.9],
  [1, 1.4, 0.7],
  [2, -0.6, 1.2],
  [3, 1.0, 1.0],
  [4, -1.5, 0.6],
];

const ChestScene: React.FC = () => {
  const drop = useProgress(t(17) - 0.5, t(18) + 0.1, Easing.out(Easing.cubic));
  const open = 0.75 * useProgress(t(22) - 0.4, t(22) + 0.2) + 0.25 * useProgress(t(47), t(49));
  const center = useProgress(t(42) - 0.2, t(43) + 0.4);
  const lose = useProgress(t(40) - 0.1, t(41) + 0.6);
  const beam = useProgress(t(17) - 0.6, t(17) - 0.1) * (1 - useProgress(t(18) + 0.2, t(19)));
  const { frame } = useTime();
  const chestW = 470;
  const chestLeft = 520 - center * 215;
  return (
    <>
      <Phase from={t(17) - 0.5} to={t(33)}>
        <div style={{ position: "absolute", left: 80, top: 470 }}>
          <PhoneMini />
        </div>
        <div style={{ position: "absolute", left: 300, top: 560, width: 300, height: 220, opacity: beam, background: "linear-gradient(110deg, rgba(253,224,71,0.0), rgba(253,224,71,0.55), rgba(253,224,71,0.0))", transform: "skewY(14deg)", filter: "blur(6px)" }} />
      </Phase>
      <Phase from={t(33)} to={t(42)}>
        <div style={{ position: "absolute", left: 70, top: 470, width: 380, display: "flex", flexDirection: "column", gap: 34, alignItems: "center" }}>
          <Appear at={t(37) - 0.2}>
            <Glass style={{ width: 340, padding: "22px 24px", borderRadius: 34, display: "flex", alignItems: "center", gap: 18, opacity: 1 - lose * 0.55 }}>
              <IconTile icon={Inbox} tint={C.sky} size={76} />
              <Say from={37} to={37} size={40} />
            </Glass>
          </Appear>
          <Appear at={t(39) - 0.2}>
            <Glass style={{ width: 340, padding: "22px 24px", borderRadius: 34, display: "flex", alignItems: "center", gap: 18, opacity: 1 - lose * 0.55 }}>
              <IconTile icon={NotebookPen} tint={C.amber} size={76} />
              <Say from={39} to={39} size={40} />
            </Glass>
          </Appear>
          {PAPERS.map(([i, vx, sp]) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 150 + i * 18 + vx * lose * 160,
                top: 140 + i * 40 + lose * 380 * sp,
                width: 70,
                height: 88,
                borderRadius: 8,
                background: "white",
                boxShadow: "0 6px 14px rgba(59,26,16,0.15)",
                transform: `rotate(${vx * 30 * lose + i * 8 + Math.sin(frame / 7 + i) * 4 * lose}deg)`,
                opacity: lose > 0 ? 1 - lose : 0,
              }}
            >
              <div style={{ margin: "14px 10px", height: 6, borderRadius: 3, background: "#E5D5DC" }} />
              <div style={{ margin: "0 10px", height: 6, width: 34, borderRadius: 3, background: "#E5D5DC" }} />
            </div>
          ))}
        </div>
      </Phase>
      <div style={{ position: "absolute", left: chestLeft, top: 560 - (1 - drop) * 260, opacity: drop, transform: `scale(${0.7 + 0.3 * drop + center * 0.08})`, transformOrigin: "50% 100%" }}>
        <Chest
          w={chestW}
          open={open}
          glow={useProgress(t(42), t(43)) * 0.6}
          label={
            <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 30, color: "#78350F", lineHeight: 1.1 }}>
              এক বছরের
              <br />
              ডেটা
            </span>
          }
        />
        <Sparkles w={chestW} h={300} on={open} />
        <Pop at={t(44)} style={{ position: "absolute", right: -20, top: 120 }}>
          <div style={{ width: 84, height: 84, borderRadius: 99, background: "linear-gradient(160deg, #34D399, #059669)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(5,150,105,0.35)" }}>
            <Check size={52} color="white" strokeWidth={3.4} />
          </div>
        </Pop>
      </div>
      <FlyChip at={t(23)} word={23} icon={ShoppingBag} tint={PINK} from={[220, 560]} to={[755, 660]} />
      <FlyChip at={t(25)} word={25} icon={Users} tint={C.violet} from={[220, 660]} to={[755, 660]} />
      <FlyChip at={t(27)} word={27} icon={Star} tint={C.amber} from={[220, 760]} to={[755, 660]} />
      <Lesson at={t(49)} icon={Gem} tint={GOLD}>
        এক বছরের ডেটা = <Grad size={40}>পরের বছরের গুপ্তধন</Grad>
      </Lesson>
      <Talk lines={[[17, 18], [19, 32], [33, 41], [42, 46], [47, 56]]} />
    </>
  );
};

// ---------- 3. key 1: last year's birthdays ----------

const Row: React.FC<{ dim?: boolean; children: React.ReactNode; glow?: number }> = ({ dim, children, glow = 0 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 20px", borderRadius: 26, background: dim ? "rgba(255,255,255,0.55)" : "white", border: `2px solid rgba(245,158,11,${0.15 + glow * 0.85})`, boxShadow: `0 0 0 ${glow * 8}px rgba(253,224,71,0.25)`, opacity: dim ? 0.55 : 1 }}>
    {children}
  </div>
);

const Bar: React.FC<{ w: number | string; h?: number }> = ({ w, h = 14 }) => <div style={{ width: w, height: h, borderRadius: h / 2, background: "#EADCE3" }} />;

const Key1: React.FC = () => {
  const glow = useProgress(t(59) - 0.2, t(60));
  const repeat = useProgress(t(100), t(102));
  return (
    <>
      <KeyHeader n={1} title="গত বছরের জন্মদিনগুলো" at={t(57) - 0.4} />
      <Phase from={t(57) - 0.3} to={t(69)}>
        <Glass style={{ position: "absolute", left: 70, top: 520, width: 940, padding: 26, borderRadius: 40, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 4 }}>
            <ClipboardList size={36} color={BRAND} />
            <Txt size={32} color={MUTED}>
              অর্ডার তালিকা
            </Txt>
          </div>
          <Row dim>
            <Bar w={80} h={60} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              <Bar w="50%" />
              <Bar w="70%" />
            </div>
          </Row>
          <div style={{ transform: `scale(${1 + glow * 0.03})` }}>
            <Row glow={glow}>
              <Avatar who="rumana" size={96} mood="happy" />
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                <Txt size={38}>
                  <span style={{ color: BRAND }}>১২ মার্চ</span> · রুমানা আপা
                </Txt>
                <span style={{ alignSelf: "flex-start", padding: "4px 16px", borderRadius: 12, background: "#FDF2F8", fontFamily: fonts.ui, fontWeight: 600, fontSize: 28, color: "#9D174D" }}>"Happy Birthday Ayaan"</span>
                <Txt size={30} weight={600} color={MUTED}>
                  চকলেট ট্রাফল, দেড় পাউন্ড
                </Txt>
              </div>
            </Row>
          </div>
          <Row dim>
            <Bar w={80} h={60} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
              <Bar w="40%" />
              <Bar w="60%" />
            </div>
          </Row>
        </Glass>
      </Phase>
      <Phase from={t(69) - 0.2} to={t(79)}>
        <MarchCalendar />
      </Phase>
      <Phase from={t(79) - 0.2} to={t(96)}>
        <Glass style={{ position: "absolute", left: 90, top: 520, width: 900, padding: 26, borderRadius: 44, display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingBottom: 14, borderBottom: "2px solid #FBE4EF" }}>
            <Avatar who="rumana" size={64} />
            <Txt size={32}>রুমানা আপা</Txt>
          </div>
          <Appear at={t(79) - 0.1} style={{ alignSelf: "flex-end", maxWidth: 680 }}>
            <div style={{ padding: "20px 28px", borderRadius: "34px 34px 8px 34px", background: "linear-gradient(135deg, #F472B6, #E11D74)", color: "white" }}>
              <Say from={79} to={87} size={38} align="left" style={{ color: "white" }} />
            </div>
          </Appear>
          <Appear at={t(88) - 0.1} style={{ alignSelf: "flex-start", display: "flex", alignItems: "flex-end", gap: 14, maxWidth: 720 }}>
            <TalkingHead who="rumana" size={72} mood="happy" />
            <div style={{ padding: "20px 28px", borderRadius: "34px 34px 34px 8px", background: "white", border: "2px solid #EDE9FE" }}>
              <Say from={88} to={95} size={38} align="left" />
            </div>
          </Appear>
        </Glass>
      </Phase>
      <Phase from={t(96) - 0.2}>
        <div style={{ position: "absolute", left: 70, top: 560, width: 940, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {[
            ["গত বছর", 0],
            ["এ বছর", 1],
          ].map(([label, k]) => (
            <Appear key={label as string} at={t(k ? 103 : 100) - 0.2}>
              <Glass active={k ? 1 : 0} style={{ width: 340, padding: "28px 20px", borderRadius: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: k ? 1 : 0.8 }}>
                <Txt size={32} color={MUTED}>
                  {label}
                </Txt>
                <Txt size={64} color={k ? BRAND : INK}>
                  ১২ মার্চ
                </Txt>
                <IconTile icon={k ? ShoppingBag : CalendarDays} tint={k ? PINK : C.violet} size={70} />
              </Glass>
            </Appear>
          ))}
          <div style={{ position: "absolute", left: 400, top: 120, width: 140, display: "flex", justifyContent: "center", opacity: repeat, transform: `rotate(${repeat * 360}deg)` }}>
            <Repeat size={92} color="#F59E0B" strokeWidth={2.6} />
          </div>
        </div>
        <Lesson at={t(102)} icon={Gem} tint={GOLD} top={960}>
          গত বছরের জন্মদিন = <Grad size={40}>এ বছরের অর্ডারের সুযোগ</Grad>
        </Lesson>
      </Phase>
      <Talk lines={[[57, 68], [69, 78], [79, -1], [88, -1], [96, 99], [100, 107]]} />
    </>
  );
};

const MarchCalendar: React.FC = () => {
  const { frame } = useTime();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);
  const hot = useProgress(t(71) - 0.3, t(72));
  return (
    <Glass style={{ position: "absolute", left: 120, top: 520, width: 840, padding: "26px 34px", borderRadius: 44 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <Txt size={46}>মার্চ</Txt>
        <span style={{ padding: "6px 18px", borderRadius: 999, background: "#FDF2F8", fontFamily: fonts.body, fontWeight: 600, fontSize: 26, color: BRAND }}>এ বছর</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
        {Array.from({ length: 31 }).map((_, i) => {
          const d = i + 1;
          const on = d === 12;
          return (
            <div
              key={d}
              style={{
                height: 62,
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.display,
                fontWeight: on ? 800 : 600,
                fontSize: on ? 34 : 26,
                color: on && hot > 0.5 ? "white" : on ? BRAND : MUTED,
                background: on ? `linear-gradient(160deg, rgba(249,168,212,${hot}), rgba(225,29,116,${hot}))` : "#FBF4F7",
                boxShadow: on ? `0 0 ${10 + pulse * 26 * hot}px rgba(253,224,71,${0.9 * hot})` : undefined,
                transform: on ? `scale(${1 + hot * 0.18})` : undefined,
                zIndex: on ? 1 : 0,
              }}
            >
              {bn(d)}
            </div>
          );
        })}
      </div>
    </Glass>
  );
};

// ---------- 4. key 2: the busiest months ----------

const MONTHS = [38, 90, 44, 40, 52, 86, 44, 38, 50, 46, 58, 100];
const PEAKS: Record<number, string> = { 1: "ফেব্রুয়ারি", 5: "ঈদের মাস", 11: "ডিসেম্বর" };

const Key2: React.FC = () => {
  const grow = useProgress(t(109) - 0.2, t(112) + 0.2, Easing.out(Easing.cubic));
  const peak = useProgress(t(113) - 0.2, t(114));
  const { frame, f } = useTime();
  const shake = frame > f(t(120)) && frame < f(t(120)) + 16 ? Math.sin(frame * 2.4) * 5 : 0;
  return (
    <>
      <KeyHeader n={2} title="কোন মাসে সবচেয়ে বেশি চাপ" at={t(108) - 0.4} />
      <Phase from={t(108) - 0.3} to={t(130)}>
        <Glass style={{ position: "absolute", left: 70, top: 520, width: 940, height: 420, padding: "70px 30px 26px", borderRadius: 40 }}>
          <span style={{ position: "absolute", right: 24, top: 18, padding: "4px 14px", borderRadius: 999, background: "#F6EEF2", fontFamily: fonts.body, fontWeight: 500, fontSize: 22, color: MUTED }}>উদাহরণ</span>
          <div style={{ position: "absolute", left: 30, top: 18, display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingBag size={30} color={BRAND} />
            <Txt size={28} color={MUTED}>
              ১২ মাসের অর্ডার
            </Txt>
          </div>
          <div style={{ height: "100%", display: "flex", alignItems: "flex-end", gap: 18, borderBottom: "3px solid #F1E4EA" }}>
            {MONTHS.map((h, i) => {
              const isPeak = PEAKS[i] !== undefined;
              return (
                <div key={i} style={{ flex: 1, height: `${h * grow}%`, position: "relative", transform: isPeak ? `translateX(${shake}px)` : undefined }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: "12px 12px 4px 4px", background: isPeak && peak > 0 ? `linear-gradient(180deg, rgba(225,29,116,${0.4 + 0.6 * peak}), rgba(249,168,212,${0.6 + 0.4 * peak}))` : "#F9D3E5" }} />
                  {isPeak ? (
                    <div style={{ position: "absolute", left: "50%", top: -58, transform: `translateX(-50%) scale(${0.6 + 0.4 * peak})`, opacity: peak, whiteSpace: "nowrap", padding: "4px 14px", borderRadius: 999, background: BRAND, color: "white", fontFamily: fonts.display, fontWeight: 700, fontSize: 24 }}>{PEAKS[i]}</div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Glass>
        <Lesson at={t(126)} icon={Check} tint={C.green} top={975}>
          কখন চাপ আসবে, <Grad size={40}>আগেই জানা</Grad>
        </Lesson>
      </Phase>
      <Phase from={t(130) - 0.3}>
        <div style={{ position: "absolute", left: 90, top: 520, width: 900, display: "flex", flexDirection: "column", gap: 26 }}>
          {(
            [
              [130, 133, ShoppingBasket, C.amber],
              [134, 140, ClipboardList, PINK],
              [141, 145, UserPlus, C.violet],
            ] as [number, number, LucideIcon, [string, string]][]
          ).map(([a, b, Icon, tint]) => (
            <Appear key={a} at={t(a) - 0.2}>
              <Glass style={{ padding: "24px 30px", borderRadius: 36, display: "flex", alignItems: "center", gap: 26 }}>
                <IconTile icon={Icon} tint={tint} size={88} />
                <Say from={a} to={b} size={44} align="left" />
              </Glass>
            </Appear>
          ))}
        </div>
      </Phase>
      <Talk lines={[[108, 115], [116, 121], [122, 129], [130, -1]]} />
    </>
  );
};

// ---------- 5. key 3: the favourite cake ----------

const CAKE_COLS: { body: string; top: string; h: number; name?: string; berry?: string }[] = [
  { body: "#FDE68A", top: "#FEF9C3", h: 0.1, name: "লেমন কেক", berry: "#FACC15" },
  { body: "#F5E6D3", top: "#FFFFFF", h: 0.4 },
  { body: "#FBCFE8", top: "#F9A8D4", h: 0.55 },
  { body: "#B91C1C", top: "#FFF5F5", h: 0.75, name: "রেড ভেলভেট" },
  { body: "#5B2A12", top: "#3B1A10", h: 1, name: "চকলেট ট্রাফল" },
];

const Key3: React.FC = () => {
  const grow = useProgress(t(157) - 0.2, t(159), Easing.out(Easing.cubic));
  const think = useProgress(t(148) - 0.3, t(149)) * (1 - useProgress(t(157), t(158)));
  const lemonDim = useProgress(t(176) - 0.2, t(178));
  return (
    <>
      <KeyHeader n={3} title="কোন কেক সবচেয়ে প্রিয়" at={t(146) - 0.4} />
      <Glass style={{ position: "absolute", left: 70, top: 520, width: 940, height: 470, padding: "20px 24px", borderRadius: 40 }}>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 70, height: 360, display: "flex", alignItems: "flex-end", gap: 14 }}>
          {CAKE_COLS.map((c, i) => {
            const lemon = i === 0;
            const truffle = i === 4;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", opacity: lemon ? 1 - lemonDim * 0.45 : 1 }}>
                <div style={{ position: "relative" }}>
                  {truffle ? (
                    <Pop at={t(159)} style={{ position: "absolute", left: 40, top: -62 }}>
                      <Crown size={70} color="#D97706" fill="#FCD34D" strokeWidth={2} />
                    </Pop>
                  ) : null}
                  {i === 3 ? (
                    <div style={{ position: "absolute", left: 90, top: -70, opacity: think, transform: `scale(${0.6 + 0.4 * think})` }}>
                      <div style={{ width: 74, height: 74, borderRadius: 99, background: "white", boxShadow: "0 8px 20px rgba(131,24,67,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 50, color: "#A21CAF" }}>?</div>
                    </div>
                  ) : null}
                  {lemon ? (
                    <Pop at={t(180)} style={{ position: "absolute", left: 80, top: -60 }}>
                      <div style={{ width: 64, height: 64, borderRadius: 99, background: "white", boxShadow: "0 8px 20px rgba(131,24,67,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 42, color: MUTED }}>?</div>
                    </Pop>
                  ) : null}
                  <CakeArt size={130} body={c.body} top={c.top} berry={c.berry} />
                </div>
                <div style={{ width: "78%", height: 230 * c.h * grow + 6, borderRadius: "12px 12px 4px 4px", background: truffle ? "linear-gradient(180deg, #F59E0B, #FCD34D)" : i === 3 && think > 0.3 ? "#E9B3CC" : "#F9D3E5", border: lemon ? `3px dashed rgba(122,90,80,${lemonDim})` : undefined }} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 18, display: "flex", gap: 14 }}>
          {CAKE_COLS.map((c, i) => (
            <div key={i} style={{ flex: 1, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, fontSize: 24, color: i === 4 ? "#B45309" : MUTED, whiteSpace: "nowrap" }}>
              {c.name ?? ""}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 30, top: 24, display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
          <Pop at={t(167) - 0.1}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "#FDF2F8", border: "2px solid #F9A8D4" }}>
              <ImageIcon size={30} color={BRAND} />
              <Say from={167} to={167} size={28} />
            </div>
          </Pop>
          <Pop at={t(169) - 0.1}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "#FDF2F8", border: "2px solid #F9A8D4" }}>
              <Megaphone size={30} color={BRAND} />
              <Say from={169} to={169} size={28} />
            </div>
          </Pop>
        </div>
        <Pop at={t(182) - 0.2} style={{ position: "absolute", left: 24, top: 24 }}>
          <div style={{ padding: "8px 18px", borderRadius: 999, background: "white", border: "2px dashed #D6C2CA", display: "flex", alignItems: "baseline", gap: 2 }}>
            <Say from={182} to={185} size={28} />
            <Txt size={28}>?</Txt>
          </div>
        </Pop>
      </Glass>
      <Lesson at={t(160) + 0.2} icon={TrendingBars} tint={C.violet} top={1010}>
        আন্দাজ নয়, <Grad size={40}>হিসাব দেখে সিদ্ধান্ত</Grad>
      </Lesson>
      <Talk lines={[[146, 153], [155, 160], [161, 173], [174, 187]]} />
    </>
  );
};

// A tiny bar-chart glyph in lucide's style (for the "decide by numbers" pill).
const TrendingBars: LucideIcon = React.forwardRef<SVGSVGElement, React.SVGProps<SVGSVGElement> & { size?: number | string; color?: string; strokeWidth?: number | string }>(
  ({ size = 24, color = "currentColor", strokeWidth = 2, ...rest }, ref) => (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      <path d="M4 20V14" />
      <path d="M10 20V9" />
      <path d="M16 20V12" />
      <path d="M22 20V4" />
    </svg>
  ),
) as unknown as LucideIcon;

// ---------- 6. key 4: the loyal customers ----------

const CUSTOMERS: { who?: Who; n: string; gold: boolean; tint: string }[] = [
  { who: "rumana", n: "৫টা অর্ডার", gold: true, tint: "" },
  { n: "১টা অর্ডার", gold: false, tint: "#C4B5FD" },
  { n: "৪টা অর্ডার", gold: true, tint: "#F9A8D4" },
  { n: "২টা অর্ডার", gold: false, tint: "#A5F3FC" },
  { n: "৪টা অর্ডার", gold: true, tint: "#FCD34D" },
];

const Key4: React.FC = () => {
  const glow = useProgress(t(192) - 0.3, t(193));
  const { frame } = useTime();
  return (
    <>
      <KeyHeader n={4} title="তোমার সবচেয়ে প্রিয় কাস্টমাররা" at={t(188) - 0.4} />
      <Phase from={t(188) - 0.3} to={t(203)}>
        <Glass style={{ position: "absolute", left: 90, top: 515, width: 900, padding: "20px 26px", borderRadius: 40, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
            <Users size={34} color={BRAND} />
            <Txt size={30} color={MUTED}>
              কাস্টমার তালিকা
            </Txt>
          </div>
          {CUSTOMERS.map((c, i) => {
            const g = c.gold ? glow : 0;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 18px", borderRadius: 24, background: g > 0 ? `rgba(254,243,199,${g})` : "white", border: `2px solid rgba(245,158,11,${0.1 + g * 0.8})`, boxShadow: `0 0 ${g * 26}px rgba(253,224,71,${g * 0.6})`, opacity: c.gold ? 1 : 1 - glow * 0.45, transform: `translateX(${c.gold ? glow * 16 : 0}px)` }}>
                {c.who ? (
                  <Avatar who={c.who} size={66} />
                ) : (
                  <div style={{ width: 66, height: 66, borderRadius: 99, background: c.tint, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Users size={30} color="white" />
                  </div>
                )}
                {c.who ? <Txt size={32}>রুমানা আপা</Txt> : <Bar w={220} h={18} />}
                <span style={{ marginLeft: "auto", fontFamily: fonts.display, fontWeight: 800, fontSize: 30, color: c.gold ? "#B45309" : MUTED }}>{c.n}</span>
              </div>
            );
          })}
        </Glass>
        <Pop at={t(201)} style={{ position: "absolute", left: 900, top: 470 }}>
          <div style={{ transform: `scale(${1 + Math.sin(frame / 5) * 0.06})` }}>
            <Heart size={86} color="#E11D74" fill="#F472B6" />
          </div>
        </Pop>
      </Phase>
      <Phase from={t(203) - 0.3} to={t(214)}>
        <div style={{ position: "absolute", left: 70, top: 560, width: 940, display: "flex", justifyContent: "center", gap: 40 }}>
          <Appear at={t(206) - 0.2}>
            <Glass style={{ width: 420, height: 360, borderRadius: 44, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
              <div style={{ padding: "22px 30px", borderRadius: "34px 34px 34px 8px", background: "linear-gradient(135deg, #F472B6, #E11D74)", display: "flex", alignItems: "center", gap: 12 }}>
                <Heart size={44} color="white" fill="white" />
                <Txt size={40} color="white">
                  ধন্যবাদ!
                </Txt>
              </div>
              <Say from={206} to={208} size={36} />
            </Glass>
          </Appear>
          <Appear at={t(210) - 0.2}>
            <Glass style={{ width: 420, height: 360, borderRadius: 44, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
              <div style={{ position: "relative", width: 260, height: 140, borderRadius: 22, background: "linear-gradient(135deg, #FCD34D, #F59E0B)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: "rotate(-4deg)", boxShadow: "0 14px 30px rgba(217,119,6,0.3)" }}>
                <div style={{ position: "absolute", left: -18, top: 52, width: 36, height: 36, borderRadius: 99, background: "#FFF7FA" }} />
                <div style={{ position: "absolute", right: -18, top: 52, width: 36, height: 36, borderRadius: 99, background: "#FFF7FA" }} />
                <Ticket size={56} color="white" />
                <Txt size={44} color="white">
                  %
                </Txt>
              </div>
              <Say from={210} to={212} size={36} />
            </Glass>
          </Appear>
        </div>
      </Phase>
      <Phase from={t(214) - 0.3}>
        <WordOfMouth />
        <Lesson at={t(220)} icon={Heart} tint={PINK} top={1010}>
          বারবার আসা কাস্টমারকে <Grad size={40}>বিশেষ অনুভব</Grad> করান
        </Lesson>
      </Phase>
      <Talk lines={[[188, 197], [198, 202], [203, -1], [214, 224]]} />
    </>
  );
};

const WordOfMouth: React.FC = () => {
  const spread = useProgress(t(220) - 0.6, t(223));
  const { frame } = useTime();
  const cx = 540;
  const cy = 720;
  const friends: [number, number, string][] = [
    [-330, -60, "#C4B5FD"],
    [330, -60, "#A5F3FC"],
    [0, 230, "#FCD34D"],
  ];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}>
        {friends.map(([dx, dy], i) => (
          <line key={i} x1={cx} y1={cy} x2={cx + dx * spread} y2={cy + dy * spread} stroke="#F9A8D4" strokeWidth="6" strokeDasharray="14 14" strokeDashoffset={-frame * 2} />
        ))}
      </svg>
      {friends.map(([dx, dy, tint], i) => {
        const p = Math.max(0, Math.min(1, spread * 3 - i));
        return (
          <div key={i} style={{ position: "absolute", left: cx + dx - 60, top: cy + dy - 60, opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
            <div style={{ width: 120, height: 120, borderRadius: 99, background: tint, border: "5px solid white", boxShadow: "0 10px 24px rgba(131,24,67,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Users size={54} color="white" />
            </div>
            <div style={{ position: "absolute", right: -16, top: -16, width: 46, height: 46, borderRadius: 99, background: "white", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 14px rgba(131,24,67,0.18)" }}>
              <Heart size={26} color={BRAND} fill="#F472B6" />
            </div>
          </div>
        );
      })}
      <Appear at={t(214) - 0.3} style={{ position: "absolute", left: cx - 100, top: cy - 100 }}>
        <div style={{ borderRadius: 999, boxShadow: "0 0 0 10px rgba(253,224,71,0.45), 0 20px 40px rgba(131,24,67,0.2)" }}>
          <Avatar who="rumana" size={200} mood="happy" />
        </div>
      </Appear>
    </div>
  );
};

// ---------- 7. key 5: where the orders come from ----------

// [x, y] inside the 940x500 map; two busy areas and two far-away orders.
const PINS_A: [number, number][] = [[250, 150], [290, 120], [320, 175], [270, 200], [340, 130], [230, 110], [300, 230], [360, 200]];
const PINS_B: [number, number][] = [[620, 300], [660, 270], [690, 320], [640, 350], [600, 260], [710, 280]];
const FAR: [number, number][] = [[870, 450], [90, 440]];

const MapPinDot: React.FC<{ x: number; y: number; at: number; color?: string; size?: number }> = ({ x, y, at, color = BRAND, size = 46 }) => {
  const p = useProgress(at, at + 0.35, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size - (1 - p) * 60, opacity: p }}>
      <MapPin size={size} color="white" fill={color} strokeWidth={1.6} />
    </div>
  );
};

const Key5: React.FC = () => {
  const ring = useProgress(t(239) - 0.3, t(240));
  const loss = useProgress(t(259) - 0.2, t(260));
  const area = useProgress(t(262) - 0.3, t(264));
  const { frame } = useTime();
  const pulse = 1 + Math.sin(frame / 8) * 0.04;
  return (
    <>
      <KeyHeader n={5} title="কোন এলাকা থেকে বেশি অর্ডার" at={t(225) - 0.4} />
      <Glass style={{ position: "absolute", left: 70, top: 510, width: 940, height: 500, padding: 0, borderRadius: 40, overflow: "hidden" }}>
        <svg width={940} height={500} viewBox="0 0 940 500" style={{ position: "absolute", inset: 0 }}>
          <rect width="940" height="500" fill="#FFF9FB" />
          {[
            [60, 30, 220, 140],
            [320, 40, 180, 120],
            [560, 20, 300, 160],
            [40, 240, 200, 130],
            [300, 230, 240, 140],
            [740, 220, 180, 120],
            [420, 400, 200, 90],
            [660, 380, 120, 100],
          ].map(([x, y, bw, bh], i) => (
            <rect key={i} x={x} y={y} width={bw} height={bh} rx="18" fill={i % 3 === 1 ? "#FDE7F1" : "#F6EEF2"} />
          ))}
          <path d="M0 205 Q300 190 520 212 T940 200" stroke="white" strokeWidth="32" fill="none" />
          <path d="M0 395 Q320 410 560 388 T940 398" stroke="white" strokeWidth="28" fill="none" />
          <path d="M280 0 Q266 260 296 500" stroke="white" strokeWidth="26" fill="none" />
          <path d="M560 0 Q580 260 550 500" stroke="white" strokeWidth="28" fill="none" />
          {/* delivery area boundary */}
          <path d="M150 60 Q470 20 780 220 Q800 400 560 420 Q330 430 170 300 Q100 170 150 60 Z" fill={`rgba(225,29,116,${0.05 * area})`} stroke="#E11D74" strokeWidth="4" strokeDasharray="16 12" opacity={area} />
        </svg>
        {[
          [295, 170, 190],
          [655, 305, 160],
        ].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: 999, border: "5px solid #A21CAF", background: "rgba(162,28,175,0.07)", opacity: ring, transform: `scale(${(0.6 + 0.4 * ring) * pulse})` }} />
        ))}
        {PINS_A.map(([x, y], i) => (
          <MapPinDot key={`a${i}`} x={x} y={y} at={t(226) + i * 0.08} />
        ))}
        {PINS_B.map(([x, y], i) => (
          <MapPinDot key={`b${i}`} x={x} y={y} at={t(229) + i * 0.08} />
        ))}
        {FAR.map(([x, y], i) => (
          <MapPinDot key={`f${i}`} x={x} y={y} at={t(232) + i * 0.2} color={i === 0 && loss > 0.5 ? "#DC2626" : "#F472B6"} />
        ))}
        <Pop at={t(230)} style={{ position: "absolute", left: 120, top: 250 }}>
          <span style={{ padding: "6px 18px", borderRadius: 999, background: "white", boxShadow: "0 8px 18px rgba(131,24,67,0.16)", fontFamily: fonts.display, fontWeight: 800, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>মিরপুর ১০</span>
        </Pop>
        <Pop at={t(231)} style={{ position: "absolute", left: 600, top: 380 }}>
          <span style={{ padding: "6px 18px", borderRadius: 999, background: "white", boxShadow: "0 8px 18px rgba(131,24,67,0.16)", fontFamily: fonts.display, fontWeight: 800, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>পল্লবী</span>
        </Pop>
        <div style={{ position: "absolute", left: 780, top: 340, opacity: loss, transform: `scale(${0.6 + 0.4 * loss})` }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", borderRadius: 999, background: "#FEE2E2", border: "2px solid #EF4444", fontFamily: fonts.display, fontWeight: 800, fontSize: 28, color: "#B91C1C" }}>
            <Say from={259} to={259} size={28} style={{ color: "#B91C1C" }} />
          </span>
        </div>
        <Pop at={t(265)} style={{ position: "absolute", left: 846, top: 396 }}>
          <div style={{ width: 50, height: 50, borderRadius: 99, background: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={32} color="white" strokeWidth={3.4} />
          </div>
        </Pop>
        <div style={{ position: "absolute", left: 24, top: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <Pop at={t(237) - 0.2}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "white", boxShadow: "0 8px 18px rgba(131,24,67,0.14)" }}>
              <Target size={30} color="#A21CAF" />
              <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 26, color: INK }}>Facebook</span>
              <Txt size={26}>অ্যাড</Txt>
            </div>
          </Pop>
          <Pop at={t(246) - 0.2}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "white", boxShadow: "0 8px 18px rgba(131,24,67,0.14)" }}>
              <Search size={30} color={BRAND} />
              <Txt size={26}>লোকাল</Txt>
              <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 26, color: INK }}>SEO</span>
            </div>
          </Pop>
        </div>
        <div style={{ position: "absolute", right: 24, top: 24, opacity: area }}>
          <span style={{ padding: "6px 16px", borderRadius: 999, background: "#FDF2F8", border: "2px dashed #E11D74", display: "inline-flex" }}>
            <Say from={262} to={263} size={26} style={{ color: BRAND }} />
          </span>
        </div>
      </Glass>
      <Lesson at={t(241)} icon={MapPin} tint={C.violet} top={1030}>
        কোথায় কাস্টমার, <Grad size={40}>সেখানেই মনোযোগ</Grad>
      </Lesson>
      <Talk lines={[[225, 232], [233, 242], [243, 252], [253, 260], [261, 269]]} />
    </>
  );
};

// ---------- 8. key 6: a year of reviews ----------

const Key6: React.FC = () => {
  const { frame, f } = useTime();
  const build = useProgress(t(271) - 0.3, t(276) + 0.3, Easing.inOut(Easing.quad));
  const look = useProgress(t(282) - 0.3, t(283));
  const click = frame >= f(t(291)) ? interpolate(frame, [f(t(291)), f(t(291)) + 6, f(t(291)) + 14], [1, 0.9, 1], clamp) : 1;
  const done = useProgress(t(291) + 0.2, t(292));
  const N = 12;
  const cards = Math.round(build * N);
  return (
    <>
      <KeyHeader n={6} title="এক বছরের রিভিউ" at={t(270) - 0.4} />
      {/* the golden pillar of reviews */}
      <div style={{ position: "absolute", left: 90, top: 520, width: 420, height: 480 }}>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 0, height: 460 * build, borderRadius: "30px 30px 10px 10px", background: "linear-gradient(180deg, rgba(253,230,138,0.9), rgba(245,158,11,0.75))", boxShadow: `0 0 ${40 * build}px rgba(253,224,71,0.7)` }} />
        {Array.from({ length: cards }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 60 + (i % 2 ? 10 : -6), bottom: 14 + i * 36, width: 300, height: 52, borderRadius: 14, background: "white", boxShadow: "0 6px 14px rgba(146,64,14,0.18)", display: "flex", alignItems: "center", gap: 6, padding: "0 14px", transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
            {[0, 1, 2, 3, 4].map((s) => (
              <Star key={s} size={22} color="#F59E0B" fill="#FCD34D" />
            ))}
            <div style={{ marginLeft: 8, height: 8, flex: 1, borderRadius: 4, background: "#F1E4EA" }} />
          </div>
        ))}
        <Pop at={t(278)} style={{ position: "absolute", left: -10, bottom: -64 }}>
          <span style={{ padding: "6px 18px", borderRadius: 999, background: "white", border: "2px solid #F1E4EA", fontFamily: fonts.display, fontWeight: 700, fontSize: 28, color: MUTED, whiteSpace: "nowrap" }}>প্রথম মাস: ০</span>
        </Pop>
        <Appear at={t(276) - 0.3} style={{ position: "absolute", right: 0, bottom: -64 }}>
          <span style={{ padding: "6px 18px", borderRadius: 999, background: "#FEF3C7", border: "2px solid #F59E0B", fontFamily: fonts.display, fontWeight: 700, fontSize: 28, color: "#B45309", whiteSpace: "nowrap" }}>১২ মাস</span>
        </Appear>
      </div>
      {/* the shop page and a new customer */}
      <Appear at={t(282) - 0.4} style={{ position: "absolute", left: 560, top: 540 }}>
        <Glass style={{ width: 420, padding: "26px 26px", borderRadius: 40, display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
          <Txt size={38}>তানিয়ার শপ</Txt>
          <div style={{ display: "flex", gap: 6 }}>
            {[0, 1, 2, 3, 4].map((s) => (
              <Star key={s} size={40} color="#F59E0B" fill="#FCD34D" />
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%" }}>
            {[0, 1].map((r) => (
              <div key={r} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 16, background: "#FFFBEB" }}>
                <Heart size={22} color={BRAND} fill="#F9A8D4" />
                <Bar w={r ? 180 : 230} h={10} />
              </div>
            ))}
          </div>
          <div style={{ position: "relative", transform: `scale(${click})` }}>
            <div style={{ padding: "14px 46px", borderRadius: 999, background: done > 0.5 ? "linear-gradient(90deg, #10B981, #059669)" : "linear-gradient(90deg, #E11D74, #F472B6)", color: "white", fontFamily: fonts.display, fontWeight: 800, fontSize: 36, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 12px 26px rgba(225,29,116,0.3)" }}>
              {done > 0.5 ? <Check size={36} color="white" strokeWidth={3.2} /> : null}
              অর্ডার
            </div>
            <div style={{ position: "absolute", left: 150, top: 34 + (1 - useProgress(t(289), t(291))) * 80, opacity: useProgress(t(288), t(289)) }}>
              <MousePointerClick size={54} color={INK} fill="white" />
            </div>
          </div>
        </Glass>
        <div style={{ position: "absolute", left: -70, top: -40, opacity: look, transform: `scale(${0.7 + 0.3 * look})` }}>
          <Avatar who="sumaiya" size={120} mood="happy" />
          <div style={{ position: "absolute", left: 96, top: -10, padding: "2px 12px", borderRadius: 999, background: "#FEF3C7", fontFamily: fonts.body, fontWeight: 600, fontSize: 20, color: "#92400E", whiteSpace: "nowrap" }}>নতুন কাস্টমার</div>
        </div>
      </Appear>
      <Lesson at={t(300)} icon={Hourglass} tint={GOLD} top={1050}>
        রিভিউ জমে <Grad size={40} gold>সময় দিয়ে</Grad>
      </Lesson>
      <Talk lines={[[270, 276], [277, 281], [282, 292], [293, 304]]} />
    </>
  );
};

// ---------- 9. the keys go back into the chest ----------

const Reflect: React.FC = () => {
  const { frame, f } = useTime();
  const inP = useProgress(t(316), t(319) + 0.2, Easing.in(Easing.cubic));
  const open = 1 - useProgress(t(319) + 0.1, t(320) + 0.2);
  const swap = useProgress(t(325) - 0.3, t(325) + 0.2);
  const cx = 540;
  const cy = 700;
  const ang0 = (frame - f(t(305))) / 40;
  return (
    <>
      <div style={{ position: "absolute", left: cx - 230, top: 540 }}>
        <Chest
          w={460}
          open={open}
          glow={0.5 + 0.5 * swap}
          label={
            <div style={{ position: "relative", width: "100%", height: 80 }}>
              <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 28, color: "#78350F", lineHeight: 1.1, opacity: 1 - swap }}>
                এক বছরের
                <br />
                ডেটা
              </span>
              <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 36, color: BRAND, opacity: swap, transform: `scale(${0.8 + 0.2 * swap})` }}>দ্বিতীয় বছর</span>
            </div>
          }
        />
      </div>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = ang0 + (k * Math.PI * 2) / 6;
        const r = 1 - inP;
        const x = cx + Math.cos(a) * 400 * r;
        const y = cy + Math.sin(a) * 200 * r - 20 * (1 - r);
        const show = useProgress(t(305) - 0.6 + k * 0.12, t(305) - 0.2 + k * 0.12);
        return (
          <div key={k} style={{ position: "absolute", left: x - 44, top: y - 44, opacity: show * (1 - Math.max(0, inP - 0.8) * 5), transform: `scale(${(0.6 + 0.4 * show) * (1 - inP * 0.5)})` }}>
            <div style={{ width: 88, height: 88, borderRadius: 26, background: "linear-gradient(160deg, #FDE68A, #F59E0B)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(217,119,6,0.35)" }}>
              <KeyRound size={50} color="white" strokeWidth={2.6} />
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 60, top: 1010, width: 900, display: "flex", justifyContent: "center", gap: 24 }}>
        <Appear at={t(321) - 0.2}>
          <Glass style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,0.95)" }}>
            <Say from={321} to={324} size={34} />
          </Glass>
        </Appear>
        <Appear at={t(325) - 0.2}>
          <Glass active={1} style={{ padding: "12px 26px", borderRadius: 999, background: "rgba(255,255,255,0.97)" }}>
            <Say from={325} to={328} size={34} hi={[328]} />
          </Glass>
        </Appear>
      </div>
      <Talk lines={[[305, 311], [312, 319], [320, -1]]} />
    </>
  );
};

// ---------- 10. from zero every year vs. one step up ----------

const Stairs: React.FC = () => {
  const { frame, f } = useTime();
  const climb = useProgress(t(350) - 0.3, t(354) + 0.3, Easing.inOut(Easing.quad));
  const loop = frame - f(t(336));
  const hop = loop > 0 ? Math.abs(Math.sin(loop / 14)) * 40 : 0;
  return (
    <>
      <Appear at={t(329) - 0.4} style={{ position: "absolute", left: 50, top: 395, width: 980, textAlign: "center" }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 52, color: INK, lineHeight: 1.25 }}>
          প্রতি বছর শূন্য থেকে নয়,
          <br />
          <Grad size={56}>এক ধাপ ওপর</Grad> থেকে শুরু করুন।
        </div>
      </Appear>
      <div style={{ position: "absolute", left: 60, top: 570, width: 960, display: "flex", gap: 30 }}>
        <Appear at={t(329) - 0.2} style={{ flex: 1 }}>
          <Glass style={{ height: 430, borderRadius: 40, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: 1 - useProgress(t(343), t(345)) * 0.4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <IconTile icon={Inbox} tint={C.sky} size={64} />
              <Say from={332} to={332} size={36} />
            </div>
            <div style={{ position: "relative", flex: 1, width: "100%" }}>
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 20, height: 14, borderRadius: 7, background: "#E5D5DC" }} />
              <div style={{ position: "absolute", left: "50%", bottom: 34 + hop, transform: "translateX(-50%)" }}>
                <Avatar who="tania" size={110} mood="worried" />
              </div>
              <div style={{ position: "absolute", right: 34, top: 10, transform: `rotate(${-frame * 3}deg)`, opacity: loop > 0 ? 1 : 0 }}>
                <RotateCcw size={56} color="#94A3B8" />
              </div>
            </div>
            <Say from={339} to={342} size={32} />
          </Glass>
        </Appear>
        <Appear at={t(343) - 0.2} style={{ flex: 1 }}>
          <Glass active={1} style={{ height: 430, borderRadius: 40, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <IconTile icon={KeyRound} tint={GOLD} size={64} />
              <Say from={344} to={346} size={36} />
            </div>
            <div style={{ position: "relative", flex: 1, width: "100%" }}>
              {[0, 1, 2].map((s) => (
                <div key={s} style={{ position: "absolute", left: 40 + s * 120, bottom: 20, width: 120, height: 40 + s * 60, borderRadius: "14px 14px 4px 4px", background: s === 2 ? "linear-gradient(180deg, #F472B6, #E11D74)" : ["#FBCFE8", "#F9A8D4"][s] }} />
              ))}
              <div style={{ position: "absolute", left: 50 + climb * 240, bottom: 60 + climb * 120 + Math.abs(Math.sin(climb * Math.PI * 2)) * 20 }}>
                <Avatar who="tania" size={100} mood="happy" />
              </div>
            </div>
            <Say from={350} to={355} size={32} />
          </Glass>
        </Appear>
      </div>
      <Talk lines={[[329, 342], [343, 355]]} size={42} />
    </>
  );
};

// ---------- 11. end card: candle 1 out, candle 2 lit ----------

const End: React.FC = () => {
  const { frame, f } = useTime();
  const blow = useProgress(END_AT + 0.5, END_AT + 0.9);
  const smoke = interpolate(frame, [f(END_AT + 0.8), f(END_AT + 2.2)], [0, 1], clamp);
  const two = useProgress(END_AT + 1.2, END_AT + 1.7);
  const lit2 = useProgress(END_AT + 1.7, END_AT + 2.0);
  const puff = useProgress(END_AT + 0.2, END_AT + 0.5) * (1 - useProgress(END_AT + 0.9, END_AT + 1.2));
  return (
    <>
      <div style={{ position: "absolute", left: 340, top: 420 }}>
        <CandleCake
          w={400}
          candles={[
            { num: "১", lit: 1 - blow, smoke },
            { num: "২", lit: lit2, show: two },
          ]}
        />
      </div>
      <div style={{ position: "absolute", left: 90, top: 640, transform: `scale(${1 + puff * 0.06})` }}>
        <Avatar who="tania" size={200} mood="happy" />
        <div style={{ position: "absolute", left: 190, top: 60, opacity: puff, display: "flex", gap: 8 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 22 - i * 4, height: 8, borderRadius: 4, background: "#BAE6FD", transform: `translateX(${puff * i * 16}px)` }} />
          ))}
        </div>
      </div>
      <Confetti at={END_AT + 1.8} n={28} />
      <Appear at={END_AT + 2.2} style={{ position: "absolute", left: 60, top: 900, width: 960, textAlign: "center" }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 52, color: INK, lineHeight: 1.25 }}>
          আজ যা জমাবেন,
          <br />
          <Grad size={58}>কাল সেটাই কাজে লাগবে</Grad>
        </div>
      </Appear>
      <Appear at={END_AT + 2.8} style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
        <Glass style={{ padding: 10, borderRadius: 28, background: "rgba(255,255,255,0.97)" }}>
          <img src={LOGO} style={{ width: 90, height: 85, display: "block", mixBlendMode: "multiply" }} />
        </Glass>
        <div style={{ position: "relative", padding: "18px 44px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 18px 40px rgba(225,29,116,0.32)", overflow: "hidden", fontFamily: fonts.ui, fontWeight: 600, fontSize: 44, color: "white" }}>
          www.mishtio.com
          <Sweep from={END_AT + 3.3} to={END_AT + 4.5} />
        </div>
      </Appear>
    </>
  );
};

// ---------- assembly ----------

const SCENES: [start: number, comp: React.FC][] = [
  [0, Hook],
  [t(17), ChestScene],
  [t(57), Key1],
  [t(108), Key2],
  [t(146), Key3],
  [t(188), Key4],
  [t(225), Key5],
  [t(270), Key6],
  [t(305), Reflect],
  [t(329), Stairs],
  [END_AT, End],
];
const PRE = 0.45;

const cues: Cue[] = [
  ...SCENES.slice(1).map(([s]): Cue => [s - 0.5, "whoosh"]),
  [W[5] - 0.4, "pop"],
  [W[10], "ding"],
  [W[17], "stamp"],
  [W[23], "pop"],
  [W[25], "pop"],
  [W[27], "pop"],
  [W[44], "ding"],
  [W[49], "ding"],
  [W[59], "pop"],
  [W[71], "ding"],
  [W[79], "pop"],
  [W[88], "pop"],
  [W[102], "ding"],
  [W[113], "pop"],
  [W[126], "ding"],
  [W[130], "pop"],
  [W[134], "pop"],
  [W[141], "pop"],
  [W[159], "stamp"],
  [W[160] + 0.2, "ding"],
  [W[167], "pop"],
  [W[169], "pop"],
  [W[180], "pop"],
  [W[192], "ding"],
  [W[201], "pop"],
  [W[206], "pop"],
  [W[210], "pop"],
  [W[220], "ding"],
  ...[0, 2, 4, 6].map((k): Cue => [W[226] + k * 0.08, "tick"]),
  [W[237], "pop"],
  [W[241], "ding"],
  [W[246], "pop"],
  [W[259], "stamp"],
  [W[265], "pop"],
  [W[278], "pop"],
  [W[291], "pop"],
  [W[300], "ding"],
  [W[319] + 0.1, "stamp"],
  [W[325], "ding"],
  [END_AT + 0.5, "whoosh"],
  [END_AT + 1.7, "ding"],
  [END_AT + 2.8, "pop"],
];

export const Video28: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, zoom: 2, overflow: "hidden" }}>
          <VBackground />
          {SCENES.map(([start, Comp], i) => {
            const last = i === SCENES.length - 1;
            const from = Math.max(0, start - PRE);
            const to = last ? TOTAL_SECONDS_28 + 1 : SCENES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last}>
                <Comp />
              </SlideScene>
            );
          })}
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-data-chest.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
