// "পার্লার পার্টনারশিপ প্রস্তাব" — মুদারাবাহ ট্রেড লিমিটেড, 9:16 reel (1080x1920, rendered natively).
// One narrator (Rimjhim). Spoken text comes from src/v33/timeline.ts; chips, table rows and labels are the
// proposal's own on-screen text. Brand: Mudarabah green with the logo's orange/gold as the warm accent.
// Real product photos from public/products (the UI icons baked into some are cropped away).
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
// Sound effects only in silent gaps between lines. Render with --concurrency=1 (several tabs drop paint tiles).
import React from "react";
import { Audio } from "@remotion/media";
import {
  ArrowRight,
  BadgeCheck,
  BadgePercent,
  Banknote,
  CalendarDays,
  Check,
  Clock,
  Crown,
  Gem,
  Hand,
  Handshake,
  Heart,
  Info,
  MessageCircle,
  Package,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Glass, IconTile, PaletteProvider, Pop, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { SlideScene, T_OUT } from "../v24/transition";
import { audioDuration, DISPLAY, GAPS, LINES, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_33 = audioDuration + tail;
const VW = 1080;
const VH = 1920;
const INK = "#3D1029";
const MUTED = "#8A5A72";
const RED = "#DC2626";
const GREEN: [string, string] = ["#F9A8D4", "#DB2777"];
const TEAL: [string, string] = ["#E9D5FF", "#A855F7"];
const GOLD: [string, string] = ["#FDE68A", "#D97706"];
const GREY: [string, string] = ["#E5E7EB", "#9CA3AF"];
const LOGO = staticFile("logo.jpeg");

// ---------- caption card ----------

// Narrator parts drawn inside the scene (greeting, one-line offer, section titles, FAQ, closing).
const IN_SCENE: [number, number][] = [
  [2, 7], [67, 86], [117, 119], [262, 264], [333, 335], [387, 392], [495, 501], [555, 686], [695, 709],
];
const inScene = (i: number) => IN_SCENE.some(([a, b]) => i >= a && i <= b);
const CAP = LINES.filter(([a]) => !inScene(a));

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  let k = -1;
  CAP.forEach(([a], i) => {
    if (frame >= fr(t(a)) - 8) k = i;
  });
  if (k < 0) return null;
  const [a, b] = CAP[k];
  const nextCap = k + 1 < CAP.length ? t(CAP[k + 1][0]) : Infinity;
  const nextIn = Math.min(...IN_SCENE.map(([s0]) => t(s0)).filter((s0) => s0 > t(b)));
  const hideAt = Math.min(nextCap, nextIn, audioDuration);
  const prev = k > 0 ? CAP[k - 1][1] : -1;
  const joined = k > 0 && !IN_SCENE.some(([s0]) => s0 > prev && s0 < a);
  const inn = joined ? 1 : interpolate(frame, [fr(t(a)) - 14, fr(t(a)) - 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = hideAt === nextCap ? 1 : interpolate(frame, [fr(hideAt) - 14, fr(hideAt) - 4], [1, 0], clamp);
  const o = Math.min(inn, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 50, top: 1150, width: 890, opacity: o, transform: `translateY(${(1 - inn) * 26}px)` }}>
      <Glass style={{ padding: "22px 30px 22px 22px", borderRadius: 40, display: "flex", gap: 24, alignItems: "center", minHeight: 190, background: "rgba(255,255,255,0.95)" }}>
        <div style={{ flex: "none", width: 112, height: 112, borderRadius: 30, background: "white", boxShadow: "0 8px 20px rgba(131,24,67,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <LogoIcon width={88} />
        </div>
        <div style={{ flex: 1, minHeight: 110, display: "flex", alignItems: "center" }}>
          <Say key={a} from={a} to={b} size={44} align="left" />
        </div>
      </Glass>
    </div>
  );
};

// ---------- shared pieces ----------

// The two-figure mark of the logo (crop of the 1070x1070 file: x 330-740, y 250-545).
const LogoIcon: React.FC<{ width: number }> = ({ width }) => {
  const k = width / 410;
  return (
    <div style={{ width, height: 295 * k, overflow: "hidden", position: "relative" }}>
      <Img src={LOGO} style={{ position: "absolute", width: 1070 * k, left: -330 * k, top: -250 * k, mixBlendMode: "multiply" }} />
    </div>
  );
};

// Full logo with wordmark (crop x 60-1010, y 230-830).
const LogoFull: React.FC<{ width: number }> = ({ width }) => {
  const k = width / 950;
  return (
    <div style={{ width, height: 600 * k, overflow: "hidden", position: "relative" }}>
      <Img src={LOGO} style={{ position: "absolute", width: 1070 * k, left: -60 * k, top: -230 * k, mixBlendMode: "multiply" }} />
    </div>
  );
};

const Txt: React.FC<{ size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, weight = 700, color = INK, children, style }) => (
  <span style={{ fontFamily: fonts.display, fontWeight: weight, fontSize: size, color, lineHeight: 1.22, ...style }}>{children}</span>
);

const Grad: React.FC<{ children: React.ReactNode; size: number; gold?: boolean; style?: React.CSSProperties }> = ({ children, size, gold, style }) => (
  <span
    style={{
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.22,
      backgroundImage: gold ? "linear-gradient(90deg, #D97706, #B45309)" : "linear-gradient(90deg, #DB2777, #A855F7)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

const Phase: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = Infinity, children }) => {
  const { frame, f } = useTime();
  const i = interpolate(frame, [f(from) - 12, f(from) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = to === Infinity ? 0 : interpolate(frame, [f(to) - 12, f(to)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  if (i <= 0 || o >= 1) return null;
  return <AbsoluteFill style={{ opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 24}px)` }}>{children}</AbsoluteFill>;
};

const Chip: React.FC<{ icon: LucideIcon; tint?: [string, string]; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ icon, tint = GREEN, children, size = 30, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "10px 24px 10px 10px", borderRadius: 999, background: "rgba(255,255,255,0.97)", boxShadow: "0 12px 28px rgba(131,24,67,0.12)", ...style }}>
    <IconTile icon={icon} tint={tint} size={size * 1.9} />
    <Txt size={size}>{children}</Txt>
  </div>
);

// Product photos (hair clips sent for this reel + earlier earrings). Each drifts slowly and catches a light sweep now and then.
const PHOTOS: string[] = [
  "products/parlour/clip2.jpg",
  "products/parlour/clip1.jpg",
  "products/parlour/clip3.jpg",
  "products/parlour/clip5.jpg",
  "products/parlour/clip4.jpg",
  "products/earrings.jpg",
  "products/earrings-green.jpg",
  "products/parlour/clip-hair.jpg",
];
const Photo: React.FC<{ k: number; w: number; h: number; style?: React.CSSProperties; still?: boolean }> = ({ k, w, h, style, still }) => {
  const frame = useCurrentFrame();
  const src = PHOTOS[k % PHOTOS.length];
  const z = still ? 1.02 : 1.06 + 0.04 * Math.sin(frame / 70 + k * 1.7);
  const dx = still ? 0 : Math.sin(frame / 90 + k) * 2;
  const cyc = (frame + k * 37) % 150;
  const shine = interpolate(cyc, [0, 40], [-0.6, 1.6], clamp);
  return (
    <div style={{ width: w, height: h, borderRadius: 28, overflow: "hidden", border: "5px solid white", boxShadow: "0 18px 40px rgba(131,24,67,0.2)", background: "#FDF2F8", position: "relative", ...style }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z}) translateX(${dx}%)` }} />
      <div style={{ position: "absolute", top: -h, left: shine * w - w * 0.3, width: w * 0.28, height: h * 3, transform: "rotate(25deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))", pointerEvents: "none" }} />
    </div>
  );
};

// Endless strip of product photos sliding left.
const Marquee: React.FC<{ y: number; size: number; speed?: number; from?: number; width?: number }> = ({ y, size, speed = 2.2, from = 0, width = VW }) => {
  const frame = useCurrentFrame();
  const gap = 22;
  const step = size + gap;
  const total = step * PHOTOS.length;
  const off = (frame * speed + from) % total;
  return (
    <div style={{ position: "absolute", left: 0, top: y, width, height: size + 20, overflow: "hidden" }}>
      {[0, 1, 2].flatMap((rep) =>
        PHOTOS.map((_, k) => {
          const x = rep * total + k * step - off;
          if (x < -step || x > width + step) return null;
          return <Photo key={`${rep}-${k}`} k={k} w={size} h={size} still style={{ position: "absolute", left: x, top: 6 }} />;
        }),
      )}
    </div>
  );
};

const Corner: React.FC = () => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 300, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Glass style={{ padding: "8px 22px 8px 12px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.95)" }}>
      <LogoIcon width={56} />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: "#831843" }}>মুদারাবাহ ট্রেড লিমিটেড</span>
    </Glass>
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 999, background: "rgba(255,255,255,0.85)" }}>
      <Gem size={22} color="#D97706" />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: MUTED }}>পার্লার পার্টনারশিপ</span>
    </div>
  </div>
);

