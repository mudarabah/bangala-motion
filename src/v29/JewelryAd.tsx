// "জুয়েলারি ব্যবসার জন্য সেরা ওয়েবসাইট" — 9:16 ad reel (one narrator voice).
// Laid out in 1080x1920 design units, zoomed 2x (2160x3840 composition, rendered at scale 0.5
// to deliver 1080x1920). Spoken lines are word ranges of src/v29/timeline.ts; titles, benefit
// lines and UI labels are the script's on-screen text. The shop screens are illustrations, not
// captures of a real shop, so prices other than the script's are drawn as blank bars.
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
import React from "react";
import { Audio } from "@remotion/media";
import {
  BadgePercent,
  Check,
  Crosshair,
  Eye,
  Gem,
  Gift,
  Globe,
  Heart,
  Layers,
  MessageCircle,
  MousePointer2,
  Package,
  PackageCheck,
  Plus,
  Receipt,
  Server,
  ShieldX,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Truck,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, bn, Glass, IconTile, PaletteProvider, Pop, useEnter, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { SlideScene, T_OUT } from "../v24/transition";
import { Avatar } from "../v27/people";
import { audioDuration, DISPLAY, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_29 = audioDuration + tail;
const VW = 1080;
const VH = 1920;
const INK = "#1C1517";
const MUTED = "#6B5A55";
const ONYX = "#1C1517";
const GOLD = "#D4AF37";
const GOLD_T: [string, string] = ["#FDE68A", "#C08A1E"];
const RED = "#DC2626";

// ---------- shared pieces ----------

const Txt: React.FC<{ size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, weight = 700, color = INK, children, style }) => (
  <span style={{ fontFamily: fonts.display, fontWeight: weight, fontSize: size, color, lineHeight: 1.25, ...style }}>{children}</span>
);

const GoldText: React.FC<{ size: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, children, style }) => (
  <span
    style={{
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.2,
      backgroundImage: "linear-gradient(90deg, #FDE68A, #E3B341 45%, #FFF3C4 60%, #D4A017)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

// Four-pointed gold glint that flashes once at `at` (seconds).
const Glint: React.FC<{ at: number; x: number; y: number; size?: number }> = ({ at, x, y, size = 46 }) => {
  const { frame, f } = useTime();
  const p = interpolate(frame, [f(at), f(at) + 16], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const s = Math.sin(p * Math.PI);
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${0.3 + s}) rotate(${p * 90}deg)`, opacity: s, pointerEvents: "none" }}>
      <path d="M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10 Z" fill="#FFF3C4" />
      <circle r="2.2" fill="white" />
    </svg>
  );
};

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
    <Glass style={{ padding: "8px 22px 8px 8px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.94)" }}>
      <div style={{ width: 48, height: 48, borderRadius: 24, background: ONYX, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Gem size={26} color={GOLD} strokeWidth={2.2} />
      </div>
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: INK }}>জুয়েলারি ব্যবসার ওয়েবসাইট</span>
    </Glass>
    <div style={{ padding: "6px 16px", borderRadius: 999, background: "rgba(255,255,255,0.8)", fontFamily: fonts.body, fontWeight: 500, fontSize: 21, color: MUTED }}>উদাহরণ দৃশ্য</div>
  </div>
);

const SPARKS: [number, number, number][] = [
  [120, 470, 0], [940, 560, 17], [80, 900, 33], [990, 980, 51], [180, 1460, 9], [900, 1520, 27], [560, 1660, 44], [420, 360, 61],
];

const JBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const d = (p: number, a: number, ph = 0) => Math.sin(frame / p + ph) * a;
  return (
    <AbsoluteFill style={{ background: "#FFFAF4", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1100, height: 1100, left: -440 + d(120, 50), top: -160 + d(140, 40, 1), background: "radial-gradient(closest-side, rgba(251,207,232,0.6), rgba(251,207,232,0))" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(130, 50, 2), top: 620 + d(110, 50, 3), background: "radial-gradient(closest-side, rgba(253,224,150,0.5), rgba(253,224,150,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -220 + d(150, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(244,114,182,0.16), rgba(244,114,182,0))" }} />
      {SPARKS.map(([x, y, ph], i) => {
        const tw = Math.max(0, Math.sin((frame + ph * 3) / 22));
        return (
          <svg key={i} width={26} height={26} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x, top: y, opacity: tw * 0.7, transform: `scale(${0.5 + tw * 0.6})` }}>
            <path d="M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10 Z" fill="#E3B341" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// Feature title: onyx pill with gold text and a glint as it lands (script's on-screen title).
const Title: React.FC<{ at: number; children: React.ReactNode; size?: number }> = ({ at, children, size = 40 }) => (
  <Appear at={at} style={{ position: "absolute", left: 50, width: 980, top: 395, display: "flex", justifyContent: "center" }}>
    <div style={{ position: "relative", padding: "16px 40px", borderRadius: 999, background: "linear-gradient(180deg, #2A2224, #141012)", boxShadow: "0 18px 40px rgba(28,21,23,0.25), inset 0 0 0 2px rgba(212,175,55,0.55)", overflow: "hidden", whiteSpace: "nowrap" }}>
      <GoldText size={size}>{children}</GoldText>
      <Sweep from={at + 0.1} to={at + 1.1} />
    </div>
    <Glint at={at + 0.15} x={70} y={8} />
    <Glint at={at + 0.35} x={910} y={70} size={38} />
  </Appear>
);

// The script's "উপকার" line(s): each [at, text] replaces the one before it.
const Benefit: React.FC<{ parts: [number, string][]; top?: number }> = ({ parts, top = 1000 }) => {
  const { frame, f } = useTime();
  let k = -1;
  parts.forEach(([a], i) => {
    if (frame >= f(a) - 6) k = i;
  });
  const enter = useEnter(parts[0][0]);
  if (k < 0) return null;
  return (
    <div style={{ position: "absolute", left: 50, width: 890, top, opacity: enter, transform: `translateY(${(1 - enter) * 20}px)` }}>
      <Glass style={{ padding: "16px 28px 16px 16px", borderRadius: 30, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.95)", border: "2px solid rgba(212,175,55,0.45)" }}>
        <IconTile icon={Check} tint={GOLD_T} size={56} />
        <div style={{ position: "relative", flex: 1, minHeight: 84, display: "flex", alignItems: "center" }}>
          {parts.map(([a, text], i) => {
            const o = interpolate(frame, [f(a) - 6, f(a) + 6], [0, 1], clamp) * (i < parts.length - 1 ? interpolate(frame, [f(parts[i + 1][0]) - 8, f(parts[i + 1][0])], [1, 0], clamp) : 1);
            if (o <= 0) return null;
            return (
              <div key={i} style={{ position: i === k ? "relative" : "absolute", left: 0, right: 0, opacity: o }}>
                <Txt size={31} weight={600} color={INK}>
                  {text}
                </Txt>
              </div>
            );
          })}
        </div>
      </Glass>
    </div>
  );
};

// ---------- jewellery art ----------

const Earring: React.FC<{ size: number; gem?: string }> = ({ size, gem = "#DB2777" }) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 50 70" style={{ display: "block" }}>
    <path d="M25 4 Q34 4 33 13 Q32 19 25 20" stroke={GOLD} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <circle cx="25" cy="24" r="4" fill={GOLD} />
    <path d="M25 28 L37 46 L25 66 L13 46 Z" fill={gem} stroke={GOLD} strokeWidth="2.4" />
    <path d="M25 30 L31 46 L25 60" fill="rgba(255,255,255,0.35)" />
  </svg>
);

const Pair: React.FC<{ size: number; gem?: string }> = ({ size, gem }) => (
  <div style={{ display: "flex", gap: size * 0.15 }}>
    <Earring size={size} gem={gem} />
    <Earring size={size} gem={gem} />
  </div>
);

const Bangle: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ display: "block" }}>
    <ellipse cx="30" cy="32" rx="24" ry="20" fill="none" stroke="#B7862A" strokeWidth="7" />
    <ellipse cx="30" cy="29" rx="24" ry="20" fill="none" stroke={GOLD} strokeWidth="6" />
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return <circle key={i} cx={30 + Math.cos(a) * 24} cy={29 + Math.sin(a) * 20} r="2.4" fill="#FFF3C4" />;
    })}
  </svg>
);

const Ring: React.FC<{ size: number; gem?: string }> = ({ size, gem = "#7C3AED" }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ display: "block" }}>
    <circle cx="30" cy="38" r="16" fill="none" stroke={GOLD} strokeWidth="5" />
    <path d="M22 20 L30 8 L38 20 L30 26 Z" fill={gem} stroke={GOLD} strokeWidth="2" />
  </svg>
);

const Necklace: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 100 80" style={{ display: "block" }}>
    <path d="M10 6 Q50 66 90 6" stroke={GOLD} strokeWidth="3" fill="none" />
    {[0.15, 0.3, 0.45, 0.55, 0.7, 0.85].map((p, i) => {
      const x = 10 + 80 * p;
      const y = 6 + 4 * 60 * p * (1 - p);
      return <circle key={i} cx={x} cy={y} r="3.2" fill="#FFF3C4" stroke={GOLD} strokeWidth="1.2" />;
    })}
    <path d="M50 38 L60 54 L50 72 L40 54 Z" fill="#059669" stroke={GOLD} strokeWidth="2.4" />
  </svg>
);

type Piece = "earring" | "bangle" | "ring" | "necklace";
const Art: React.FC<{ kind: Piece; size: number }> = ({ kind, size }) =>
  kind === "earring" ? <Pair size={size * 0.42} /> : kind === "bangle" ? <Bangle size={size} /> : kind === "ring" ? <Ring size={size} /> : <Necklace size={size} />;

// ---------- UI bits ----------

const Bar: React.FC<{ w: number | string; h?: number; color?: string }> = ({ w, h = 12, color = "#EDE3DC" }) => <div style={{ width: w, height: h, borderRadius: h / 2, background: color }} />;

const Phone: React.FC<{ w: number; h: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, h, children, style }) => (
  <div style={{ position: "absolute", width: w, height: h, borderRadius: 52, padding: 12, background: "linear-gradient(160deg, #2A2224, #0F0B0C)", boxShadow: "0 30px 70px rgba(28,21,23,0.28), inset 0 0 0 2px rgba(212,175,55,0.5)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 42, background: "#FFFDF9", overflow: "hidden" }}>{children}</div>
  </div>
);

const ShopHead: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", background: ONYX }}>
    <Gem size={size} color={GOLD} />
    <GoldText size={size}>নীলার জুয়েলারি</GoldText>
    <ShoppingCart size={size * 0.9} color="#FDE68A" style={{ marginLeft: "auto" }} />
  </div>
);

const Price: React.FC<{ v: string; size?: number; color?: string; strike?: boolean }> = ({ v, size = 30, color = INK, strike }) => (
  <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: size, color, textDecoration: strike ? "line-through" : undefined }}>৳{v}</span>
);

const Cursor: React.FC<{ x: number; y: number; at: number; from?: [number, number] }> = ({ x, y, at, from = [x + 160, y + 140] }) => {
  const { frame, f } = useTime();
  const p = interpolate(frame, [f(at) - 20, f(at) - 4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const press = interpolate(frame, [f(at) - 4, f(at), f(at) + 6], [1, 0.82, 1], clamp);
  const ring = interpolate(frame, [f(at), f(at) + 14], [0, 1], clamp);
  const vis = interpolate(frame, [f(at) - 24, f(at) - 18, f(at) + 30, f(at) + 40], [0, 1, 1, 0], clamp);
  const cx = from[0] + (x - from[0]) * p;
  const cy = from[1] + (y - from[1]) * p;
  return (
    <div style={{ position: "absolute", left: cx, top: cy, opacity: vis, pointerEvents: "none" }}>
      {ring > 0 && ring < 1 ? <div style={{ position: "absolute", left: -30 * ring, top: -30 * ring, width: 60 * ring, height: 60 * ring, borderRadius: 99, border: `3px solid rgba(212,175,55,${1 - ring})` }} /> : null}
      <MousePointer2 size={54} color="white" fill={ONYX} strokeWidth={1.6} style={{ transform: `scale(${press})` }} />
    </div>
  );
};

const Confetti: React.FC<{ at: number; n?: number; x?: number; y?: number }> = ({ at, n = 28, x = 540, y = 700 }) => {
  const { frame, f } = useTime();
  const g = frame - f(at);
  if (g < 0 || g > 70) return null;
  const cols = ["#D4AF37", "#F472B6", "#FDE68A", "#DB2777", "#FFFFFF"];
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const v = 9 + (i % 5) * 2.2;
        const px = x + Math.cos(a) * v * g;
        const py = y + Math.sin(a) * v * g * 0.8 + 0.35 * g * g;
        return <div key={i} style={{ position: "absolute", left: px, top: py, width: 14, height: 8, borderRadius: 3, background: cols[i % cols.length], transform: `rotate(${g * 12 + i * 40}deg)`, opacity: 1 - g / 70 }} />;
      })}
    </>
  );
};

// Running caption card: one spoken line at a time, from the transcript words.
const LINES: [number, number][] = [
  [8, 14], [15, 17], [18, 23], [24, 29], [30, 31], [32, 37], [38, 46], [47, 51], [52, 59], [60, 65], [66, 71], [72, 75], [76, 80],
  [81, 84], [85, 93], [94, 96], [97, 103], [104, 111], [112, 116], [117, 123], [124, 128], [129, 132], [133, 139], [140, 145],
  [146, 151], [152, 154], [155, 160], [161, 165], [166, 171], [172, 176],
];

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  let k = -1;
  LINES.forEach(([a], i) => {
    if (frame >= fr(t(a)) - 6) k = i;
  });
  const fadeIn = interpolate(frame, [fr(t(8)) - 14, fr(t(8)) - 2], [0, 1], clamp);
  const fadeOut = interpolate(frame, [fr(audioDuration) + 6, fr(audioDuration) + 20], [1, 0], clamp);
  const o = Math.min(fadeIn, fadeOut);
  if (k < 0 || o <= 0) return null;
  const [a, b] = LINES[k];
  return (
    <div style={{ position: "absolute", left: 50, top: 1170, width: 890, opacity: o, transform: `translateY(${(1 - fadeIn) * 24}px)` }}>
      <Glass style={{ padding: "26px 36px", borderRadius: 40, minHeight: 150, display: "flex", alignItems: "center", background: "rgba(255,255,255,0.92)" }}>
        <div style={{ position: "absolute", left: 0, top: 26, bottom: 26, width: 8, borderRadius: 4, background: "linear-gradient(180deg, #FDE68A, #C08A1E)" }} />
        <Say key={a} from={a} to={b} size={50} align="left" />
      </Glass>
    </div>
  );
};

// ---------- scenes ----------

// 1. Hook: ৳120 earrings, ৳110 courier charge, the parcel shakes.
const Hook: React.FC = () => {
  const { frame, f } = useTime();
  const shake = frame >= f(t(4)) && frame < f(t(8)) ? Math.sin(frame * 2.2) * 5 : 0;
  const dim = useProgress(t(8) - 0.2, t(8) + 0.4);
  const worry = useProgress(t(15) - 0.2, t(15) + 0.3);
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 960, top: 420, transform: `scale(${1 - dim * 0.12})`, transformOrigin: "50% 0" }}>
        <Say from={0} to={7} size={78} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 600, width: 480, height: 420, transform: `rotate(${shake * 0.4}deg) translateX(${shake}px)` }}>
        {/* kraft parcel */}
        <div style={{ position: "absolute", left: 60, top: 60, width: 360, height: 300, borderRadius: 34, background: "linear-gradient(160deg, #F3D9B1, #D9B48A)", boxShadow: "0 30px 60px rgba(120,80,40,0.25)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 30, background: "rgba(150,100,50,0.18)" }} />
          <div style={{ position: "absolute", left: 120, top: 50 }}>
            <Pair size={54} />
          </div>
        </div>
        <Pop at={t(0)} style={{ position: "absolute", left: -40, top: 20 }}>
          <div style={{ padding: "12px 26px", borderRadius: 999, background: ONYX, boxShadow: "0 14px 30px rgba(28,21,23,0.3)" }}>
            <GoldText size={44}>দুল ৳১২০</GoldText>
          </div>
        </Pop>
        <Pop at={t(4)} style={{ position: "absolute", left: 120, top: 330 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 26px", borderRadius: 999, whiteSpace: "nowrap", background: RED, boxShadow: "0 14px 30px rgba(220,38,38,0.35)" }}>
            <Truck size={38} color="white" />
            <Txt size={38} color="white">
              কুরিয়ার চার্জ ৳১১০
            </Txt>
          </div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 90, top: 840, opacity: worry, transform: `translateY(${(1 - worry) * 30}px)` }}>
        <Avatar who="nila" size={170} mood="worried" />
      </div>
    </>
  );
};

// 2. The storm of problems: chat pings, a messy courier book, ad money gone.
const BUBBLES = ["দাম কত?", "সেট আছে?", "অর্ডার কোথায়?", "দাম কত?", "সেট আছে?"];
const PROBLEMS: [number, LucideIcon, string][] = [
  [18, MessageCircle, "ইনবক্সে ডুবে আছি"],
  [21, Wallet, "হিসাব মেলে না"],
  [24, Eye, "বিজ্ঞাপনের টাকা কোথায় যায়?"],
];
const Storm: React.FC = () => {
  const { frame, f } = useTime();
  const stop = useProgress(t(30) - 0.1, t(30) + 0.3);
  return (
    <>
      <Phone w={360} h={560} style={{ left: 70, top: 440, transform: `rotate(-3deg)` }}>
        <div style={{ padding: "18px 20px", background: "#F5EEE8", display: "flex", alignItems: "center", gap: 10 }}>
          <MessageCircle size={28} color={ONYX} />
          <Txt size={26}>ইনবক্স</Txt>
          <div style={{ marginLeft: "auto", minWidth: 40, padding: "2px 10px", borderRadius: 99, background: RED, textAlign: "center" }}>
            <Txt size={22} color="white">
              {bn(Math.min(99, Math.max(1, Math.floor((frame - f(t(18)) + 20) / 6))))}
            </Txt>
          </div>
        </div>
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
          {BUBBLES.map((b, i) => (
            <Pop key={i} at={t(18) - 0.6 + i * 0.5} style={{ alignSelf: i % 2 ? "flex-end" : "flex-start" }}>
              <div style={{ padding: "10px 20px", borderRadius: 24, background: i % 2 ? "#FCE7F3" : "white", boxShadow: "0 4px 10px rgba(0,0,0,0.06)" }}>
                <Txt size={28} weight={600}>
                  {b}
                </Txt>
              </div>
            </Pop>
          ))}
        </div>
      </Phone>
      <div style={{ position: "absolute", left: 480, top: 470, width: 540, display: "flex", flexDirection: "column", gap: 22, opacity: 1 - stop * 0.55 }}>
        {PROBLEMS.map(([w, Icon, text]) => (
          <Appear key={w} at={t(w)}>
            <Glass style={{ padding: "14px 22px 14px 14px", borderRadius: 28, display: "flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,0.95)" }}>
              <IconTile icon={Icon} tint={["#FCA5A5", RED]} size={60} />
              <Txt size={30}>{text}</Txt>
            </Glass>
          </Appear>
        ))}
      </div>
      <div style={{ position: "absolute", left: 560, top: 800 }}>
        <Avatar who="nila" size={170} mood="worried" />
      </div>
      {stop > 0 ? (
        <div style={{ position: "absolute", left: 540, top: 720, transform: `translate(-50%, -50%) scale(${1.6 - stop * 0.6}) rotate(-8deg)`, opacity: stop }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 44px", borderRadius: 26, border: `8px solid ${RED}`, background: "rgba(255,255,255,0.94)" }}>
            <X size={70} color={RED} strokeWidth={3.2} />
            <Txt size={86} color={RED} weight={800}>
              আর না
            </Txt>
          </div>
        </div>
      ) : null}
    </>
  );
};

// 3. The solution: a phone opens in a gold glint, with Nila's own jewellery shop inside.
const SHOP: Piece[] = ["earring", "bangle", "ring", "necklace"];
const Solution: React.FC = () => {
  const open = useProgress(t(32) - 0.3, t(32) + 0.5, Easing.out(Easing.cubic));
  return (
    <>
      <Title at={t(32)}>জুয়েলারি ব্যবসার জন্য বানানো ওয়েবসাইট</Title>
      <Phone w={440} h={600} style={{ left: 320, top: 500, transform: `scale(${0.6 + 0.4 * open})`, opacity: open }}>
        <ShopHead />
        <div style={{ margin: 16, height: 110, borderRadius: 22, background: "linear-gradient(120deg, #FCE7F3, #FDE68A)", display: "flex", alignItems: "center", padding: "0 22px", gap: 16 }}>
          <Necklace size={110} />
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Bar w={150} h={14} color="rgba(28,21,23,0.25)" />
            <Bar w={100} h={14} color="rgba(28,21,23,0.15)" />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, padding: "0 16px" }}>
          {SHOP.map((k, i) => (
            <Pop key={k} at={t(33) + i * 0.15} style={{}}>
              <div style={{ height: 150, borderRadius: 20, background: "white", boxShadow: "0 6px 16px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <Art kind={k} size={80} />
                <Bar w={90} h={10} />
              </div>
            </Pop>
          ))}
        </div>
      </Phone>
      <Glint at={t(32)} x={330} y={520} size={70} />
      <Glint at={t(32) + 0.25} x={760} y={600} size={56} />
      <Glint at={t(34)} x={360} y={1040} size={50} />
      <div style={{ position: "absolute", left: 90, top: 830 }}>
        <Avatar who="nila" size={170} mood="happy" />
      </div>
    </>
  );
};

// 4. Minimum order: ৳120 earrings in the cart, "add ৳180 more", a second item, button turns green.
const MinOrder: React.FC = () => {
  const added = useProgress(t(45) - 0.2, t(45) + 0.3);
  const green = useProgress(t(47) - 0.2, t(47) + 0.2);
  return (
    <>
      <Title at={t(38)}>মিনিমাম অর্ডার সেট করুন</Title>
      <Glass style={{ position: "absolute", left: 140, top: 500, width: 800, padding: 26, borderRadius: 36, background: "rgba(255,255,255,0.96)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <ShoppingCart size={34} color={ONYX} />
          <Txt size={32}>কার্ট</Txt>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 0" }}>
          <div style={{ width: 96, height: 96, borderRadius: 20, background: "#FDF2F8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Pair size={34} />
          </div>
          <Txt size={32}>দুল</Txt>
          <div style={{ marginLeft: "auto" }}>
            <Price v="১২০" />
          </div>
        </div>
        {added > 0 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 0", opacity: added, transform: `translateX(${(1 - added) * 60}px)` }}>
            <div style={{ width: 96, height: 96, borderRadius: 20, background: "#FEF9C3", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bangle size={70} />
            </div>
            <Txt size={32}>চুড়ি</Txt>
            <div style={{ marginLeft: "auto" }}>
              <Bar w={110} h={16} />
            </div>
          </div>
        ) : null}
        <div style={{ height: 112 - added * 112, overflow: "hidden" }} />
        <Appear at={t(41)} style={{ marginTop: 6 }}>
          <div style={{ padding: "14px 20px", borderRadius: 20, background: `rgba(254,243,199,${1 - green})`, border: `2px dashed rgba(192,138,30,${1 - green})`, display: "flex", alignItems: "center", gap: 12, opacity: 1 - green * 0.9 }}>
            <Tag size={30} color="#B45309" />
            <Txt size={30} color="#92400E" weight={600}>
              আর ৳১৮০ যোগ করলে অর্ডার করা যাবে
            </Txt>
          </div>
        </Appear>
        <div style={{ marginTop: 16, padding: "18px 0", borderRadius: 999, textAlign: "center", background: green > 0.5 ? "linear-gradient(90deg, #22C55E, #16A34A)" : "#E7E0DA", boxShadow: green > 0.5 ? "0 14px 30px rgba(22,163,74,0.3)" : "none", transform: `scale(${1 + Math.sin(green * Math.PI) * 0.05})` }}>
          <Txt size={34} color={green > 0.5 ? "white" : "#A8A29E"}>
            অর্ডার করুন
          </Txt>
        </div>
      </Glass>
      <Cursor x={840} y={820} at={t(45) - 0.3} />
      <Benefit parts={[[t(47), "ছোট অর্ডারে কুরিয়ার খরচে আর লোকসান হবে না।"]]} top={1010} />
    </>
  );
};

// 5. Custom combo: earrings, bangle and ring fly into a gift box tagged "ঈদ সেট".
const Fly: React.FC<{ at: number; from: [number, number]; to: [number, number]; children: React.ReactNode }> = ({ at, from, to, children }) => {
  const p = useProgress(at - 0.15, at + 0.6, Easing.inOut(Easing.cubic));
  const x = from[0] + (to[0] - from[0]) * p;
  const y = from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 120;
  return <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${1 - p * 0.45})`, opacity: p >= 1 ? 0 : 1 }}>{children}</div>;
};
const Combo: React.FC = () => {
  const lid = useProgress(t(55), t(55) + 0.5);
  const glow = useProgress(t(62) - 0.2, t(62) + 0.4);
  return (
    <>
      <Title at={t(52) - 0.3}>নিজের মতো কম্বো বানান</Title>
      <div style={{ position: "absolute", left: 340, top: 640, width: 400, height: 330 }}>
        <div style={{ position: "absolute", inset: -40, borderRadius: 80, background: `radial-gradient(closest-side, rgba(253,224,150,${0.8 * glow}), rgba(253,224,150,0))` }} />
        <div style={{ position: "absolute", left: 20, top: 90, width: 360, height: 240, borderRadius: 26, background: "linear-gradient(160deg, #2A2224, #141012)", boxShadow: "0 30px 60px rgba(28,21,23,0.3)" }}>
          <div style={{ position: "absolute", left: 160, top: 0, width: 40, height: "100%", background: "linear-gradient(90deg, #FDE68A, #C08A1E)" }} />
        </div>
        <div style={{ position: "absolute", left: 0, top: 90 - 70 * (1 - lid), width: 400, height: 70, borderRadius: 20, background: "linear-gradient(160deg, #3A3033, #1C1517)", transform: `rotate(${(1 - lid) * -14}deg)`, transformOrigin: "0% 100%" }}>
          <div style={{ position: "absolute", left: 180, top: 0, width: 40, height: "100%", background: "linear-gradient(90deg, #FDE68A, #C08A1E)" }} />
          <Gift size={60} color="#FDE68A" style={{ position: "absolute", left: 170, top: -46 }} />
        </div>
      </div>
      <Fly at={t(52)} from={[140, 560]} to={[540, 720]}>
        <Pair size={60} />
      </Fly>
      <Fly at={t(53)} from={[540, 520]} to={[540, 720]}>
        <Bangle size={130} />
      </Fly>
      <Fly at={t(54)} from={[940, 560]} to={[540, 720]}>
        <Ring size={120} />
      </Fly>
      <Pop at={t(56)} style={{ position: "absolute", left: 300, top: 930, width: 480, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "14px 30px", borderRadius: 999, background: "white", border: `3px solid ${GOLD}`, boxShadow: "0 14px 30px rgba(192,138,30,0.25)", whiteSpace: "nowrap" }}>
          <Txt size={32}>ঈদ সেট — একসাথে কম দামে</Txt>
        </div>
      </Pop>
      <Phase from={t(60)} to={t(62)}>
        <div style={{ position: "absolute", left: 90, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <Earring size={50} />
          <X size={60} color={RED} strokeWidth={3} style={{ position: "absolute", top: 10 }} />
        </div>
      </Phase>
      <Benefit
        parts={[[t(60), "একটার বদলে পুরো সেট বিক্রি হয়, অর্ডারের দাম বাড়ে।"]]}
        top={1040}
      />
    </>
  );
};

// 6. Upsell / cross-sell: necklace in the cart, a matching-earrings card, one tap adds it.
const Upsell: React.FC = () => {
  const added = useProgress(t(72) + 0.05, t(72) + 0.5);
  return (
    <>
      <Title at={t(66) - 0.3}>আপসেল · ক্রস-সেল</Title>
      <Glass style={{ position: "absolute", left: 140, top: 500, width: 800, padding: 24, borderRadius: 36, background: "rgba(255,255,255,0.96)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <ShoppingCart size={34} color={ONYX} />
          <Txt size={32}>কার্ট</Txt>
          <div style={{ marginLeft: "auto", minWidth: 46, padding: "2px 12px", borderRadius: 99, background: ONYX, textAlign: "center", transform: `scale(${1 + Math.sin(added * Math.PI) * 0.3})` }}>
            <GoldText size={28}>{added > 0.5 ? "২" : "১"}</GoldText>
          </div>
        </div>
        <Appear at={t(66)} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
          <div style={{ width: 110, height: 100, borderRadius: 20, background: "#ECFDF5", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Necklace size={90} />
          </div>
          <Txt size={32}>নেকলেস</Txt>
          <div style={{ marginLeft: "auto" }}>
            <Bar w={110} h={16} />
          </div>
        </Appear>
        {added > 0 ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 12, opacity: added }}>
            <div style={{ width: 110, height: 100, borderRadius: 20, background: "#ECFDF5", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Pair size={34} gem="#059669" />
            </div>
            <Txt size={32}>মানানসই দুল</Txt>
            <div style={{ marginLeft: "auto" }}>
              <Bar w={110} h={16} />
            </div>
          </div>
        ) : null}
      </Glass>
      <Appear at={t(68)} style={{ position: "absolute", left: 160, top: 790 - added * 0, width: 760, opacity: 1 - added }}>
        <div style={{ padding: 22, borderRadius: 30, background: "linear-gradient(160deg, #2A2224, #141012)", boxShadow: "0 20px 44px rgba(28,21,23,0.3)", display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 100, height: 100, borderRadius: 20, background: "#FFFDF9", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Pair size={34} gem="#059669" />
          </div>
          <div style={{ flex: 1 }}>
            <GoldText size={30}>এই নেকলেসের সাথে মানানসই দুল</GoldText>
          </div>
          <div style={{ width: 70, height: 70, borderRadius: 35, background: "linear-gradient(160deg, #FDE68A, #C08A1E)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Plus size={40} color={ONYX} strokeWidth={3} />
          </div>
        </div>
      </Appear>
      <Cursor x={850} y={855} at={t(72)} />
      <Benefit parts={[[t(73), "কাস্টমার যা খুঁজছিল তার সাথে মানানসই জিনিসও কেনে।"]]} top={1010} />
    </>
  );
};

// 7. Store-wide discount + milestone bar to a gift and free delivery.
const Deals: React.FC = () => {
  const { frame, f } = useTime();
  const fill = interpolate(frame, [f(t(85)), f(t(92))], [0.3, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const done = fill >= 0.999;
  return (
    <>
      <Title at={t(76) - 0.3} size={36}>
        সব পণ্যে একসাথে ছাড় · মাইলস্টোন বার
      </Title>
      <div style={{ position: "absolute", left: 80, top: 500, width: 920, display: "flex", gap: 20 }}>
        {SHOP.map((k, i) => (
          <div key={k} style={{ position: "relative", flex: 1, height: 190, borderRadius: 26, background: "white", boxShadow: "0 10px 24px rgba(0,0,0,0.07)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <Art kind={k} size={84} />
            <Bar w={110} h={10} />
            <Pop at={t(77) + i * 0.12} style={{ position: "absolute", right: -12, top: -18 }}>
              <div style={{ padding: "6px 14px", borderRadius: 999, background: RED, transform: "rotate(8deg)", boxShadow: "0 8px 18px rgba(220,38,38,0.3)" }}>
                <Txt size={24} color="white">
                  ১০% ছাড়
                </Txt>
              </div>
            </Pop>
          </div>
        ))}
      </div>
      <Cursor x={540} y={480} at={t(77) - 0.1} from={[700, 760]} />
      <Appear at={t(81)} style={{ position: "absolute", left: 80, top: 740, width: 920 }}>
        <Glass active={done ? 1 : 0} style={{ padding: "24px 30px", borderRadius: 32, background: "rgba(255,255,255,0.96)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 22 }}>
            <Truck size={36} color={ONYX} />
            <Txt size={31}>{done ? "ফ্রি ডেলিভারি" : "আর ৳২০০ কিনলে ফ্রি ডেলিভারি"}</Txt>
            {done ? <Check size={36} color="#16A34A" strokeWidth={3} /> : null}
          </div>
          <div style={{ position: "relative", height: 30, borderRadius: 15, background: "#F1E9E2" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 15, background: "linear-gradient(90deg, #FDE68A, #D4AF37, #B7862A)", boxShadow: "0 0 18px rgba(212,175,55,0.5)" }} />
            {[
              [0.6, Gift, t(89)],
              [1, Truck, t(92)],
            ].map(([p, Icon, at], i) => {
              const I = Icon as LucideIcon;
              const on = fill >= (p as number) - 0.001;
              return (
                <div key={i} style={{ position: "absolute", left: `${(p as number) * 100}%`, top: -18, transform: "translateX(-50%)", width: 66, height: 66, borderRadius: 33, background: on ? "linear-gradient(160deg, #FDE68A, #C08A1E)" : "white", border: `3px solid ${on ? "#B7862A" : "#E7DDD5"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <I size={32} color={on ? ONYX : "#A8A29E"} />
                </div>
              );
            })}
          </div>
          <div style={{ position: "relative", height: 44, marginTop: 30 }}>
            <div style={{ position: "absolute", left: "60%", transform: "translateX(-50%)" }}>
              <Txt size={26} color={MUTED} weight={600}>
                উপহার
              </Txt>
            </div>
            <div style={{ position: "absolute", right: -10 }}>
              <Txt size={26} color={MUTED} weight={600}>
                ফ্রি ডেলিভারি
              </Txt>
            </div>
          </div>
        </Glass>
      </Appear>
      <Confetti at={t(92) + 0.3} x={900} y={800} />
      <Benefit
        parts={[
          [t(79), "অফার দিতে এক মিনিট লাগে।"],
          [t(86), "আর বার ভরাতে কাস্টমার নিজে থেকেই আরও কেনে।"],
        ]}
        top={1040}
      />
    </>
  );
};

// 8. Data feed → catalog campaign: hundreds of designs ride a gold ribbon into the catalog; then a carousel ad.
const Catalog: React.FC = () => {
  const { frame, f } = useTime();
  const g = frame - f(t(97));
  const slide = interpolate(frame, [f(t(105)), f(t(110))], [0, 2], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <>
      <Title at={t(94) - 0.3}>ডেটা ফিড → ক্যাটালগ ক্যাম্পেইন</Title>
      <Phase from={t(94) - 0.3} to={t(104)}>
        <div style={{ position: "absolute", left: 70, top: 520, width: 330, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
          {Array.from({ length: 30 }).map((_, i) => (
            <Pop key={i} at={t(94) + (i % 10) * 0.06} style={{}}>
              <div style={{ height: 56, borderRadius: 12, background: i % 3 === 0 ? "#FDF2F8" : i % 3 === 1 ? "#FEF9C3" : "#ECFDF5", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Gem size={26} color={i % 2 ? GOLD : "#DB2777"} />
              </div>
            </Pop>
          ))}
          <div style={{ gridColumn: "1 / -1", textAlign: "center", marginTop: 8 }}>
            <Txt size={30}>শত শত ডিজাইন</Txt>
          </div>
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M400 700 C 520 560, 600 900, 700 720" stroke="url(#rib)" strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 - Math.min(1, Math.max(0, g / 18)) * 900} />
          <defs>
            <linearGradient id="rib" x1="0" x2="1">
              <stop offset="0" stopColor="#FDE68A" />
              <stop offset="1" stopColor="#C08A1E" />
            </linearGradient>
          </defs>
        </svg>
        {g > 0
          ? Array.from({ length: 6 }).map((_, i) => {
              const p = ((g - i * 8) % 40) / 40;
              if (g - i * 8 < 0) return null;
              const x = 400 + 300 * p;
              const y = 700 - Math.sin(p * Math.PI * 2) * 90 + 20 * p;
              return (
                <div key={i} style={{ position: "absolute", left: x - 24, top: y - 24, width: 48, height: 48, borderRadius: 12, background: "white", boxShadow: "0 6px 14px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Gem size={24} color={GOLD} />
                </div>
              );
            })
          : null}
        <Appear at={t(101)} style={{ position: "absolute", left: 700, top: 560, width: 300 }}>
          <div style={{ padding: 22, borderRadius: 30, background: "linear-gradient(160deg, #2A2224, #141012)", boxShadow: "0 20px 40px rgba(28,21,23,0.3)", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <Layers size={70} color={GOLD} />
            <GoldText size={32}>ফেসবুক ক্যাটালগ</GoldText>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ width: 60, height: 40, borderRadius: 8, background: "rgba(253,230,138,0.18)" }} />
              ))}
            </div>
          </div>
        </Appear>
      </Phase>
      <Phase from={t(104)}>
        <Phone w={400} h={560} style={{ left: 560, top: 470 }}>
          <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid #EEE" }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: ONYX, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Gem size={22} color={GOLD} />
            </div>
            <Txt size={24}>নীলার জুয়েলারি</Txt>
          </div>
          <div style={{ padding: "14px 18px" }}>
            <Bar w={260} h={12} />
          </div>
          <div style={{ overflow: "hidden", padding: "0 18px" }}>
            <div style={{ display: "flex", gap: 14, transform: `translateX(${-slide * 254}px)` }}>
              {(["ring", "bangle", "earring", "necklace"] as Piece[]).map((k, i) => {
                const hit = k === "earring" && slide > 1.9;
                return (
                  <div key={i} style={{ flex: "none", width: 240, height: 300, borderRadius: 22, background: hit ? "#FDF2F8" : "#FAF5F0", border: hit ? `4px solid ${GOLD}` : "4px solid transparent", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
                    <Art kind={k} size={130} />
                    <Bar w={130} h={12} />
                  </div>
                );
              })}
            </div>
          </div>
        </Phone>
        <div style={{ position: "absolute", left: 90, top: 560 }}>
          <Avatar who="sumaiya" size={190} mood={slide > 1.9 ? "happy" : "calm"} />
        </div>
        <Appear at={t(106)} style={{ position: "absolute", left: 110, top: 780 }}>
          <div style={{ position: "relative", padding: 20, borderRadius: 999, background: "white", boxShadow: "0 12px 28px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", gap: 10 }}>
            <Eye size={34} color={MUTED} />
            <Pair size={34} />
          </div>
        </Appear>
        {slide > 1.9 ? <Glint at={t(110)} x={760} y={700} size={70} /> : null}
      </Phase>
      <Benefit
        parts={[
          [t(97), "শত শত ডিজাইন একটা একটা করে পোস্ট করতে হবে না।"],
          [t(105), "যে কাস্টমার যে ডিজাইন দেখেছিল, তাকে সেটাই বিজ্ঞাপনে দেখানো যায়।"],
        ]}
        top={1050}
      />
    </>
  );
};

// 9. Pixel + server-side tracking: fog over the ad money clears, each sale links back to its ad.
const Tracking: React.FC = () => {
  const { frame } = useTime();
  const on = useProgress(t(114) - 0.2, t(114) + 0.3);
  const clear = useProgress(t(115), t(117));
  const server = useProgress(t(120), t(122));
  const measure = useProgress(t(126) - 0.2, t(126) + 0.4);
  return (
    <>
      <Title at={t(112) - 0.3}>পিক্সেল + সার্ভার-সাইড ট্র্যাকিং</Title>
      {/* ads on the left, orders on the right */}
      <div style={{ position: "absolute", left: 80, top: 520, display: "flex", flexDirection: "column", gap: 24 }}>
        {[0, 1, 2].map((i) => (
          <Glass key={i} style={{ width: 230, padding: 16, borderRadius: 24, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.96)", boxShadow: measure > 0 && i === 1 ? `0 0 0 4px rgba(22,163,74,${measure})` : undefined }}>
            <IconTile icon={Globe} tint={["#93C5FD", "#2563EB"]} size={54} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Txt size={24}>বিজ্ঞাপন {bn(i + 1)}</Txt>
              <Bar w={110} h={9} />
            </div>
          </Glass>
        ))}
      </div>
      <div style={{ position: "absolute", left: 770, top: 520, display: "flex", flexDirection: "column", gap: 24 }}>
        {[0, 1, 2].map((i) => (
          <Glass key={i} style={{ width: 230, padding: 16, borderRadius: 24, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.96)" }}>
            <IconTile icon={Package} tint={GOLD_T} size={54} />
            <Txt size={24}>অর্ডার</Txt>
          </Glass>
        ))}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[
          [0, 1],
          [1, 0],
          [2, 2],
        ].map(([a, b], i) => {
          const p = Math.min(1, Math.max(0, clear * 1.4 - i * 0.2));
          return <path key={i} d={`M770 ${570 + b * 117} C 620 ${570 + b * 117}, 460 ${570 + a * 117}, 310 ${570 + a * 117}`} stroke="#16A34A" strokeWidth="5" fill="none" strokeDasharray="520" strokeDashoffset={520 - p * 520} markerEnd={p > 0.95 ? "url(#arr)" : undefined} />;
        })}
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="#16A34A" />
          </marker>
        </defs>
      </svg>
      {/* fog */}
      <div style={{ position: "absolute", left: 300, top: 500, width: 480, height: 380, opacity: 1 - clear }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: "absolute", left: 40 + i * 70 + Math.sin(frame / 30 + i) * 20, top: 60 + (i % 2) * 120, width: 240, height: 180, borderRadius: 120, background: "rgba(214,211,209,0.85)", filter: "blur(18px)" }} />
        ))}
        <div style={{ position: "absolute", left: 200, top: 120 }}>
          <Txt size={110} color="#A8A29E" weight={800}>
            ?
          </Txt>
        </div>
      </div>
      {/* switch */}
      <div style={{ position: "absolute", left: 250, top: 905, width: 580, display: "flex", justifyContent: "center" }}>
        <Glass style={{ padding: "14px 24px", borderRadius: 999, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.97)" }}>
          <Crosshair size={34} color={ONYX} />
          <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>Pixel + Server-side</span>
          <div style={{ width: 84, height: 46, borderRadius: 23, background: on > 0.5 ? "#16A34A" : "#D6D3D1", position: "relative" }}>
            <div style={{ position: "absolute", top: 5, left: 5 + on * 38, width: 36, height: 36, borderRadius: 18, background: "white" }} />
          </div>
        </Glass>
      </div>
      {/* the browser blocks, the server still reports */}
      <Phase from={t(118)} to={t(124)}>
        <div style={{ position: "absolute", left: 360, top: 560, width: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <Glass style={{ padding: "12px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.97)" }}>
            <ShieldX size={34} color={RED} />
            <Txt size={26}>ব্রাউজার</Txt>
          </Glass>
          <Glass active={server} style={{ padding: "12px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.97)" }}>
            <Server size={34} color="#16A34A" />
            <Txt size={26}>সার্ভার</Txt>
            <Check size={30} color="#16A34A" strokeWidth={3} style={{ opacity: server }} />
          </Glass>
        </div>
      </Phase>
      <Benefit
        parts={[
          [t(116), "কোন বিজ্ঞাপন থেকে বিক্রি এলো, তা বেশি নির্ভুলভাবে জানা যায়।"],
          [t(124), "ফেসবুক সঠিক কাস্টমার খুঁজে পায়, ফলে বিজ্ঞাপনের টাকা কম নষ্ট হয়।"],
        ]}
        top={1010}
      />
    </>
  );
};

// 10. Courier automation: confirm → booked, tracking code, steps go green.
const STEPS: [string, number][] = [
  ["কুরিয়ারে", 131],
  ["পথে", 135],
  ["ডেলিভার্ড", 138],
];
const Courier: React.FC = () => {
  const booked = useProgress(t(130), t(131));
  return (
    <>
      <Title at={t(129) - 0.3}>কুরিয়ার অটোমেশন</Title>
      <Glass style={{ position: "absolute", left: 140, top: 500, width: 800, padding: 26, borderRadius: 36, background: "rgba(255,255,255,0.96)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 96, height: 96, borderRadius: 20, background: "#FDF2F8", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${booked * 520}px) scale(${1 - booked * 0.3})`, opacity: 1 - booked * 0.9 }}>
            <Package size={54} color="#B7862A" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Txt size={30}>অর্ডার</Txt>
            <Bar w={200} />
          </div>
          <div style={{ marginLeft: "auto", padding: "14px 26px", borderRadius: 999, background: booked > 0.5 ? "linear-gradient(90deg, #22C55E, #16A34A)" : ONYX, display: "flex", alignItems: "center", gap: 10 }}>
            {booked > 0.5 ? <PackageCheck size={30} color="white" /> : null}
            <Txt size={28} color={booked > 0.5 ? "white" : "#FDE68A"}>
              {booked > 0.5 ? "বুকড" : "অর্ডার কনফার্ম"}
            </Txt>
          </div>
        </div>
        <Appear at={t(131)} style={{ marginTop: 22, padding: "14px 20px", borderRadius: 20, background: "#FAF5F0", display: "flex", alignItems: "center", gap: 14 }}>
          <Truck size={34} color={ONYX} />
          <Txt size={28}>ট্র্যাকিং কোড</Txt>
          <div style={{ marginLeft: "auto", display: "flex", gap: 3, height: 40, alignItems: "stretch" }}>
            {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1].map((w, i) => (
              <div key={i} style={{ width: w * 2.5, background: ONYX }} />
            ))}
          </div>
        </Appear>
      </Glass>
      <Cursor x={800} y={560} at={t(129)} />
      <div style={{ position: "absolute", left: 120, top: 830, width: 840, display: "flex", alignItems: "center" }}>
        {STEPS.map(([label, w], i) => (
          <React.Fragment key={label}>
            {i > 0 ? <StepLine at={t(w)} /> : null}
            <Step label={label} at={t(w)} />
          </React.Fragment>
        ))}
      </div>
      <Benefit
        parts={[
          [t(131) + 0.3, "একটা একটা করে ঠিকানা তুলতে হয় না।"],
          [t(134), "কোন পার্সেল কোথায়, এক নজরে দেখা যায়।"],
        ]}
        top={1010}
      />
    </>
  );
};
const Step: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const p = useProgress(at - 0.2, at + 0.2);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 170 }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: p > 0.5 ? "linear-gradient(160deg, #86EFAC, #16A34A)" : "#E7E0DA", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + Math.sin(p * Math.PI) * 0.15})` }}>
        <Check size={38} color="white" strokeWidth={3} />
      </div>
      <Txt size={28} color={p > 0.5 ? INK : "#A8A29E"}>
        {label}
      </Txt>
    </div>
  );
};
const StepLine: React.FC<{ at: number }> = ({ at }) => {
  const p = useProgress(at - 0.6, at - 0.1);
  return (
    <div style={{ flex: 1, height: 8, borderRadius: 4, background: "#E7E0DA", marginBottom: 46, overflow: "hidden" }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: "#16A34A" }} />
    </div>
  );
};

// 11. Courier accounts in a mirror: every line checks out.
const LEDGER: [string, LucideIcon, number][] = [
  ["COD", Wallet, 141],
  ["ডেলিভারি চার্জ", Truck, 148],
  ["রিটার্ন", Package, 150],
  ["হাতে এলো", Wallet, 146],
];
const Mirror: React.FC = () => {
  const shine = useProgress(t(152), t(153) + 0.3);
  return (
    <>
      <Title at={t(140) - 0.3} size={36}>
        কুরিয়ারের সব হিসাব — আয়নার মতো স্বচ্ছ
      </Title>
      <div style={{ position: "absolute", left: 210, top: 490, width: 660, height: 500, borderRadius: "330px 330px 40px 40px", padding: 14, background: "linear-gradient(160deg, #FDE68A, #C08A1E 50%, #FDE68A)", boxShadow: "0 30px 60px rgba(192,138,30,0.3)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: "320px 320px 30px 30px", background: "linear-gradient(160deg, #F8FAFC, #E0F2FE 55%, #F8FAFC)", overflow: "hidden", padding: "120px 70px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
          {LEDGER.map(([label, Icon, w], i) => (
            <Appear key={label} at={t(140) + i * 0.25} style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Icon size={32} color={ONYX} />
              <span style={{ fontFamily: label === "COD" ? fonts.ui : fonts.display, fontWeight: 700, fontSize: 30, color: INK }}>{label}</span>
              <div style={{ marginLeft: "auto" }}>
                <Bar w={110} h={14} color="#CBD5E1" />
              </div>
              <Tick at={t(w)} />
            </Appear>
          ))}
          <div style={{ position: "absolute", left: `${-40 + shine * 140}%`, top: -40, width: 120, height: 700, transform: "rotate(20deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.9), rgba(255,255,255,0))" }} />
        </div>
      </div>
      <Benefit
        parts={[
          [t(143), "কুরিয়ারের সাথে টাকা মেলানো নিয়ে আর মাথাব্যথা নেই।"],
          [t(151), "কোন অর্ডারের টাকা এসেছে, কোনটা বাকি, সব পরিষ্কার।"],
        ]}
        top={1020}
      />
    </>
  );
};
const Tick: React.FC<{ at: number }> = ({ at }) => {
  const p = useEnter(at);
  return (
    <div style={{ width: 44, height: 44, borderRadius: 22, background: "#16A34A", display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
      <Check size={28} color="white" strokeWidth={3.2} />
    </div>
  );
};

// 12. Digital receipt with the shop's own brand; the customer smiles and comes back.
const ReceiptScene: React.FC = () => {
  const back = useProgress(t(164) - 0.2, t(164) + 0.4);
  return (
    <>
      <Title at={t(155) - 0.3}>ডিজিটাল রসিদ</Title>
      <Phone w={420} h={570} style={{ left: 520, top: 470 }}>
        <ShopHead size={26} />
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Receipt size={30} color={GOLD} />
            <Txt size={28}>রসিদ</Txt>
            <div style={{ marginLeft: "auto" }}>
              <Bar w={90} h={12} />
            </div>
          </div>
          <div style={{ height: 2, background: "#EEE5DD" }} />
          <Appear at={t(156)} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Pair size={26} />
            <Txt size={28}>দুল</Txt>
            <div style={{ marginLeft: "auto" }}>
              <Price v="১২০" size={28} />
            </div>
          </Appear>
          <Appear at={t(157)} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Bangle size={46} />
            <Txt size={28}>চুড়ি</Txt>
            <div style={{ marginLeft: "auto" }}>
              <Bar w={80} h={14} />
            </div>
          </Appear>
          <div style={{ height: 2, background: "#EEE5DD" }} />
          <Appear at={t(158)} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Txt size={26} color={MUTED} weight={600}>
              অর্ডার নম্বর
            </Txt>
            <div style={{ marginLeft: "auto" }}>
              <Bar w={100} h={14} />
            </div>
          </Appear>
          <Pop at={t(160)} style={{ alignSelf: "center", marginTop: 6 }}>
            <div style={{ padding: "8px 24px", borderRadius: 999, border: "3px solid #16A34A", transform: "rotate(-6deg)", display: "flex", alignItems: "center", gap: 8 }}>
              <Check size={28} color="#16A34A" strokeWidth={3} />
              <Txt size={26} color="#16A34A">
                অর্ডার কনফার্ম
              </Txt>
            </div>
          </Pop>
        </div>
      </Phone>
      <div style={{ position: "absolute", left: 120, top: 560 }}>
        <Avatar who="sumaiya" size={240} mood="happy" />
        <Pop at={t(162)} style={{ position: "absolute", left: 180, top: -10 }}>
          <Heart size={64} color="#DB2777" fill="#F472B6" />
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 140, top: 840, opacity: back, transform: `translateX(${(1 - back) * -40}px)` }}>
        <Glass style={{ padding: "12px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.97)" }}>
          <Store size={32} color={ONYX} />
          <Txt size={28}>আবার এলো</Txt>
        </Glass>
      </div>
      <Benefit
        parts={[
          [t(158), "কাস্টমারের আস্থা বাড়ে, শপকে পেশাদার দেখায়,"],
          [t(162), "আর দুই পক্ষের হাতেই অর্ডারের প্রমাণ থাকে।"],
        ]}
        top={1060}
      />
    </>
  );
};

// 13. Every feature strung on one gold necklace, Nila smiles, call to action.
const BEADS: LucideIcon[] = [ShoppingCart, Gift, Plus, BadgePercent, Truck, Layers, Crosshair, PackageCheck, Wallet, Receipt];
const Finale: React.FC = () => {
  const { frame, f } = useTime();
  const glow = 0.5 + 0.5 * Math.sin(frame / 10);
  return (
    <>
      <Title at={t(166) - 0.3} size={38}>
        জুয়েলারি ব্যবসার সব দরকার — এক ওয়েবসাইটে
      </Title>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M90 500 Q540 1000 990 500" stroke={GOLD} strokeWidth="5" fill="none" strokeDasharray="1300" strokeDashoffset={1300 - interpolate(frame, [f(t(166)) - 10, f(t(166)) + 20], [0, 1300], clamp)} />
      </svg>
      {BEADS.map((Icon, i) => {
        const p = (i + 0.5) / BEADS.length;
        const x = 90 + 900 * p;
        const y = 500 + 4 * 250 * p * (1 - p) * 0.98;
        return (
          <Pop key={i} at={t(166) + i * 0.12} style={{ position: "absolute", left: x - 38, top: y - 38 }}>
            <div style={{ width: 76, height: 76, borderRadius: 38, background: "linear-gradient(160deg, #2A2224, #141012)", border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(28,21,23,0.25)" }}>
              <Icon size={36} color="#FDE68A" />
            </div>
          </Pop>
        );
      })}
      <Pop at={t(168)} style={{ position: "absolute", left: 470, top: 770 }}>
        <svg width={140} height={170} viewBox="0 0 40 50">
          <path d="M20 2 L36 20 L20 48 L4 20 Z" fill="#DB2777" stroke={GOLD} strokeWidth="2.4" />
          <path d="M20 4 L28 20 L20 42" fill={`rgba(255,255,255,${0.25 + 0.25 * glow})`} />
        </svg>
      </Pop>
      <Glint at={t(169)} x={540} y={790} size={90} />
      <Glint at={t(170)} x={300} y={680} size={60} />
      <Glint at={t(171)} x={800} y={690} size={60} />
      <div style={{ position: "absolute", left: 110, top: 820 }}>
        <Appear at={t(167)}>
          <Avatar who="nila" size={190} mood="happy" />
        </Appear>
      </div>
      <Appear at={t(172)} style={{ position: "absolute", left: 50, width: 890, top: 1010, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", padding: "22px 50px", borderRadius: 999, background: "linear-gradient(90deg, #C08A1E, #E3B341 50%, #C08A1E)", boxShadow: "0 20px 44px rgba(192,138,30,0.4)", overflow: "hidden", display: "flex", alignItems: "center", gap: 16, whiteSpace: "nowrap" }}>
          <Sparkles size={40} color={ONYX} />
          <Txt size={44} color={ONYX} weight={800}>
            আজই নিজের জুয়েলারি শপ খুলুন
          </Txt>
          <Sweep from={t(173)} to={t(173) + 1.2} />
        </div>
      </Appear>
    </>
  );
};

// ---------- assembly ----------

const SCENES: [start: number, comp: React.FC][] = [
  [0, Hook],
  [t(18), Storm],
  [t(32), Solution],
  [t(38), MinOrder],
  [t(52), Combo],
  [t(66), Upsell],
  [t(76), Deals],
  [t(94), Catalog],
  [t(112), Tracking],
  [t(129), Courier],
  [t(140), Mirror],
  [t(155), ReceiptScene],
  [t(166), Finale],
];
const PRE = 0.45;

const cues: Cue[] = [
  ...SCENES.slice(1).map(([s]): Cue => [s - 0.5, "whoosh"]),
  [W[0], "pop"],
  [W[4], "stamp"],
  [W[18], "pop"],
  [W[21], "pop"],
  [W[24], "pop"],
  [W[30], "stamp"],
  [W[32], "ding"],
  [W[41], "pop"],
  [W[45] - 0.3, "tick"],
  [W[47], "ding"],
  [W[52] + 0.4, "pop"],
  [W[53] + 0.4, "pop"],
  [W[54] + 0.4, "pop"],
  [W[56], "ding"],
  [W[68], "pop"],
  [W[72], "tick"],
  [W[73], "ding"],
  ...[0, 1, 2, 3].map((k): Cue => [W[77] + k * 0.12, "pop"]),
  [W[89], "ding"],
  [W[92] + 0.3, "ding"],
  [W[101], "pop"],
  [W[110], "ding"],
  [W[114], "tick"],
  [W[116], "ding"],
  [W[121], "pop"],
  [W[129], "tick"],
  [W[131], "ding"],
  [W[135], "pop"],
  [W[138], "ding"],
  [W[141], "pop"],
  [W[146], "pop"],
  [W[148], "pop"],
  [W[150], "pop"],
  [W[152], "ding"],
  [W[160], "stamp"],
  [W[162], "pop"],
  [W[168], "ding"],
  [W[172], "pop"],
];

export const Video29: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, zoom: 2, overflow: "hidden" }}>
          <JBackground />
          {SCENES.map(([start, Comp], i) => {
            const last = i === SCENES.length - 1;
            const from = Math.max(0, start - PRE);
            const to = last ? TOTAL_SECONDS_29 + 1 : SCENES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last}>
                <Comp />
              </SlideScene>
            );
          })}
          <Caption />
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-jewelry.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