// [x, speed px/frame, size, phase, heart?] for the drifting petals and hearts.
const FLOAT: [number, number, number, number, boolean][] = Array.from({ length: 14 }, (_, i) => [
  (i * 263) % 1040,
  0.9 + ((i * 7) % 5) * 0.25,
  22 + ((i * 11) % 4) * 8,
  ((i * 37) % 100) / 100,
  i % 3 === 0,
]);

const VBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const d = (p: number, a: number, ph = 0) => Math.sin(frame / p + ph) * a;
  return (
    <AbsoluteFill style={{ background: "#FFF7FA", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1100, height: 1100, left: -420 + d(130, 50), top: -180 + d(150, 40, 1), background: "radial-gradient(closest-side, rgba(249,168,212,0.45), rgba(249,168,212,0))" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(140, 50, 2), top: 640 + d(120, 50, 3), background: "radial-gradient(closest-side, rgba(253,214,140,0.42), rgba(253,214,140,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -200 + d(160, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(216,180,254,0.22), rgba(216,180,254,0))" }} />
      {FLOAT.map(([x0, sp, sz, ph, kind], i) => {
        const y = VH + 80 - ((frame * sp + ph * 2400) % (VH + 200));
        const x = x0 + Math.sin(frame / 50 + ph * 9) * 40;
        const rot = Math.sin(frame / 40 + i) * 30;
        const o = 0.35 + 0.2 * Math.sin(frame / 30 + i);
        return kind ? (
          <Heart key={i} size={sz} color="#F472B6" fill="#FBCFE8" style={{ position: "absolute", left: x, top: y, opacity: o, transform: `rotate(${rot}deg)` }} />
        ) : (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz * 0.7, borderRadius: "70% 0 70% 0", background: "linear-gradient(135deg, #FBCFE8, #F9A8D4)", opacity: o, transform: `rotate(${rot + 45}deg)` }} />
        );
      })}
    </AbsoluteFill>
  );
};

// Ring of small sparks flying out once, used when something important appears.
const Burst: React.FC<{ x: number; y: number; at: number; r?: number; n?: number }> = ({ x, y, at, r = 120, n = 10 }) => {
  const { frame, f } = useTime();
  const g = frame - f(at);
  if (g < 0 || g > 30) return null;
  const p = Easing.out(Easing.cubic)(g / 30);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.3;
        const d = r * p;
        return (
          <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d - 6, top: y + Math.sin(a) * d - 6, width: 12, height: 12, borderRadius: i % 2 ? "50%" : 3, background: i % 3 === 0 ? "#F59E0B" : "#EC4899", opacity: 1 - p, transform: `rotate(${45 + g * 6}deg) scale(${1 - p * 0.5})` }} />
        );
      })}
    </>
  );
};

const Sparkle: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 34 }) => {
  const { frame, f } = useTime();
  const g = frame - f(at);
  if (g < 0) return null;
  const tw = 0.6 + 0.4 * Math.abs(Math.sin(g / 14 + x));
  return <Sparkles size={size} color="#EC4899" style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, g / 8) * tw, transform: `scale(${0.8 + 0.2 * tw})` }} />;
};

// Section title at the top of a section (the caption card is hidden while it is read).
const SectionTitle: React.FC<{ from: number; to: number; icon: LucideIcon; tint?: [string, string]; badge?: string }> = ({ from, to, icon, tint = GREEN, badge }) => (
  <Appear at={t(from) - 0.3} style={{ position: "absolute", left: 60, top: 390, width: 960 }}>
    <div style={{ position: "relative", padding: 3, borderRadius: 36, background: "linear-gradient(120deg, #F9A8D4, #DB2777, #F59E0B)", boxShadow: "0 18px 40px rgba(131,24,67,0.18)" }}>
      <div style={{ borderRadius: 33, background: "rgba(255,250,252,0.98)", padding: "16px 24px", display: "flex", alignItems: "center", gap: 20, overflow: "hidden", position: "relative" }}>
        <IconTile icon={icon} tint={tint} size={74} />
        <div style={{ flex: 1 }}>
          <Say from={from} to={to} size={46} align="left" />
        </div>
        {badge ? (
          <div style={{ padding: "6px 18px", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #D97706)", fontFamily: fonts.body, fontWeight: 700, fontSize: 24, color: "white" }}>{badge}</div>
        ) : null}
        <Sweep from={t(from) + 0.3} to={t(from) + 1.3} strength={0.45} />
      </div>
      <Burst x={60} y={50} at={t(from) - 0.1} r={110} />
    </div>
  </Appear>
);

// ---------- 1. hook: the proposal title, jewellery, the greeting ----------

// [photo, x, y, rotation, appear (s), w, h] — five clips fanned behind each other.
const HOOK_FAN: [number, number, number, number, number, number, number][] = [
  [1, 40, 110, -12, 0.25, 230, 290],
  [4, 810, 110, 12, 0.35, 230, 290],
  [2, 190, 50, -6, 0.15, 260, 330],
  [3, 630, 50, 6, 0.2, 260, 330],
  [0, 390, 0, 0, 0.05, 300, 380],
];

const Hook: React.FC = () => {
  const { frame } = useTime();
  const float = (k: number) => Math.sin(frame / 30 + k) * 6;
  return (
    <>
      <Appear at={0} style={{ position: "absolute", left: 60, top: 400, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 22px", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #D97706)", boxShadow: "0 12px 26px rgba(217,119,6,0.3)" }}>
          <Gem size={34} color="white" />
          <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 30, color: "white" }}>পার্লার মালিকদের জন্য</span>
        </div>
        <Grad size={86} style={{ textAlign: "center" }}>
          পার্লার পার্টনারশিপ প্রস্তাব
        </Grad>
      </Appear>
      <div style={{ position: "absolute", left: 0, top: 620, width: VW, height: 500 }}>
        <div style={{ position: "absolute", left: VW / 2 - 260, top: 0, width: 520, height: 520, borderRadius: "50%", background: "conic-gradient(from " + frame * 1.5 + "deg, rgba(244,114,182,0.0), rgba(244,114,182,0.45), rgba(253,214,140,0.5), rgba(244,114,182,0.0))", filter: "blur(18px)" }} />
        {HOOK_FAN.map(([k, x, y, r, at, w, h]) => {
          const p = interpolate(frame, [at * 30, at * 30 + 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return (
            <div key={k} style={{ position: "absolute", left: x, top: y + float(k) + (1 - p) * 300, opacity: p, transform: `rotate(${r * p + (1 - p) * r * 3}deg)`, zIndex: k === 0 ? 2 : 1 }}>
              <Photo k={k} w={w} h={h} />
            </div>
          );
        })}
        <Sparkle x={250} y={40} at={0.6} />
        <Sparkle x={780} y={420} at={0.8} />
        <Sparkle x={860} y={30} at={1.0} size={28} />
        <Burst x={VW / 2} y={250} at={0.5} r={300} n={16} />
      </div>
      <Appear at={t(2) - 0.2} style={{ position: "absolute", left: 50, top: 1150, width: 890 }}>
        <Glass style={{ padding: "26px 32px", borderRadius: 40, background: "rgba(255,255,255,0.96)", display: "flex", flexDirection: "column", gap: 6 }}>
          <Say from={2} to={5} size={54} align="left" hi={[3, 4, 5]} />
          <Say from={6} to={7} size={44} align="left" />
        </Glass>
      </Appear>
    </>
  );
};

// ---------- 2. your parlour and your customers ----------

const SERVICES: [number, LucideIcon, string, [string, string]][] = [
  [15, Sparkles, "ফেসিয়াল", GREEN],
  [16, Scissors, "হেয়ার কাট", TEAL],
  [18, Hand, "মেহেদি", GOLD],
  [19, Crown, "পার্টি বা বিয়ের সাজ", GREEN],
];

const Parlour: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Phase from={t(8)} to={t(30)}>
        {/* mirror */}
        <Appear at={t(8)} style={{ position: "absolute", left: 340, top: 420, width: 400, height: 500 }}>
          <div style={{ width: 400, height: 500, borderRadius: "200px 200px 40px 40px", background: "linear-gradient(160deg, #FFFFFF, #FCE7F3)", border: "10px solid #D4A017", boxShadow: `0 0 ${50 + Math.sin(frame / 10) * 8}px rgba(253,214,140,0.7), 0 24px 50px rgba(131,24,67,0.18)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
            <Users size={180} color="#DB2777" strokeWidth={1.2} />
            <div style={{ position: "absolute", left: -60, top: 0, width: 120, height: 600, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.7), rgba(255,255,255,0))", transform: `translateX(${((frame % 120) / 120) * 600}px) rotate(18deg)` }} />
          </div>
        </Appear>
        {SERVICES.map(([i, icon, label, tint], k) => {
          const pos: [number, number][] = [[70, 450], [700, 470], [60, 800], [650, 820]];
          return (
            <Appear key={label} at={t(i)} style={{ position: "absolute", left: pos[k][0], top: pos[k][1] }}>
              <Chip icon={icon} tint={tint} size={30}>
                {label}
              </Chip>
            </Appear>
          );
        })}
        <div style={{ position: "absolute", left: 60, width: 960, top: 980, display: "flex", justifyContent: "center", gap: 20 }}>
          <Pop at={t(26)}>
            <Chip icon={BadgeCheck} size={30}>
              দক্ষতা
            </Chip>
          </Pop>
          <Pop at={t(28)}>
            <Chip icon={Heart} tint={GOLD} size={30}>
              যত্ন
            </Chip>
          </Pop>
        </div>
      </Phase>
      <Phase from={t(30)}>
        <div style={{ position: "absolute", left: 60, width: 960, top: 430, display: "flex", justifyContent: "center", gap: 30 }}>
          {[0, 1, 2].map((k) => (
            <Pop key={k} at={t(31) + k * 0.15}>
              <div style={{ width: 200, height: 200, borderRadius: "50%", background: ["#FCE7F3", "#FEF3C7", "#F3E8FF"][k], display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", boxShadow: "0 14px 30px rgba(131,24,67,0.14)" }}>
                <svg viewBox="0 0 100 100" width={170} height={170}>
                  <circle cx="50" cy="38" r="20" fill={["#DB2777", "#D97706", "#A855F7"][k]} opacity={0.75} />
                  <path d="M12 100 C 12 72, 28 60, 50 60 C 72 60, 88 72, 88 100 Z" fill={["#DB2777", "#D97706", "#A855F7"][k]} opacity={0.75} />
                </svg>
              </div>
            </Pop>
          ))}
        </div>
        <div style={{ position: "absolute", left: 60, width: 960, top: 690, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          <Appear at={t(36)}>
            <Chip icon={Sparkles} size={34}>
              ফ্যাশন-সচেতন
            </Chip>
          </Appear>
          <Appear at={t(38)}>
            <Chip icon={TrendingUp} tint={TEAL} size={34}>
              নতুন ট্রেন্ড খোঁজেন
            </Chip>
          </Appear>
          <Appear at={t(42)}>
            <Chip icon={Heart} tint={GOLD} size={34}>
              আপনার পরামর্শে ভরসা করেন
            </Chip>
          </Appear>
        </div>
      </Phase>
    </>
  );
};

// ---------- 3. a partnership, a new income path ----------

const Path: React.FC = () => {
  const link = useProgress(t(55), t(56) + 0.4);
  const rise = useProgress(t(63), t(66), Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 960, top: 450, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Appear at={t(52)}>
          <Glass style={{ width: 300, padding: "26px 20px", borderRadius: 36, background: "white", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <LogoIcon width={160} />
            <Txt size={30}>মুদারাবাহ</Txt>
          </Glass>
        </Appear>
        <div style={{ flex: 1, height: 10, margin: "0 -6px", borderRadius: 5, background: "#FCE7F3", position: "relative" }}>
          <div style={{ width: `${link * 100}%`, height: "100%", borderRadius: 5, background: "linear-gradient(90deg, #DB2777, #F59E0B)" }} />
          <div style={{ position: "absolute", left: "50%", top: -50, transform: `translateX(-50%) scale(${0.6 + 0.4 * link})`, opacity: link, width: 100, height: 100, borderRadius: "50%", background: "white", boxShadow: "0 12px 26px rgba(131,24,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Handshake size={56} color="#DB2777" />
          </div>
        </div>
        <Appear at={t(53)}>
          <Glass style={{ width: 300, padding: "26px 20px", borderRadius: 36, background: "white", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <IconTile icon={Store} tint={GOLD} size={130} />
            <Txt size={30}>আপনার পার্লার</Txt>
          </Glass>
        </Appear>
      </div>
      {/* the counter, with a rising path */}
      <Appear at={t(59)} style={{ position: "absolute", left: 140, top: 820, width: 800, height: 290 }}>
        <svg width={800} height={290} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x="0" y="170" width="800" height="120" rx="26" fill="#831843" opacity={0.9} />
          <rect x="0" y="160" width="800" height="26" rx="13" fill="#D4A017" />
          <path d={`M 120 160 C 300 ${160 - 60 * rise}, 420 ${150 - 120 * rise}, ${120 + 560 * rise} ${160 - 150 * rise}`} stroke="#DB2777" strokeWidth={14} fill="none" strokeLinecap="round" opacity={rise > 0 ? 1 : 0} />
        </svg>
        <div style={{ position: "absolute", left: 120 + 560 * rise - 30, top: 160 - 150 * rise - 30, opacity: rise, transform: `rotate(-25deg)` }}>
          <ArrowRight size={60} color="#DB2777" strokeWidth={3} />
        </div>
        <Pop at={t(63)} style={{ position: "absolute", left: 40, top: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 28px 12px 14px", borderRadius: 999, background: "linear-gradient(90deg, #DB2777, #EC4899)", boxShadow: "0 14px 30px rgba(219,39,119,0.35)" }}>
            <TrendingUp size={40} color="white" />
            <Txt size={40} color="white">
              নতুন আয়ের পথ
            </Txt>
          </div>
        </Pop>
      </Appear>
    </>
  );
};

// ---------- 4. the offer in one line ----------

const Offer: React.FC = () => (
  <>
    <Appear at={t(67) - 0.2} style={{ position: "absolute", left: 60, width: 960, top: 400, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "10px 30px", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #D97706)", boxShadow: "0 12px 26px rgba(217,119,6,0.3)" }}>
        <Say from={67} to={69} size={38} style={{ color: "white" }} />
      </div>
    </Appear>
    <Appear at={t(70)} style={{ position: "absolute", left: 60, top: 500, width: 960 }}>
      <Glass style={{ borderRadius: 40, padding: "28px 30px", background: "white", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <LogoIcon width={120} />
          <Txt size={28} color={MUTED}>
            আমরা
          </Txt>
        </div>
        <Say from={70} to={79} size={50} align="left" hi={[72, 73, 74, 75, 76, 77]} />
      </Glass>
    </Appear>
    <Appear at={t(77)} style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH }}>
      <Marquee y={782} size={150} />
    </Appear>
    <Appear at={t(80)} style={{ position: "absolute", left: 60, top: 960, width: 960 }}>
      <Glass style={{ borderRadius: 40, padding: "28px 30px", background: "white", display: "flex", alignItems: "center", gap: 24, border: "3px solid #FCD34D" }}>
        <div style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <IconTile icon={Store} tint={GOLD} size={100} />
          <Txt size={28} color={MUTED}>
            আপনি
          </Txt>
        </div>
        <Say from={80} to={86} size={50} align="left" hi={[81, 82, 83, 84]} />
      </Glass>
    </Appear>
  </>
);

// ---------- 5. jewellery next to skin care ----------

const Bottle: React.FC<{ c: string; h: number }> = ({ c, h }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: 34, height: 26, borderRadius: 6, background: "#831843" }} />
    <div style={{ width: 90, height: h, borderRadius: 22, background: `linear-gradient(160deg, white, ${c})`, boxShadow: "0 10px 20px rgba(131,24,67,0.15)", border: "3px solid white" }} />
  </div>
);

const Shelf: React.FC = () => {
  const join = useProgress(t(97), t(98) + 0.3, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 90, width: 900, top: 450, height: 430 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, height: 26, borderRadius: 13, background: "#D4A017" }} />
        <Appear at={t(87) + 0.3} style={{ position: "absolute", left: 30, bottom: 70, display: "flex", gap: 18, alignItems: "flex-end" }}>
          <Bottle c="#FBCFE8" h={170} />
          <Bottle c="#FDE68A" h={210} />
          <Bottle c="#F3E8FF" h={150} />
        </Appear>
        <Appear at={t(87) + 0.6} style={{ position: "absolute", left: 40, top: 395 }}>
          <Chip icon={Sparkles} tint={TEAL} size={26}>
            স্কিন কেয়ার
          </Chip>
        </Appear>
        <div style={{ position: "absolute", left: 470 + (1 - join) * 300, bottom: 70, opacity: join, display: "flex", gap: 14, alignItems: "flex-end" }}>
          <Photo k={0} w={180} h={220} />
          <Photo k={2} w={180} h={180} />
        </div>
        <div style={{ position: "absolute", left: 520, top: 395, opacity: join }}>
          <Chip icon={Gem} tint={GOLD} size={26}>
            + জুয়েলারি
          </Chip>
        </div>
        <Sparkle x={820} y={40} at={t(98)} />
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: 960, display: "flex", justifyContent: "center", gap: 18 }}>
        <Pop at={t(113)}>
          <Chip icon={Gem} tint={GOLD} size={32}>
            মানানসই দুল
          </Chip>
        </Pop>
        <Pop at={t(116)}>
          <Chip icon={Sparkles} size={32}>
            নেকলেস
          </Chip>
        </Pop>
      </div>
    </>
  );
};

// ---------- 6. what we give: six benefits ----------

const GIVE: [number, LucideIcon, [string, string]][] = [
  [121, Gem, GOLD],
  [146, BadgePercent, GREEN],
  [183, CalendarDays, TEAL],
  [199, RefreshCw, GREEN],
  [222, ShieldCheck, TEAL],
  [238, Truck, GOLD],
];

const GiveTracker: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  const { f } = useTime();
  const cur = GIVE.reduce((k, [i], j) => (frame + 0 >= fr(t(i)) - 10 ? j : k), -1);
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 505, display: "flex", justifyContent: "center", gap: 16 }}>
      {GIVE.map(([, Icon], j) => {
        const on = j === cur;
        const done = j < cur;
        void f;
        return (
          <div key={j} style={{ width: on ? 76 : 60, height: on ? 76 : 60, borderRadius: 22, background: on ? "linear-gradient(135deg, #EC4899, #BE185D)" : done ? "#FCE7F3" : "rgba(255,255,255,0.9)", border: on ? "none" : "2px solid #FBCFE8", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? "0 10px 22px rgba(219,39,119,0.3)" : "none" }}>
            {done ? <Check size={30} color="#BE185D" strokeWidth={3} /> : <Icon size={on ? 38 : 30} color={on ? "white" : "#E879A9"} />}
          </div>
        );
      })}
    </div>
  );
};

const GiveCard: React.FC<{ icon: LucideIcon; tint: [string, string]; title: string; children?: React.ReactNode }> = ({ icon, tint, title, children }) => (
  <div style={{ position: "absolute", left: 60, top: 610, width: 960 }}>
    <Glass style={{ borderRadius: 40, padding: "28px 30px", background: "rgba(255,255,255,0.97)", display: "flex", flexDirection: "column", gap: 22, minHeight: 480 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <IconTile icon={icon} tint={tint} size={92} />
        <Txt size={42}>{title}</Txt>
      </div>
      {children}
    </Glass>
  </div>
);

const Give: React.FC = () => {
  const { frame, f } = useTime();
  const margin = useProgress(t(175), t(182));
  const truck = useProgress(t(244), t(247), Easing.inOut(Easing.cubic));
  return (
    <>
      <SectionTitle from={117} to={119} icon={Package} />
      <GiveTracker />
      <Phase from={t(121)} to={t(146)}>
        <GiveCard icon={Gem} tint={GOLD} title="বাছাই করা ট্রেন্ডি চায়না কালেকশন">
          <Appear at={t(126)} style={{ position: "relative", height: 240, margin: "0 -30px" }}>
            <Marquee y={0} size={220} width={960} speed={2.6} />
          </Appear>
          <Appear at={t(139)} style={{ alignSelf: "center" }}>
            <Chip icon={Sparkles} tint={GOLD} size={28}>
              যা সাধারণত পাড়ার মার্কেটে পাওয়া যায় না
            </Chip>
          </Appear>
        </GiveCard>
      </Phase>
      <Phase from={t(146)} to={t(183)}>
        <GiveCard icon={BadgePercent} tint={GREEN} title="কম লাভে পাইকারি দাম">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "10px 6px" }}>
            <div style={{ display: "flex", height: 84, borderRadius: 22, overflow: "hidden", boxShadow: "inset 0 0 0 2px #FCE7F3" }}>
              <div style={{ width: "58%", background: "linear-gradient(90deg, #FBCFE8, #F9A8D4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Txt size={30} color="#831843">
                  পাইকারি দাম
                </Txt>
              </div>
              <div style={{ width: `${42 * Math.max(0.05, margin)}%`, background: "linear-gradient(90deg, #FCD34D, #F59E0B)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <Txt size={30} color="white" style={{ whiteSpace: "nowrap", opacity: margin }}>
                  আপনার লাভ
                </Txt>
              </div>
            </div>
            <Appear at={t(162)} style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 10 }}>
              <Tag size={30} color="#D97706" />
              <Txt size={28} color={MUTED}>
                সাজেস্ট করা বিক্রয়মূল্য
              </Txt>
            </Appear>
          </div>
          <Appear at={t(171)} style={{ alignSelf: "center" }}>
            <Chip icon={Check} size={30}>
              কত দামে বিক্রি করবেন, আপনার সিদ্ধান্ত
            </Chip>
          </Appear>
        </GiveCard>
      </Phase>
      <Phase from={t(183)} to={t(199)}>
        <GiveCard icon={CalendarDays} tint={TEAL} title="প্রতি ৩০ দিনে নতুন ডিজাইন">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
            <div style={{ width: 210, height: 210, borderRadius: "50%", background: `conic-gradient(#A855F7 ${interpolate(frame, [f(t(184)), f(t(187))], [0, 360], clamp)}deg, #F3E8FF 0deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 160, height: 160, borderRadius: "50%", background: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <Txt size={64} color="#A855F7">
                  ৩০
                </Txt>
                <Txt size={26} color={MUTED}>
                  দিন
                </Txt>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Appear at={t(193)}>
                <Chip icon={Check} size={28}>
                  চাইলে নেবেন
                </Chip>
              </Appear>
              <Appear at={t(195)}>
                <Chip icon={X} tint={GREY} size={28}>
                  না চাইলে নেবেন না
                </Chip>
              </Appear>
            </div>
          </div>
        </GiveCard>
      </Phase>
      <Phase from={t(199)} to={t(222)}>
        <GiveCard icon={RefreshCw} tint={GREEN} title="৯০ দিনের মধ্যে এক্সচেঞ্জ">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
            <Photo k={4} w={190} h={190} />
            <RefreshCw size={70} color="#DB2777" style={{ transform: `rotate(${interpolate(frame, [f(t(211)), f(t(212)) + 10], [0, 180], clamp)}deg)` }} />
            <Pop at={t(208)}>
              <Photo k={1} w={190} h={190} />
            </Pop>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16 }}>
            <Appear at={t(216)}>
              <Chip icon={ShieldCheck} size={28}>
                অক্ষত পণ্য
              </Chip>
            </Appear>
            <Appear at={t(219)}>
              <Chip icon={Tag} tint={GOLD} size={28}>
                ট্যাগ লাগানো
              </Chip>
            </Appear>
          </div>
        </GiveCard>
      </Phase>
      <Phase from={t(222)} to={t(238)}>
        <GiveCard icon={ShieldCheck} tint={TEAL} title="ডেলিভারিতে ভাঙা পণ্যের দায় আমাদের">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 30 }}>
            <Pop at={t(232)}>
              <Chip icon={Banknote} size={34}>
                রিফান্ড
              </Chip>
            </Pop>
            <Txt size={34} color={MUTED}>
              বা
            </Txt>
            <Pop at={t(234)}>
              <Chip icon={RefreshCw} tint={TEAL} size={34}>
                এক্সচেঞ্জ
              </Chip>
            </Pop>
          </div>
          <Appear at={t(235)} style={{ alignSelf: "center" }}>
            <Grad size={40}>যেটা আপনি চান</Grad>
          </Appear>
        </GiveCard>
      </Phase>
      <Phase from={t(238)}>
        <GiveCard icon={Truck} tint={GOLD} title="সারা দেশে ডেলিভারি, অটোমেটেড অর্ডার">
          <div style={{ position: "relative", height: 150, margin: "10px 20px 0" }}>
            <div style={{ position: "absolute", left: 60, right: 60, top: 70, height: 10, borderRadius: 5, background: "#FCE7F3" }}>
              <div style={{ width: `${truck * 100}%`, height: "100%", borderRadius: 5, background: "linear-gradient(90deg, #DB2777, #F59E0B)" }} />
            </div>
            <div style={{ position: "absolute", left: 0, top: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <IconTile icon={Package} tint={GREEN} size={80} />
              <Txt size={26}>অর্ডার</Txt>
            </div>
            <div style={{ position: "absolute", right: 0, top: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <IconTile icon={Check} tint={truck > 0.95 ? GREEN : GREY} size={80} />
              <Txt size={26}>ডেলিভারি</Txt>
            </div>
            <div style={{ position: "absolute", left: 90 + truck * 600, top: 30 }}>
              <Truck size={62} color="#D97706" />
            </div>
          </div>
          <Appear at={t(255)} style={{ alignSelf: "center", marginTop: 30 }}>
            <Chip icon={Info} tint={TEAL} size={28}>
              অর্ডার কোথায় আছে, পরিষ্কার জানবেন
            </Chip>
          </Appear>
        </GiveCard>
      </Phase>
    </>
  );
};

// ---------- 7. partner policy (the proposal's table) ----------

const ROWS1: [number, LucideIcon, string, string, [string, string]][] = [
  [265, Check, "রেজিস্ট্রেশন ফি", "নেই", GREEN],
  [268, Package, "প্রথম অর্ডার", "সর্বনিম্ন ৳৫,০০০", GOLD],
  [273, CalendarDays, "প্রতি মাসে কেনা", "বাধ্যতামূলক নয়", TEAL],
  [282, Gem, "পণ্য বাছাই", "আপনি নিজেই", GREEN],
];
const ROWS2: [number, LucideIcon, string, string, [string, string]][] = [
  [290, Banknote, "লেনদেন", "পুরোটা নগদে", GREEN],
  [296, Tag, "বিক্রয়মূল্য", "আপনার সিদ্ধান্ত", GOLD],
  [304, Truck, "ডেলিভারি চার্জ", "পার্লার মালিক দেবেন", TEAL],
  [309, RefreshCw, "এক্সচেঞ্জ", "৯০ দিন, অক্ষত ও ট্যাগসহ", GREEN],
  [318, ShieldCheck, "ভাঙা পণ্য", "রিফান্ড বা এক্সচেঞ্জ", TEAL],
  [325, Store, "ডিসপ্লে র‍্যাক", "ঐচ্ছিক, আলাদা দামে", GOLD],
];

const Row: React.FC<{ at: number; icon: LucideIcon; label: string; value: string; tint: [string, string]; big?: boolean }> = ({ at, icon, label, value, tint, big }) => (
  <Appear at={at}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: big ? "18px 24px" : "12px 22px", borderRadius: 28, background: "rgba(255,255,255,0.97)", boxShadow: "0 10px 24px rgba(131,24,67,0.1)" }}>
      <IconTile icon={icon} tint={tint} size={big ? 78 : 64} />
      <Txt size={big ? 32 : 28} color={MUTED} weight={600} style={{ flex: "none", width: big ? 270 : 250 }}>
        {label}
      </Txt>
      <Txt size={big ? 38 : 32} style={{ flex: 1 }}>
        {value}
      </Txt>
    </div>
  </Appear>
);

const Policy: React.FC = () => (
  <>
    <SectionTitle from={262} to={264} icon={ShieldCheck} />
    <Phase from={t(265)} to={t(290)}>
      <div style={{ position: "absolute", left: 60, width: 960, top: 530, display: "flex", flexDirection: "column", gap: 20 }}>
        {ROWS1.map(([i, icon, l, v, tint]) => (
          <Row key={l} at={t(i)} icon={icon} label={l} value={v} tint={tint} big />
        ))}
      </div>
    </Phase>
    <Phase from={t(290)}>
      <div style={{ position: "absolute", left: 60, width: 960, top: 520, display: "flex", flexDirection: "column", gap: 14 }}>
        {ROWS2.map(([i, icon, l, v, tint]) => (
          <Row key={l} at={t(i)} icon={icon} label={l} value={v} tint={tint} />
        ))}
      </div>
    </Phase>
  </>
);

// ---------- 8. five steps to start ----------

const STEPS: [number, LucideIcon, string][] = [
  [336, MessageCircle, "হোয়াটসঅ্যাপে যোগাযোগ, ক্যাটালগ পাবেন"],
  [346, Gem, "পছন্দের পণ্য বাছাই (প্রথম অর্ডার ৳৫,০০০+)"],
  [358, Check, "অর্ডার কনফার্ম, আমরা পণ্য পাঠাবো"],
  [366, Banknote, "দেখে নিয়ে নগদে দাম + ডেলিভারি চার্জ"],
  [378, Store, "কাউন্টারে সাজান, নিজের দামে বিক্রি"],
];

const Steps: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  const cur = STEPS.reduce((k, [i], j) => (frame >= fr(t(i)) - 8 ? j : k), -1);
  return (
    <>
      <SectionTitle from={333} to={335} icon={ListChecksIcon} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 530, display: "flex", flexDirection: "column", gap: 16 }}>
        {STEPS.map(([i, icon, label], j) => {
          const on = j === cur;
          const done = j < cur;
          return (
            <Appear key={j} at={t(i)}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 22px", borderRadius: 30, background: on ? "white" : "rgba(255,255,255,0.85)", boxShadow: on ? "0 16px 34px rgba(219,39,119,0.22)" : "0 6px 14px rgba(131,24,67,0.06)", border: on ? "3px solid #F9A8D4" : "3px solid transparent", transform: `scale(${on ? 1.02 : 1})` }}>
                <div style={{ flex: "none", width: 64, height: 64, borderRadius: "50%", background: on || done ? "linear-gradient(135deg, #EC4899, #BE185D)" : "#E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 34, color: "white" }}>
                  {done ? <Check size={34} color="white" strokeWidth={3} /> : (j + 1).toLocaleString("bn-BD")}
                </div>
                <IconTile icon={icon} tint={j === 0 ? GREEN : j % 2 ? GOLD : TEAL} size={62} />
                <Txt size={30} style={{ flex: 1 }}>
                  {label}
                </Txt>
              </div>
            </Appear>
          );
        })}
      </div>
    </>
  );
};
const ListChecksIcon = BadgeCheck;

// ---------- 9. what can change for your parlour ----------

const CHANGES: [number, LucideIcon, string, [string, string]][] = [
  [393, Wallet, "বাড়তি আয়ের পথ", GREEN],
  [409, Heart, "কাস্টমারের সন্তুষ্টি", GOLD],
  [424, Clock, "শেষ মুহূর্তের সমাধান", TEAL],
  [439, Sparkles, "পার্লারের নতুন পরিচয়", GOLD],
  [449, RefreshCw, "বারবার আসার কারণ", GREEN],
];

const Changes: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  const cur = CHANGES.reduce((k, [i], j) => (frame >= fr(t(i)) - 8 ? j : k), -1);
  return (
    <>
      <SectionTitle from={387} to={392} icon={TrendingUp} />
      <div style={{ position: "absolute", left: 60, width: 960, top: 530, display: "flex", flexDirection: "column", gap: 12 }}>
        {CHANGES.map(([i, icon, label, tint], j) => {
          const on = j === cur;
          return (
            <Appear key={j} at={t(i)}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 24px", borderRadius: 30, background: "white", boxShadow: on ? "0 16px 34px rgba(219,39,119,0.22)" : "0 6px 14px rgba(131,24,67,0.06)", border: on ? "3px solid #F9A8D4" : "3px solid transparent", opacity: on ? 1 : 0.75 }}>
                <IconTile icon={icon} tint={tint} size={74} />
                {on ? <Grad size={40}>{label}</Grad> : <Txt size={36}>{label}</Txt>}
                {j === 3 && on ? (
                  <div style={{ marginLeft: "auto" }}>
                    <Gem size={42} color="#D97706" />
                  </div>
                ) : null}
              </div>
            </Appear>
          );
        })}
      </div>
    </>
  );
};

// ---------- 10. the honest note ----------

const Honest: React.FC = () => (
  <>
    <Appear at={t(464) - 0.2} style={{ position: "absolute", left: 60, top: 420, width: 960 }}>
      <Glass style={{ borderRadius: 40, padding: "30px 30px", background: "rgba(255,255,255,0.97)", display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <IconTile icon={Info} tint={TEAL} size={84} />
          <Txt size={40}>বিক্রি নির্ভর করে…</Txt>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
          <Appear at={t(471)}>
            <Chip icon={Users} size={28}>
              কাস্টমারের সংখ্যা
            </Chip>
          </Appear>
          <Appear at={t(473)}>
            <Chip icon={Store} tint={GOLD} size={28}>
              এলাকা
            </Chip>
          </Appear>
          <Appear at={t(477)}>
            <Chip icon={Sparkles} tint={TEAL} size={28}>
              কাউন্টারে সাজানো
            </Chip>
          </Appear>
        </div>
      </Glass>
    </Appear>
    <Appear at={t(484)} style={{ position: "absolute", left: 60, top: 790, width: 960 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 26px", borderRadius: 30, background: "#F3F4F6" }}>
        <X size={40} color={RED} strokeWidth={3} />
        <Txt size={34} color={MUTED}>
          নির্দিষ্ট আয়ের প্রতিশ্রুতি নেই
        </Txt>
      </div>
    </Appear>
    <Pop at={t(491)} style={{ position: "absolute", left: 60, top: 930, width: 960, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 34px 16px 18px", borderRadius: 999, background: "linear-gradient(90deg, #F59E0B, #D97706)", boxShadow: "0 16px 34px rgba(217,119,6,0.35)" }}>
        <Gem size={46} color="white" />
        <Txt size={42} color="white">
          সুযোগটা আপনার কাউন্টারেই
        </Txt>
      </div>
    </Pop>
  </>
);

// ---------- 11. coming soon: an online shop in your parlour's name ----------

const Online: React.FC = () => {
  const flow = useProgress(t(517), t(528));
  return (
    <>
      <SectionTitle from={495} to={501} icon={Store} tint={GOLD} badge="শীঘ্রই" />
      {/* phone */}
      <Appear at={t(502)} style={{ position: "absolute", left: 70, top: 540, width: 380 }}>
        <div style={{ width: 380, height: 560, borderRadius: 52, background: "#2A1020", padding: 12, boxShadow: "0 30px 60px rgba(60,10,35,0.3)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 42, background: "#FFF7FA", overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "34px 18px 16px", background: "linear-gradient(120deg, #FCE7F3, #FEF3C7)", display: "flex", alignItems: "center", gap: 10 }}>
              <IconTile icon={Store} tint={GOLD} size={52} />
              <Txt size={26}>আপনার পার্লার</Txt>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: 14 }}>
              {[0, 1, 2, 3].map((k) => (
                <div key={k} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <Photo k={k} w={160} h={150} style={{ borderRadius: 18, border: "3px solid white" }} />
                  <div style={{ height: 10, width: "70%", borderRadius: 5, background: "#FCE7F3" }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Appear>
      {/* order flow */}
      <div style={{ position: "absolute", left: 490, top: 550, width: 470, display: "flex", flexDirection: "column", gap: 14 }}>
        <Appear at={t(517)}>
          <Chip icon={Users} tint={TEAL} size={26}>
            কাস্টমারের অর্ডার
          </Chip>
        </Appear>
        <div style={{ height: 30, marginLeft: 40, width: 6, borderRadius: 3, background: flow > 0.4 ? "#DB2777" : "#FCE7F3" }} />
        <Appear at={t(523)}>
          <Chip icon={Truck} size={26}>
            হেড অফিস থেকে পণ্য
          </Chip>
        </Appear>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
          {[
            [530, "স্টক রাখা"],
            [532, "প্যাক করা"],
            [535, "কুরিয়ারে যাওয়া"],
          ].map(([i, s]) => (
            <Appear key={s as string} at={t(i as number)}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 18px", borderRadius: 999, background: "rgba(255,255,255,0.85)" }}>
                <X size={28} color={RED} strokeWidth={3} />
                <Txt size={26} color={MUTED} style={{ textDecoration: "line-through" }}>
                  {s as string}
                </Txt>
              </div>
            </Appear>
          ))}
        </div>
      </div>
      <Pop at={t(541)} style={{ position: "absolute", left: 490, top: 940 }}>
        <div style={{ width: 430, padding: "18px 24px", borderRadius: 34, background: "linear-gradient(135deg, #F59E0B, #D97706)", boxShadow: "0 18px 40px rgba(217,119,6,0.35)", display: "flex", alignItems: "center", gap: 14, position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <Txt size={26} color="white" weight={600}>
              প্রতিটা বিক্রির লাভের
            </Txt>
            <Txt size={78} color="white" style={{ lineHeight: 1 }}>
              ১৫%
            </Txt>
          </div>
          <Txt size={34} color="white">
            আপনার
          </Txt>
          <Sweep from={t(542) + 0.3} to={t(542) + 1.3} />
        </div>
      </Pop>
    </>
  );
};

// ---------- 12. FAQ as a chat ----------

const QA: [[number, number], [number, number]][] = [
  [[558, 563], [564, 574]],
  [[575, 578], [579, 583]],
  [[584, 587], [588, 597]],
  [[598, 602], [603, 626]],
  [[629, 633], [634, 641]],
  [[642, 645], [646, 660]],
  [[661, 667], [668, 686]],
];

const Faq: React.FC = () => (
  <>
    <SectionTitle from={555} to={557} icon={MessageCircle} />
    {QA.map(([[q0, q1], [a0, a1]], k) => {
      const next = k + 1 < QA.length ? t(QA[k + 1][0][0]) : Infinity;
      return (
        <Phase key={k} from={t(q0)} to={next}>
          <div style={{ position: "absolute", left: 60, width: 960, top: 530, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "6px 20px", borderRadius: 999, background: "rgba(255,255,255,0.85)", fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: MUTED }}>
              প্রশ্ন {(k + 1).toLocaleString("bn-BD")} / {QA.length.toLocaleString("bn-BD")}
            </div>
          </div>
          <Appear at={t(q0)} style={{ position: "absolute", right: 60, top: 600, maxWidth: 780 }}>
            <div style={{ padding: "22px 30px", borderRadius: "38px 38px 10px 38px", background: "linear-gradient(135deg, #FEF3C7, #FDE68A)", boxShadow: "0 12px 28px rgba(217,119,6,0.18)", display: "flex", alignItems: "center", gap: 14 }}>
              <Store size={40} color="#B45309" />
              <Say from={q0} to={q1} size={44} align="left" />
            </div>
          </Appear>
          <Appear at={t(a0)} style={{ position: "absolute", left: 60, top: 800, width: 900 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
              <div style={{ flex: "none", width: 96, height: 96, borderRadius: 28, background: "white", boxShadow: "0 8px 20px rgba(131,24,67,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <LogoIcon width={76} />
              </div>
              <div style={{ padding: "22px 30px", borderRadius: "10px 38px 38px 38px", background: "white", boxShadow: "0 14px 32px rgba(131,24,67,0.14)", border: "2px solid #FBCFE8" }}>
                <Say from={a0} to={a1} size={42} align="left" />
              </div>
            </div>
          </Appear>
        </Phase>
      );
    })}
  </>
);

// ---------- 13. contact ----------

const Contact: React.FC = () => (
  <>
    <Pop at={t(687)} style={{ position: "absolute", left: 60, width: 960, top: 520, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "22px 44px 22px 24px", borderRadius: 999, background: "linear-gradient(90deg, #DB2777, #EC4899)", boxShadow: "0 18px 40px rgba(219,39,119,0.35)" }}>
        <MessageCircle size={60} color="white" />
        <Txt size={46} color="white">
          হোয়াটসঅ্যাপে যোগাযোগ
        </Txt>
      </div>
    </Pop>
    <Appear at={t(690)} style={{ position: "absolute", left: 60, width: 960, top: 720, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Txt size={32} color={MUTED} weight={600}>
        বিস্তারিত জানতে
      </Txt>
      <div style={{ position: "relative", padding: "18px 34px", borderRadius: 999, background: "white", border: "3px solid #F9A8D4", boxShadow: "0 14px 30px rgba(131,24,67,0.15)", fontFamily: fonts.ui, fontWeight: 600, fontSize: 36, color: "#BE185D", overflow: "hidden" }}>
        www.uddoktajourney.com/partner
        <Sweep from={t(694)} to={t(694) + 1.2} strength={0.6} />
      </div>
    </Appear>
  </>
);

// ---------- 14. closing + sign-off ----------

const Closing: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 60, width: 960, top: 440, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Say from={695} to={699} size={54} />
      <Say from={700} to={705} size={62} hi={[704, 705]} />
    </div>
    <Sparkle x={140} y={420} at={t(704)} />
    <Burst x={VW / 2} y={600} at={t(704)} r={380} n={18} />
    <Appear at={t(707)} style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH }}>
      <Marquee y={1250} size={140} speed={1.8} />
    </Appear>
    <Sparkle x={900} y={660} at={t(705)} />
    <Appear at={t(706) - 0.2} style={{ position: "absolute", left: 60, width: 960, top: 760, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <Txt size={32} color={MUTED} weight={600}>
        শুভেচ্ছান্তে
      </Txt>
      <Glass style={{ padding: "18px 26px", borderRadius: 36, background: "white" }}>
        <LogoFull width={380} />
      </Glass>
      <div style={{ position: "relative", padding: "14px 32px", borderRadius: 999, background: "linear-gradient(90deg, #DB2777, #EC4899)", boxShadow: "0 16px 34px rgba(219,39,119,0.3)", fontFamily: fonts.ui, fontWeight: 600, fontSize: 32, color: "white", overflow: "hidden", marginTop: 10 }}>
        www.uddoktajourney.com/partner
        <Sweep from={t(709)} to={t(709) + 1.2} />
      </div>
    </Appear>
  </>
);

// ---------- assembly ----------

const SCENES: [start: number, comp: React.FC][] = [
  [0, Hook],
  [t(8), Parlour],
  [t(46), Path],
  [t(67), Offer],
  [t(87), Shelf],
  [t(117), Give],
  [t(262), Policy],
  [t(333), Steps],
  [t(387), Changes],
  [t(464), Honest],
  [t(495), Online],
  [t(555), Faq],
  [t(687), Contact],
  [t(695), Closing],
];
const PRE = 0.45;

const inGap = (s: number) => GAPS.some(([a, b]) => s >= a + 0.05 && s <= b - 0.15);
const cues: Cue[] = (
  [
    [0.05, "pop"],
    ...SCENES.slice(1).map(([s]): Cue => [s - 0.45, "whoosh"]),
    ...GIVE.slice(1).map(([i]): Cue => [t(i) - 0.3, "pop"]),
    [t(290) - 0.3, "pop"],
    [t(541) - 0.3, "ding"],
    [t(706) - 0.3, "ding"],
  ] as Cue[]
).filter(([s]) => inGap(s));

export const Video33: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, overflow: "hidden" }}>
          <VBackground />
          {SCENES.map(([start, Comp], i) => {
            const last = i === SCENES.length - 1;
            const from = Math.max(0, start - PRE);
            const to = last ? TOTAL_SECONDS_33 + 1 : SCENES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last} push={false}>
                <Comp />
              </SlideScene>
            );
          })}
          <Caption />
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-parlour.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
