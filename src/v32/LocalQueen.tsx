// "আপনার এলাকায় আরও ১৯ জন হোম বেকার" — মিষ্টি আপুর কেক ব্যবসার ক্লাস (Mishtio), 9:16 reel.
// Laid out and rendered natively at 1080x1920 (a 2x-zoomed 4K canvas dropped paint tiles on some frames).
// One voice plays every role; the speaker card's talking face and name show who speaks.
// Spoken lines are word ranges of src/v32/timeline.ts; labels, chips and the end card are the
// script's on-screen text and visual notes. All numbers are the script's examples.
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
// Sound effects play only in silent gaps between lines (script's production note), and softly.
import React from "react";
import { Audio } from "@remotion/media";
import {
  Building2,
  CalendarHeart,
  Check,
  Coffee,
  Crown,
  Frown,
  Gift,
  Globe,
  Heart,
  Hourglass,
  House,
  Map as MapIcon,
  MapPin,
  PartyPopper,
  Pill,
  QrCode,
  Search,
  Send,
  Sparkles,
  Star,
  Store,
  Target,
  ThumbsUp,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Glass, IconTile, PaletteProvider, Pop, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { LOGO, PINK } from "../mishtio/kit";
import { SlideScene, T_OUT } from "../v24/transition";
import { Avatar, NameTag, type Who } from "../v27/people";
import { audioDuration, DISPLAY, GAPS, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_32 = audioDuration + tail;
const END_AT = t(404) - 0.2; // end card comes in with "মিষ্টিও"
const VW = 1080;
const VH = 1920;
const INK = "#3B1A10";
const MUTED = "#7A5A50";
const RED = "#DC2626";
const GREEN: [string, string] = ["#86EFAC", "#16A34A"];
const AMBER: [string, string] = ["#FDE68A", "#D97706"];
const GREY: [string, string] = ["#E5E7EB", "#9CA3AF"];
const GOLD = "#F59E0B";

// ---------- who speaks ----------

type Mood = "calm" | "worried" | "happy";
type Sp = Who | "narr";
const LINES: [number, number, Sp, Mood?][] = [
  [0, 8, "tania", "worried"], [9, 13, "tania", "worried"],
  [21, 27, "apu"], [28, 38, "apu"], [39, 48, "apu"],
  [49, 55, "apu"], [56, 67, "apu"], [68, 75, "apu"],
  [96, 103, "apu"], [104, 114, "apu"], [115, 127, "apu"], [128, 134, "apu"], [135, 141, "apu"],
  [156, 167, "apu"], [168, 176, "apu"], [177, 182, "apu"], [183, 195, "apu"],
  [206, 212, "sumaiya", "happy"],
  [215, 220, "apu"], [221, 229, "apu"], [230, 238, "apu"], [239, 248, "apu"],
  [263, 268, "apu"], [269, 275, "apu"], [276, 283, "apu"], [284, 292, "apu"],
  [307, 309, "rumana", "happy"], [310, 315, "rumana", "happy"],
  [316, 325, "apu"], [326, 330, "apu"], [331, 338, "apu"], [339, 350, "apu"],
  [358, 365, "tania", "happy"],
  [366, 376, "apu", "happy"], [377, 384, "apu"], [385, 393, "apu", "happy"],
];
// Narrator parts drawn inside the scene (headlines, weapon titles); the speaker card steps aside.
const IN_SCENE: [number, number][] = [
  [14, 20], [76, 84], [85, 95], [142, 149], [150, 155], [196, 200], [201, 205],
  [250, 255], [256, 262], [293, 300], [301, 306], [351, 357], [394, 405],
];
const whoAt = (i: number): Sp | null => {
  if (IN_SCENE.some(([a, b]) => i >= a && i <= b)) return "narr";
  return LINES.find(([a, b]) => i >= a && i <= b)?.[2] ?? null;
};

const useTalk = (who: Who) => {
  const frame = useCurrentFrame();
  for (let i = 0; i < W.length; i++) {
    const s = Math.round(W[i] * 30);
    if (s > frame) break;
    const e = Math.min(s + 9, i + 1 < W.length ? Math.round(W[i + 1] * 30) : s + 9);
    if (frame >= s && frame < e && whoAt(i) === who && DISPLAY[i] !== "") return 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.9));
  }
  return 0;
};
const TalkingHead: React.FC<{ who: Who; size: number; mood?: Mood }> = ({ who, size, mood }) => <Avatar who={who} size={size} talk={useTalk(who)} mood={mood} />;

// Speaker card: the current line with the talking face and name.
const Talk: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  let k = -1;
  LINES.forEach(([a], i) => {
    if (frame >= fr(t(a)) - 8) k = i;
  });
  if (k < 0) return null;
  const [a, b, who, mood] = LINES[k];
  const nextLine = k + 1 < LINES.length ? t(LINES[k + 1][0]) : Infinity;
  const hideAt = Math.min(...IN_SCENE.map(([s0]) => t(s0)).filter((s0) => s0 > t(b) && s0 < nextLine), nextLine === Infinity ? audioDuration : Infinity);
  const prevLine = k > 0 ? LINES[k - 1][1] : -1;
  const shownBefore = k > 0 && !IN_SCENE.some(([s0]) => s0 > prevLine && s0 < a);
  const inn = shownBefore ? 1 : interpolate(frame, [fr(t(a)) - 14, fr(t(a)) - 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = hideAt === Infinity ? 1 : interpolate(frame, [fr(hideAt) - 14, fr(hideAt) - 4], [1, 0], clamp);
  const o = Math.min(inn, out);
  if (o <= 0 || who === "narr") return null;
  return (
    <div style={{ position: "absolute", left: 50, top: 1150, width: 890, opacity: o, transform: `translateY(${(1 - inn) * 26}px)` }}>
      <Glass style={{ padding: "22px 30px 22px 22px", borderRadius: 40, display: "flex", gap: 26, alignItems: "center", minHeight: 214, background: "rgba(255,255,255,0.93)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: "none", width: 150 }}>
          <TalkingHead who={who as Who} size={128} mood={mood ?? "calm"} />
          <NameTag who={who as Who} />
        </div>
        <div style={{ flex: 1, minHeight: 120, display: "flex", alignItems: "center" }}>
          <Say key={a} from={a} to={b} size={46} align="left" />
        </div>
      </Glass>
    </div>
  );
};

// ---------- shared pieces ----------

const Txt: React.FC<{ size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, weight = 700, color = INK, children, style }) => (
  <span style={{ fontFamily: fonts.display, fontWeight: weight, fontSize: size, color, lineHeight: 1.2, ...style }}>{children}</span>
);

const Grad: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <span
    style={{
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.2,
      backgroundImage: "linear-gradient(90deg, #E11D74, #A21CAF)",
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
  return <AbsoluteFill style={{ opacity: Math.min(i, 1 - o), transform: `translateY(${(1 - i) * 26}px) scale(${1 - o * 0.04})` }}>{children}</AbsoluteFill>;
};

const Chip: React.FC<{ icon: LucideIcon; tint?: [string, string]; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ icon, tint = PINK, children, size = 32, style }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 26px 12px 12px", borderRadius: 999, background: "rgba(255,255,255,0.97)", boxShadow: "0 12px 28px rgba(131,24,67,0.12)", ...style }}>
    <IconTile icon={icon} tint={tint} size={size * 1.9} />
    <Txt size={size}>{children}</Txt>
  </div>
);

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
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(130, 50, 2), top: 640 + d(110, 50, 3), background: "radial-gradient(closest-side, rgba(253,224,150,0.35), rgba(253,224,150,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -200 + d(150, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(196,181,253,0.3), rgba(196,181,253,0))" }} />
    </AbsoluteFill>
  );
};

const Confetti: React.FC<{ at: number; n?: number; x?: number; y?: number }> = ({ at, n = 30, x = 540, y = 650 }) => {
  const { frame, f } = useTime();
  const g = frame - f(at);
  if (g < 0 || g > 70) return null;
  const cols = ["#F472B6", "#FDE68A", "#E11D74", "#A78BFA", "#86EFAC"];
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + i;
        const v = 9 + (i % 5) * 2.2;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * v * g,
              top: y + Math.sin(a) * v * g * 0.8 + 0.35 * g * g,
              width: 14,
              height: 8,
              borderRadius: 3,
              background: cols[i % cols.length],
              transform: `rotate(${g * 12 + i * 40}deg)`,
              opacity: 1 - g / 70,
            }}
          />
        );
      })}
    </>
  );
};

// Narrator headline in the speaker card's place (the card is hidden while the narrator reads).
const Headline: React.FC<{ at: number; icon: LucideIcon; tint?: [string, string]; children: React.ReactNode }> = ({ at, icon, tint = PINK, children }) => (
  <Appear at={at} style={{ position: "absolute", left: 50, top: 1160, width: 890 }}>
    <div style={{ position: "relative", padding: 4, borderRadius: 44, background: "linear-gradient(120deg, #F9A8D4, #E11D74, #C084FC)", boxShadow: "0 22px 50px rgba(225,29,116,0.22)" }}>
      <div style={{ borderRadius: 40, background: "rgba(255,250,252,0.98)", padding: "26px 30px", display: "flex", alignItems: "center", gap: 24, minHeight: 170, overflow: "hidden", position: "relative" }}>
        <IconTile icon={icon} tint={tint} size={104} />
        <div style={{ flex: 1 }}>{children}</div>
        <Sweep from={at + 0.4} to={at + 1.4} strength={0.5} />
      </div>
    </div>
  </Appear>
);

const Stars: React.FC<{ size?: number; at?: number }> = ({ size = 26, at }) => {
  const { frame, f } = useTime();
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const p = at === undefined ? 1 : interpolate(frame, [f(at) + i * 3, f(at) + i * 3 + 8], [0, 1], clamp);
        return <Star key={i} size={size} color={GOLD} fill={GOLD} style={{ opacity: 0.25 + 0.75 * p, transform: `scale(${0.7 + 0.3 * p})` }} />;
      })}
    </div>
  );
};

// ---------- the neighbourhood map ----------

// Normalised pin spots; 0 is তানিয়া's home.
const PINS: [number, number][] = [
  [0.5, 0.52], [0.14, 0.2], [0.33, 0.13], [0.63, 0.16], [0.86, 0.22], [0.22, 0.4], [0.42, 0.31], [0.73, 0.36], [0.9, 0.47],
  [0.1, 0.6], [0.3, 0.62], [0.69, 0.58], [0.83, 0.7], [0.18, 0.82], [0.4, 0.8], [0.58, 0.88], [0.76, 0.86], [0.93, 0.92], [0.07, 0.93], [0.56, 0.7],
];

const MapBase: React.FC<{ x: number; y: number; w: number; h: number; label?: string; children?: React.ReactNode }> = ({ x, y, w, h, label = "মিরপুর", children }) => {
  const cols = 5;
  const rows = 4;
  const gw = w / cols;
  const gh = h / rows;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 44, overflow: "hidden", background: "#FFFFFF", boxShadow: "0 24px 60px rgba(131,24,67,0.14)", border: "3px solid rgba(255,255,255,0.9)" }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const park = i === 7;
          return <rect key={i} x={c * gw + 9} y={r * gh + 9} width={gw - 18} height={gh - 18} rx={18} fill={park ? "#DCFCE7" : i % 3 === 0 ? "#FBEFF2" : "#F8E9EE"} />;
        })}
        <ellipse cx={w * 0.12} cy={h * 0.12} rx={gw * 0.32} ry={gh * 0.26} fill="#DBEAFE" />
        <path d={`M0 ${h * 0.5} C ${w * 0.3} ${h * 0.44}, ${w * 0.6} ${h * 0.6}, ${w} ${h * 0.5}`} stroke="#FDE7C3" strokeWidth={16} fill="none" />
      </svg>
      {children}
      <div style={{ position: "absolute", left: 18, top: 16, display: "flex", alignItems: "center", gap: 8, padding: "6px 18px 6px 10px", borderRadius: 999, background: "rgba(255,255,255,0.95)", boxShadow: "0 6px 16px rgba(131,24,67,0.12)" }}>
        <MapPin size={26} color="#E11D74" />
        <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 26, color: INK }}>{label}</span>
      </div>
    </div>
  );
};

// One pin. `drop` 0..1 falls it in; `dim` greys it out; তানিয়া's pin carries her face and a glow.
const Pin: React.FC<{ u: number; v: number; w: number; h: number; drop: number; dim?: number; tania?: boolean; glow?: number }> = ({ u, v, w, h, drop, dim = 0, tania, glow = 0 }) => {
  const frame = useCurrentFrame();
  if (drop <= 0) return null;
  const pw = tania ? 74 : 40;
  const ph = pw * 1.32;
  const fill = tania ? "url(#tpin)" : dim > 0.5 ? "#E9CFDA" : "#F9A8D4";
  const pulse = 1 + Math.sin(frame / 9) * 0.06;
  return (
    <div style={{ position: "absolute", left: u * w - pw / 2, top: v * h - ph, width: pw, height: ph, opacity: Math.min(1, drop * 1.5) * (1 - dim * 0.45), transform: `translateY(${-(1 - drop) * 70}px)` }}>
      {tania && glow > 0 ? (
        <div style={{ position: "absolute", left: pw / 2 - 90 * pulse, top: pw / 2 - 90 * pulse, width: 180 * pulse, height: 180 * pulse, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(244,114,182,0.55), rgba(244,114,182,0))", opacity: glow }} />
      ) : null}
      <svg viewBox="0 0 40 53" width={pw} height={ph} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 4px 6px rgba(131,24,67,0.25))" }}>
        <defs>
          <linearGradient id="tpin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F472B6" />
            <stop offset="1" stopColor="#BE185D" />
          </linearGradient>
        </defs>
        <path d="M20 52 C 12 40, 1 30, 1 19 A 19 19 0 0 1 39 19 C 39 30, 28 40, 20 52 Z" fill={fill} stroke="white" strokeWidth={2.5} />
        {tania ? null : <circle cx="20" cy="19" r="7" fill="white" />}
      </svg>
      {tania ? (
        <div style={{ position: "absolute", left: pw * 0.17, top: pw * 0.08, width: pw * 0.66, height: pw * 0.66, borderRadius: "50%", overflow: "hidden", border: "2px solid white" }}>
          <Avatar who="tania" size={pw * 0.66} mood="happy" />
        </div>
      ) : null}
    </div>
  );
};

// Drop progress for pin k given the frame of its drop.
const useDrops = (times: number[]) => {
  const { frame, f } = useTime();
  return times.map((s) => interpolate(frame, [f(s), f(s) + 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
};

const Silhouette: React.FC<{ size: number; color?: string; style?: React.CSSProperties }> = ({ size, color = "#E7CBD7", style }) => (
  <svg viewBox="0 0 100 120" width={size} height={size * 1.2} style={style}>
    <circle cx="50" cy="34" r="24" fill={color} />
    <path d="M8 120 C 8 82, 26 66, 50 66 C 74 66, 92 82, 92 120 Z" fill={color} />
  </svg>
);

// ---------- 1. hook: twenty pins drop on the map ----------

const HOOK_MAP = { x: 60, y: 470, w: 960, h: 640 };
const HOOK_DROPS = [0.05, 0.25, 0.45, 0.65, 0.85, 1.3, 1.5, 1.7, 1.9, 2.1, 2.4, 2.52, 2.64, 2.76, 2.88, 3.0, 3.12, 3.24, 3.36, 3.48];

const Hook: React.FC = () => {
  const drops = useDrops(HOOK_DROPS);
  const { frame, f } = useTime();
  const count = drops.filter((d) => d > 0.5).length;
  const worry = useProgress(t(14) - 0.2, t(14) + 0.4);
  const { x, y, w, h } = HOOK_MAP;
  return (
    <>
      <MapBase x={x} y={y} w={w} h={h}>
        {PINS.map(([u, v], i) => (
          <Pin key={i} u={u} v={v} w={w} h={h} drop={drops[i]} tania={i === 0} glow={i === 0 ? 0.6 + 0.4 * worry : 0} />
        ))}
      </MapBase>
      <div style={{ position: "absolute", right: 80, top: 490, display: "flex", alignItems: "center", gap: 12, padding: "10px 26px 10px 14px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 14px 30px rgba(225,29,116,0.3)", transform: `scale(${1 + (frame - f(HOOK_DROPS[count - 1] ?? 0) < 6 ? 0.06 : 0)})` }}>
        <MapPin size={40} color="white" />
        <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 52, color: "white", lineHeight: 1 }}>{count.toLocaleString("bn-BD")}</span>
        <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 28, color: "white" }}>জন হোম বেকার</span>
      </div>
      <Headline at={t(14)} icon={Frown} tint={AMBER}>
        <Say from={14} to={20} size={52} align="left" />
      </Headline>
    </>
  );
};

// ---------- 2. the real question: biggest vs most familiar ----------

const Question: React.FC = () => {
  const big = useProgress(t(43), t(44) + 0.3);
  const lit = useProgress(t(71), t(72));
  return (
    <>
      <Phase from={t(21)} to={t(49)}>
        <div style={{ position: "absolute", left: 60, width: 960, top: 480, display: "flex", justifyContent: "center" }}>
          <Txt size={40} color={MUTED}>
            মানুষ যখন বলে…
          </Txt>
        </div>
        <div style={{ position: "absolute", left: 60, width: 960, top: 560, display: "flex", gap: 30, justifyContent: "center" }}>
          {[
            [31, Coffee, "পাড়ার ওই চায়ের দোকান", AMBER],
            [36, Pill, "মোড়ের ওই ফার্মেসি", GREEN],
          ].map(([i, icon, label, tint]) => (
            <Appear key={label as string} at={t(i as number)}>
              <Glass style={{ width: 440, padding: "30px 26px", borderRadius: 36, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.95)" }}>
                <IconTile icon={icon as LucideIcon} tint={tint as [string, string]} size={120} />
                <Txt size={36} style={{ textAlign: "center" }}>
                  “{label as string}”
                </Txt>
              </Glass>
            </Appear>
          ))}
        </div>
        <div style={{ position: "absolute", left: 90, width: 900, top: 880, display: "flex", flexDirection: "column", gap: 22 }}>
          <Appear at={t(40)}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 28px", borderRadius: 30, background: "rgba(255,255,255,0.85)", opacity: 1 - big * 0.45 }}>
              <IconTile icon={Building2} tint={GREY} size={72} />
              <Txt size={42} color={MUTED} style={{ textDecoration: big > 0.5 ? "line-through" : undefined, textDecorationColor: RED }}>
                সবচেয়ে বড়
              </Txt>
              <div style={{ marginLeft: "auto", opacity: big }}>
                <X size={56} color={RED} strokeWidth={3} />
              </div>
            </div>
          </Appear>
          <Appear at={t(46)}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 28px", borderRadius: 30, background: "white", boxShadow: "0 16px 36px rgba(225,29,116,0.18)", border: "3px solid #F9A8D4" }}>
              <IconTile icon={Heart} tint={PINK} size={72} />
              <Grad size={46}>সবচেয়ে চেনা</Grad>
              <Check size={56} color="#16A34A" strokeWidth={3} style={{ marginLeft: "auto" }} />
            </div>
          </Appear>
        </div>
      </Phase>
      <Phase from={t(49)}>
        {/* the customer and the thought bubble of twenty blurred pins */}
        <Appear at={t(56)} style={{ position: "absolute", left: 330, top: 470, width: 600 }}>
          <Glass style={{ borderRadius: 48, padding: "24px 28px 28px", background: "rgba(255,255,255,0.96)", display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Txt size={40}>কেক লাগবে…</Txt>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 70px)", gap: 14 }}>
              {Array.from({ length: 20 }).map((_, i) => {
                const me = i === 7;
                const on = me ? lit : 0;
                return (
                  <div key={i} style={{ width: 70, height: 50, display: "flex", justifyContent: "center", filter: `blur(${(1 - on) * 3}px)`, opacity: me ? 0.45 + 0.55 * on : 0.4 - lit * 0.15, transform: `scale(${1 + on * 0.35})` }}>
                    <svg viewBox="0 0 40 53" width={38} height={50}>
                      <path d="M20 52 C 12 40, 1 30, 1 19 A 19 19 0 0 1 39 19 C 39 30, 28 40, 20 52 Z" fill={on > 0.5 ? "#E11D74" : "#E9CFDA"} />
                      <circle cx="20" cy="19" r="7" fill="white" />
                    </svg>
                  </div>
                );
              })}
            </div>
          </Glass>
          <div style={{ position: "absolute", left: 40, bottom: -46, width: 36, height: 36, borderRadius: "50%", background: "white", boxShadow: "0 6px 16px rgba(131,24,67,0.12)" }} />
          <div style={{ position: "absolute", left: 6, bottom: -84, width: 22, height: 22, borderRadius: "50%", background: "white", boxShadow: "0 6px 16px rgba(131,24,67,0.12)" }} />
        </Appear>
        <Appear at={t(49)} style={{ position: "absolute", left: 90, top: 760 }}>
          <Silhouette size={240} />
        </Appear>
        <Appear at={t(68)} style={{ position: "absolute", left: 380, top: 900, width: 600 }}>
          <Glass style={{ padding: "16px 22px", borderRadius: 30, display: "flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,0.95)" }}>
            <Avatar who="tania" size={84} mood="happy" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Txt size={26} color={MUTED} weight={600}>
                সবার আগে মনে পড়া নাম
              </Txt>
              <Txt size={38}>তোমার নাম</Txt>
            </div>
          </Glass>
        </Appear>
        <Pop at={t(74)} style={{ position: "absolute", left: 380, top: 1040, width: 560, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "8px 30px", borderRadius: 18, border: "4px solid #E11D74", transform: "rotate(-3deg)", background: "rgba(255,255,255,0.9)" }}>
            <Grad size={44}>লোকাল ব্র্যান্ডিং</Grad>
          </div>
        </Pop>
      </Phase>
    </>
  );
};

// ---------- 3. not the biggest in the country, the most familiar in the area ----------

const Familiar: React.FC = () => {
  const fade = useProgress(t(78), t(79) + 0.3);
  const glow = useProgress(t(80), t(82));
  const frame = useCurrentFrame();
  return (
    <>
      <Appear at={t(76)} style={{ position: "absolute", left: 80, top: 520, width: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: 1 - fade * 0.55, filter: `grayscale(${fade})` }}>
        <div style={{ width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #E0F2FE, #BAE6FD)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <Globe size={200} color="#0284C7" strokeWidth={1.3} />
          <div style={{ position: "absolute", opacity: fade }}>
            <X size={260} color={RED} strokeWidth={2.4} />
          </div>
        </div>
        <Txt size={40} color={MUTED}>
          দেশের সবচেয়ে বড়
        </Txt>
      </Appear>
      <Appear at={t(80)} style={{ position: "absolute", left: 560, top: 540, width: 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <div style={{ width: 320, height: 320, borderRadius: "50%", position: "relative", background: "radial-gradient(circle, #FFF1F7, #FBCFE8)", boxShadow: `0 0 ${40 + glow * 60 + Math.sin(frame / 8) * 8}px rgba(244,114,182,${0.3 + glow * 0.4})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", top: -20 }}>
            <Crown size={90} color={GOLD} fill="#FDE68A" />
          </div>
          <Avatar who="tania" size={190} mood="happy" />
        </div>
        <Grad size={44}>এলাকার সবচেয়ে চেনা</Grad>
      </Appear>
      <Headline at={t(76)} icon={Crown} tint={AMBER}>
        <Say from={76} to={79} size={40} align="left" style={{ opacity: 0.6 }} />
        <Say from={80} to={84} size={54} align="left" hi={[81, 82]} />
      </Headline>
    </>
  );
};

// ---------- 4. the armoury box opens ----------

const WEAPONS: [LucideIcon, number][] = [
  [Search, 88],
  [Target, 150],
  [Star, 201],
  [Gift, 256],
  [Heart, 301],
];

const Armoury: React.FC = () => {
  const lid = useProgress(t(85) + 0.2, t(86) + 0.6, Easing.out(Easing.cubic));
  const one = useProgress(t(88), t(89));
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 960, top: 500, height: 300 }}>
        {WEAPONS.map(([Icon], i) => {
          const angle = -50 + i * 25;
          return (
            <Pop key={i} at={t(86) + 0.25 + i * 0.12} style={{ position: "absolute", left: 480 - 64 + Math.sin((angle * Math.PI) / 180) * 360, top: 150 - Math.cos((angle * Math.PI) / 180) * 130 + 60, transform: `scale(${i === 0 ? 1 + one * 0.25 : 1 - one * 0.1})` }}>
              <div style={{ width: 128, height: 128, borderRadius: 34, background: i === 0 && one > 0.5 ? "linear-gradient(135deg, #F472B6, #BE185D)" : "white", boxShadow: "0 14px 30px rgba(131,24,67,0.18)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                <Icon size={64} color={i === 0 && one > 0.5 ? "white" : "#BE185D"} />
                <div style={{ position: "absolute", top: -12, right: -12, width: 46, height: 46, borderRadius: "50%", background: GOLD, color: "white", fontFamily: fonts.display, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>{(i + 1).toLocaleString("bn-BD")}</div>
              </div>
            </Pop>
          );
        })}
      </div>
      {/* wooden box */}
      <Appear at={t(85) - 0.3} style={{ position: "absolute", left: 200, top: 800, width: 680, height: 300, perspective: 900 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 680, height: 70, borderRadius: "22px 22px 6px 6px", background: "linear-gradient(#A0673E, #7C4A28)", transformOrigin: "0% 100%", transform: `translateY(${-lid * 40}px) rotate(${-lid * 14}deg)`, boxShadow: "0 6px 0 #5E361C" }} />
        <div style={{ position: "absolute", left: 0, top: 70, width: 680, height: 230, borderRadius: "6px 6px 26px 26px", background: "repeating-linear-gradient(0deg, #8B5531 0 54px, #7A4A2A 54px 58px)", boxShadow: "0 26px 50px rgba(90,50,20,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ padding: "14px 30px", borderRadius: 16, background: "linear-gradient(135deg, #FDE68A, #D4A017)", boxShadow: "inset 0 2px 0 rgba(255,255,255,0.6), 0 6px 14px rgba(0,0,0,0.25)" }}>
            <Say from={85} to={87} size={42} style={{ color: "#5B3A0A" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 140, top: 70, width: 400, height: 40, background: "radial-gradient(closest-side, rgba(253,224,71,0.8), rgba(253,224,71,0))", opacity: lid }} />
      </Appear>
      <Headline at={t(88)} icon={Search}>
        <WeaponTitle n={1} from={90} to={95} inline />
      </Headline>
    </>
  );
};

// ---------- weapon header + tracker ----------

const WeaponTitle: React.FC<{ n: number; from: number; to: number; inline?: boolean }> = ({ n, from, to, inline }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
    <div style={{ flex: "none", padding: "8px 18px", borderRadius: 22, background: "linear-gradient(135deg, #F472B6, #BE185D)", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 10px 22px rgba(225,29,116,0.3)" }}>
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: "white", lineHeight: 1.1 }}>অস্ত্র</span>
      <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 50, color: "white", lineHeight: 1 }}>{n.toLocaleString("bn-BD")}</span>
    </div>
    <Say from={from} to={to} size={inline ? 46 : 48} align="left" />
  </div>
);

const WeaponHeader: React.FC<{ n: number; from: number; to: number }> = ({ n, from, to }) => (
  <Appear at={t(from) - 0.6} style={{ position: "absolute", left: 60, top: 470, width: 960 }}>
    <Glass style={{ padding: "16px 24px", borderRadius: 34, background: "rgba(255,255,255,0.94)" }}>
      <WeaponTitle n={n} from={from} to={to} />
    </Glass>
  </Appear>
);

// Five small slots under the corner pill; the current weapon is pink, done ones get a tick.
const Tracker: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  const o = Math.min(interpolate(frame, [fr(t(96)) - 14, fr(t(96))], [0, 1], clamp), interpolate(frame, [fr(t(358)) - 20, fr(t(358)) - 6], [1, 0], clamp));
  if (o <= 0) return null;
  const cur = WEAPONS.reduce((k, [, i], j) => (frame >= fr(t(i)) - 10 ? j : k), 0);
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 384, display: "flex", justifyContent: "center", gap: 18, opacity: o }}>
      {WEAPONS.map(([Icon], j) => {
        const on = j === cur;
        const done = j < cur;
        return (
          <div key={j} style={{ width: on ? 70 : 56, height: on ? 70 : 56, borderRadius: 20, background: on ? "linear-gradient(135deg, #F472B6, #BE185D)" : done ? "#FCE7F3" : "rgba(255,255,255,0.85)", border: on ? "none" : "2px solid #FBCFE8", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: on ? "0 10px 22px rgba(225,29,116,0.3)" : "none" }}>
            {done ? <Check size={30} color="#BE185D" strokeWidth={3} /> : <Icon size={on ? 36 : 28} color={on ? "white" : "#D58AAE"} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- 5. weapon 1: found on Google by area name ----------

const STEPS1: [number, LucideIcon, string, [string, string]][] = [
  [97, MapPin, "লোকাল এসইও-তে এলাকার নাম", PINK],
  [106, Store, "ফ্রি গুগল বিজনেস প্রোফাইল", PINK],
  [112, MapIcon, "শপ উঠবে গুগল ম্যাপে", PINK],
  [129, Hourglass, "কয়েক সপ্তাহ লাগতে পারে", AMBER],
];

const SearchScene: React.FC = () => {
  const { frame, f } = useTime();
  const query = "কেক মিরপুর";
  const typed = Math.round(interpolate(frame, [f(t(116)), f(t(119))], [0, query.length], clamp));
  const result = useProgress(t(121), t(121) + 0.5);
  return (
    <>
      <WeaponHeader n={1} from={90} to={95} />
      {/* phone */}
      <Appear at={t(96)} style={{ position: "absolute", left: 70, top: 610, width: 410, height: 510 }}>
        <div style={{ width: 410, height: 500, borderRadius: 54, background: "#1F1A1C", padding: 12, boxShadow: "0 30px 60px rgba(60,20,40,0.3)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#FFF8FB", overflow: "hidden", padding: "30px 18px 18px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", borderRadius: 999, background: "white", border: "2px solid #FBCFE8" }}>
              <Search size={28} color="#BE185D" />
              <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 30, color: typed ? INK : "#C9A9B8" }}>
                {typed ? query.slice(0, typed) : "খুঁজুন…"}
                {typed > 0 && typed < query.length ? "|" : ""}
              </span>
            </div>
            {result > 0 ? (
              <div style={{ opacity: result, transform: `translateY(${(1 - result) * 20}px)`, borderRadius: 26, background: "white", boxShadow: "0 10px 24px rgba(131,24,67,0.12)", padding: 16, display: "flex", flexDirection: "column", gap: 10, border: "3px solid #F9A8D4" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar who="tania" size={62} mood="happy" />
                  <Txt size={30}>তানিয়া'স কেক</Txt>
                </div>
                <Stars size={26} at={t(121) + 0.2} />
                <div style={{ height: 84, borderRadius: 18, background: "linear-gradient(135deg, #FBEFF2, #F3E4EA)", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 38, height: 10, background: "white" }} />
                  <div style={{ position: "absolute", left: 150, top: 0, bottom: 0, width: 10, background: "white" }} />
                  <MapPin size={46} color="#E11D74" fill="#FBCFE8" style={{ position: "absolute", left: 160, top: 6 }} />
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={22} color={MUTED} />
                  <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: MUTED }}>আপনার থেকে ১.২ কিমি দূরে</span>
                </div>
              </div>
            ) : (
              [0, 1, 2].map((i) => <div key={i} style={{ height: 70, borderRadius: 20, background: "rgba(249,168,212,0.18)" }} />)
            )}
          </div>
        </div>
      </Appear>
      {/* steps */}
      <div style={{ position: "absolute", left: 510, top: 620, width: 450, display: "flex", flexDirection: "column", gap: 20 }}>
        {STEPS1.map(([i, icon, label, tint]) => (
          <Appear key={label} at={t(i)}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px", borderRadius: 28, background: "rgba(255,255,255,0.96)", boxShadow: "0 12px 26px rgba(131,24,67,0.1)" }}>
              <IconTile icon={icon} tint={tint} size={66} />
              <Txt size={29}>{label}</Txt>
            </div>
          </Appear>
        ))}
        <Pop at={t(136)} style={{ alignSelf: "flex-start", marginLeft: 20 }}>
          <div style={{ padding: "8px 22px", borderRadius: 999, background: "#DCFCE7", border: "2px solid #22C55E" }}>
            <Txt size={28} color="#15803D">
              যত আগে শুরু, তত ভালো
            </Txt>
          </div>
        </Pop>
      </div>
      <Headline at={t(142)} icon={Search}>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          {[
            [142, "কেক", false],
            [142, "+", true],
            [144, "আপনার এলাকা", false],
            [148, "=", true],
            [148, "আপনার শপ", false],
          ].map(([i, s, op], k) => (
            <Pop key={k} at={t(i as number)}>
              {op ? (
                <Txt size={52} color={MUTED}>
                  {s as string}
                </Txt>
              ) : k === 4 ? (
                <div style={{ padding: "6px 22px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)" }}>
                  <Txt size={46} color="white">
                    {s as string}
                  </Txt>
                </div>
              ) : (
                <div style={{ padding: "6px 22px", borderRadius: 999, background: "#FCE7F3" }}>
                  <Txt size={46}>{s as string}</Txt>
                </div>
              )}
            </Pop>
          ))}
        </div>
      </Headline>
    </>
  );
};

// ---------- 6. weapon 2: ads only around home ----------

// People dots on the ad map (normalised); r < 0.3 of the width from home counts as inside.
const PEOPLE: [number, number][] = Array.from({ length: 28 }).map((_, i): [number, number] => {
  const c = i % 7;
  const r = Math.floor(i / 7);
  return [0.07 + c * 0.143 + ((i * 29) % 7) * 0.006, 0.2 + r * 0.2 + ((i * 17) % 5) * 0.02];
}).filter(([u, v]) => Math.hypot((u - 0.5) * 960, (v - 0.56) * 400) > 60);

const AdScene: React.FC = () => {
  const { frame, f } = useTime();
  const x0 = 60;
  const y0 = 610;
  const w = 960;
  const h = 400;
  const ring = useProgress(t(170), t(172) + 0.3, Easing.out(Easing.cubic));
  const target = useProgress(t(177), t(178));
  const far = useProgress(t(163), t(164));
  const R = 175;
  return (
    <>
      <WeaponHeader n={2} from={152} to={155} />
      <MapBase x={x0} y={y0} w={w} h={h} label="অ্যাড এলাকা">
        <div style={{ position: "absolute", left: w / 2 - R * ring, top: h * 0.56 - R * ring, width: R * 2 * ring, height: R * 2 * ring, borderRadius: "50%", background: "rgba(244,114,182,0.18)", border: "4px solid #E11D74", opacity: ring }} />
        {PEOPLE.map(([u, v], i) => {
          const dx = (u - 0.5) * w;
          const dy = (v - 0.56) * h;
          const inside = Math.hypot(dx, dy) < R;
          const shown = interpolate(frame, [f(t(156)) + i * 1.5, f(t(156)) + i * 1.5 + 8], [0, 1], clamp);
          const ad = inside ? target : 0;
          const cross = !inside && Math.hypot(dx, dy) > R * 1.2 ? far * (1 - target) : 0;
          return (
            <div key={i} style={{ position: "absolute", left: u * w - 22, top: v * h - 22, width: 44, height: 44, opacity: shown }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: ad > 0.5 ? "#F472B6" : inside ? "#E9CFDA" : "#E5E7EB", border: "3px solid white", boxShadow: "0 4px 10px rgba(0,0,0,0.12)", transform: `scale(${1 + ad * 0.15})` }} />
              {ad > 0 ? (
                <div style={{ position: "absolute", left: 20, top: -26, width: 34, height: 34, borderRadius: 10, background: "white", boxShadow: "0 4px 10px rgba(131,24,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center", opacity: ad, transform: `scale(${ad})` }}>
                  <Gift size={20} color="#E11D74" />
                </div>
              ) : null}
              {cross > 0 ? (
                <div style={{ position: "absolute", left: 4, top: 4, opacity: cross }}>
                  <X size={36} color={RED} strokeWidth={3} />
                </div>
              ) : null}
            </div>
          );
        })}
        <Pin u={0.5} v={0.56 + 0.06} w={w} h={h} drop={1} tania glow={ring} />
      </MapBase>
      <Pop at={t(156)} style={{ position: "absolute", right: 90, top: 630, opacity: 1 - ring }}>
        <div style={{ padding: "8px 20px", borderRadius: 999, background: "#FEE2E2", border: "2px solid #F87171", display: "flex", alignItems: "center", gap: 8 }}>
          <Globe size={28} color={RED} />
          <Txt size={28} color="#B91C1C">
            সারা দেশে অ্যাড?
          </Txt>
        </div>
      </Pop>
      <Pop at={t(177)} style={{ position: "absolute", right: 90, top: 630 }}>
        <div style={{ padding: "8px 20px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", display: "flex", alignItems: "center", gap: 8 }}>
          <Target size={28} color="white" />
          <Txt size={28} color="white">
            কম টাকায়, ঠিক কাস্টমারের কাছে
          </Txt>
        </div>
      </Pop>
      <div style={{ position: "absolute", left: 60, width: 900, top: 1030, display: "flex", gap: 16 }}>
        <Appear at={t(184)}>
          <Chip icon={MapPin} size={26}>
            মিষ্টিওতে ডেলিভারি এরিয়া
          </Chip>
        </Appear>
        <Appear at={t(190)}>
          <Chip icon={Check} tint={GREEN} size={26}>
            দূরের অর্ডারে লস নয়
          </Chip>
        </Appear>
      </div>
      <Headline at={t(196)} icon={Target}>
        <Say from={196} to={200} size={56} align="left" hi={[199, 200]} />
      </Headline>
    </>
  );
};

// ---------- 7. weapon 3: reviews from the neighbourhood ----------

const AREAS = ["মিরপুর ১০", "পল্লবী", "কাজীপাড়া"];
const AV = ["#FBCFE8", "#DDD6FE", "#FDE68A"];

const ReviewScene: React.FC = () => {
  const near = useProgress(t(206), t(207));
  const trust = useProgress(t(226), t(229));
  const name = useProgress(t(239), t(248));
  return (
    <>
      <WeaponHeader n={3} from={203} to={205} />
      <Phase from={t(201)} to={t(215)}>
        <div style={{ position: "absolute", left: 90, width: 900, top: 620, display: "flex", flexDirection: "column", gap: 22 }}>
          {AREAS.map((a, i) => {
            const me = i === 0;
            return (
              <Appear key={a} at={t(201) + 0.3 + i * 0.35}>
                <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 26px", borderRadius: 32, background: "white", boxShadow: me && near > 0 ? `0 0 0 ${4 * near}px #F472B6, 0 18px 40px rgba(225,29,116,${0.25 * near})` : "0 12px 26px rgba(131,24,67,0.1)", transform: `scale(${me ? 1 + near * 0.04 : 1 - near * 0.03})`, opacity: me ? 1 : 1 - near * 0.3 }}>
                  <div style={{ width: 84, height: 84, borderRadius: "50%", background: AV[i], display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
                    <Silhouette size={56} color="rgba(255,255,255,0.95)" />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                    <Stars size={30} />
                    <div style={{ height: 12, width: "80%", borderRadius: 6, background: "#F3E4EA" }} />
                    <div style={{ height: 12, width: "55%", borderRadius: 6, background: "#F3E4EA" }} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 16px", borderRadius: 999, background: "#FCE7F3" }}>
                    <MapPin size={24} color="#BE185D" />
                    <Txt size={28} color="#9D174D">
                      {a}
                    </Txt>
                  </div>
                </div>
              </Appear>
            );
          })}
        </div>
        <Pop at={t(210)} style={{ position: "absolute", left: 640, top: 580 }}>
          <div style={{ padding: "6px 18px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 10px 22px rgba(225,29,116,0.3)" }}>
            <House size={26} color="white" />
            <Txt size={26} color="white">
              পাশের বাসা
            </Txt>
          </div>
        </Pop>
      </Phase>
      <Phase from={t(215)}>
        <div style={{ position: "absolute", left: 90, width: 900, top: 620, display: "flex", flexDirection: "column", gap: 26 }}>
          {[
            [217, Globe, "দূরের অচেনা মানুষ", GREY, 0.25],
            [221, House, "পাড়ার পরিচিত মানুষ", PINK, 0.25 + 0.7 * trust],
          ].map(([i, icon, label, tint, v]) => (
            <Appear key={label as string} at={t(i as number)}>
              <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 24px", borderRadius: 30, background: "rgba(255,255,255,0.96)", boxShadow: "0 12px 26px rgba(131,24,67,0.1)" }}>
                <IconTile icon={icon as LucideIcon} tint={tint as [string, string]} size={78} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                  <Txt size={32}>{label as string}</Txt>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Txt size={24} color={MUTED} weight={600}>
                      ভরসা
                    </Txt>
                    <div style={{ flex: 1, height: 20, borderRadius: 10, background: "#F3E4EA", overflow: "hidden" }}>
                      <div style={{ width: `${(v as number) * 100}%`, height: "100%", borderRadius: 10, background: (tint as [string, string])[1] }} />
                    </div>
                  </div>
                </div>
              </div>
            </Appear>
          ))}
          <Appear at={t(230)}>
            <Chip icon={ThumbsUp} size={30}>
              খুশি কাস্টমার → শপে বা গুগলে রিভিউ
            </Chip>
          </Appear>
        </div>
        <Appear at={t(239)} style={{ position: "absolute", left: 90, width: 840, top: 1000 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 22px", borderRadius: 28, background: "white", boxShadow: "0 12px 26px rgba(131,24,67,0.1)" }}>
            <Txt size={28}>এলাকায় নাম</Txt>
            <div style={{ flex: 1, height: 26, borderRadius: 13, background: "#FCE7F3", overflow: "hidden" }}>
              <div style={{ width: `${12 + name * 88}%`, height: "100%", borderRadius: 13, background: "linear-gradient(90deg, #F472B6, #BE185D)" }} />
            </div>
            <Star size={40} color={GOLD} fill={GOLD} style={{ transform: `scale(${0.8 + name * 0.3})` }} />
          </div>
        </Appear>
      </Phase>
      <Headline at={t(250)} icon={Star} tint={AMBER}>
        <Say from={250} to={255} size={52} align="left" hi={[253, 254, 255]} />
      </Headline>
    </>
  );
};

// ---------- 8. weapon 4: a brand you can hold ----------

const CakeBox: React.FC<{ size: number; sticker?: number; card?: number }> = ({ size, sticker = 0, card = 0 }) => {
  const k = size / 300;
  return (
    <div style={{ position: "relative", width: size, height: size * 0.86 }}>
      <div style={{ position: "absolute", left: 0, top: 40 * k, width: size, height: 218 * k, borderRadius: 24 * k, background: "linear-gradient(160deg, #FFFFFF, #FCE7F3)", boxShadow: "0 24px 50px rgba(131,24,67,0.2)", border: `${3 * k}px solid #FBCFE8` }} />
      <div style={{ position: "absolute", left: -10 * k, top: 20 * k, width: size + 20 * k, height: 50 * k, borderRadius: 16 * k, background: "linear-gradient(#FBCFE8, #F9A8D4)" }} />
      <div style={{ position: "absolute", left: size / 2 - 16 * k, top: 20 * k, width: 32 * k, height: 238 * k, background: "#E11D74", opacity: 0.85 }} />
      <div style={{ position: "absolute", left: size / 2 - 120 * k, top: 110 * k, width: 240 * k, padding: `${10 * k}px`, borderRadius: 999, background: "white", border: `${3 * k}px solid #E11D74`, textAlign: "center", boxShadow: sticker > 0 ? `0 0 ${30 * sticker * k}px rgba(244,114,182,0.9)` : "none", transform: `scale(${1 + sticker * 0.08})` }}>
        <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 30 * k, color: "#BE185D" }}>তানিয়া'স কেক</span>
      </div>
      <div style={{ position: "absolute", left: size - 40 * k, top: 140 * k, width: 120 * k, height: 150 * k, borderRadius: 14 * k, background: "white", boxShadow: card > 0 ? `0 0 0 ${4 * card}px #F472B6, 0 12px 26px rgba(131,24,67,0.2)` : "0 12px 26px rgba(131,24,67,0.2)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 * k, transform: "rotate(8deg)" }}>
        <QrCode size={72 * k} color={INK} />
        <span style={{ fontFamily: fonts.body, fontWeight: 700, fontSize: 18 * k, color: INK }}>শপের লিংক</span>
      </div>
    </div>
  );
};

const GUESTS = 15;
const guestAt = (i: number): [number, number] => {
  const a = Math.PI * (1.05 + (i / (GUESTS - 1)) * 0.9) + (i % 2) * 0.05;
  const r = i % 2 ? 1 : 0.82;
  return [540 + Math.cos(a) * 410 * r, 930 + Math.sin(a) * 220 * r];
};

const BoxScene: React.FC = () => {
  const { frame, f } = useTime();
  const move = useProgress(t(263) - 0.3, t(265), Easing.out(Easing.cubic));
  const party = useProgress(t(269), t(270));
  const sticker = useProgress(t(276), t(277)) * (1 - useProgress(t(281), t(282)));
  const card = useProgress(t(281), t(282));
  const take = useProgress(t(286), t(288), Easing.inOut(Easing.cubic));
  const seen = Math.round(interpolate(frame, [f(t(271)) - 6, f(t(272)) + 6], [1, GUESTS], clamp));
  const counter = useProgress(t(271) - 0.2, t(271) + 0.2);
  const [gx, gy] = guestAt(4);
  return (
    <>
      <WeaponHeader n={4} from={258} to={262} />
      {/* the box rides out (moving ad), then sits on the birthday table */}
      <div style={{ position: "absolute", left: interpolate(move, [0, 1], [-300, 390]), top: 800, opacity: move > 0 ? 1 : 0, transform: `scale(${1 - party * 0.15})`, transformOrigin: "150px 130px" }}>
        <CakeBox size={300} sticker={sticker} card={card * (1 - take)} />
        {move < 1 ? <div style={{ position: "absolute", left: -120, top: 120, width: 100, height: 8, borderRadius: 4, background: "#F9A8D4", opacity: 1 - move }} /> : null}
      </div>
      <div style={{ position: "absolute", left: 300, top: 620, opacity: 1 - party }}>
        <Pop at={t(266)}>
          <Chip icon={Sparkles} size={32}>
            চলন্ত বিজ্ঞাপন
          </Chip>
        </Pop>
      </div>
      {party > 0 ? (
        <>
          {Array.from({ length: GUESTS }).map((_, i) => {
            const [x, y] = guestAt(i);
            const p = interpolate(frame, [f(t(270)) + i * 1.6, f(t(270)) + i * 1.6 + 8], [0, 1], clamp);
            const ang = Math.atan2(930 - y, 540 - x);
            return (
              <div key={i} style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: "50%", background: ["#FBCFE8", "#DDD6FE", "#FDE68A", "#BBF7D0", "#BAE6FD"][i % 5], border: "3px solid white", boxShadow: "0 6px 14px rgba(131,24,67,0.15)", opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
                {[-12, 12].map((ex) => (
                  <div key={ex} style={{ position: "absolute", left: 30 + ex + Math.cos(ang) * 4, top: 26 + Math.sin(ang) * 4, width: 9, height: 9, borderRadius: "50%", background: INK }} />
                ))}
              </div>
            );
          })}
          <Pop at={t(270)} style={{ position: "absolute", left: 90, top: 1030 }}>
            <PartyPopper size={60} color="#E11D74" />
          </Pop>
          <div style={{ position: "absolute", left: 60, width: 960, top: 588, display: "flex", justifyContent: "center", opacity: counter }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 26px 10px 14px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 14px 30px rgba(225,29,116,0.3)" }}>
              <Users size={40} color="white" />
              <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 40, color: "white", lineHeight: 1 }}>{seen.toLocaleString("bn-BD")} জন দেখছেন</span>
            </div>
          </div>
          {/* one guest pockets the card */}
          {take > 0 ? (
            <div style={{ position: "absolute", left: interpolate(take, [0, 1], [690, gx - 30]), top: interpolate(take, [0, 1], [920, gy - 70]), width: 70, height: 88, borderRadius: 10, background: "white", boxShadow: "0 0 0 3px #F472B6, 0 10px 20px rgba(131,24,67,0.25)", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${8 - take * 20}deg) scale(${1 - take * 0.3})` }}>
              <QrCode size={46} color={INK} />
            </div>
          ) : null}
          <Pop at={t(290)} style={{ position: "absolute", left: 300, top: 1040 }}>
            <Chip icon={Check} tint={GREEN} size={28}>
              পরের বার খুঁজতে হবে না
            </Chip>
          </Pop>
        </>
      ) : null}
      <Headline at={t(293)} icon={Gift}>
        <Say from={293} to={300} size={48} align="left" hi={[296, 297]} />
      </Headline>
    </>
  );
};

// ---------- 9. weapon 5: remember your customers ----------

const RememberScene: React.FC = () => {
  const sent = useProgress(t(301) + 1.2, t(301) + 1.8);
  const sister = useProgress(t(310), t(311));
  const houses = [0, 1, 2, 3, 4];
  const { frame, f } = useTime();
  return (
    <>
      <WeaponHeader n={5} from={303} to={306} />
      <Phase from={t(301)} to={t(316)}>
        <Appear at={t(301)} style={{ position: "absolute", left: 70, top: 610, width: 940 }}>
          <Glass style={{ borderRadius: 36, padding: "20px 24px", background: "rgba(255,255,255,0.96)", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Users size={34} color="#BE185D" />
              <Txt size={32}>কাস্টমার তালিকা</Txt>
              <img src={LOGO} style={{ width: 44, height: 42, marginLeft: "auto", mixBlendMode: "multiply" }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 16px", borderRadius: 24, background: "#FFF1F7", border: "3px solid #F9A8D4" }}>
              <Avatar who="rumana" size={76} mood={frame >= f(t(307)) ? "happy" : "calm"} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Txt size={32}>রুমানা আপা</Txt>
                <Txt size={24} color={MUTED} weight={600}>
                  কাজীপাড়া
                </Txt>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: "white" }}>
                <CalendarHeart size={30} color="#E11D74" />
                <Txt size={26}>মার্চ · ছেলের জন্মদিন</Txt>
              </div>
            </div>
            {[0, 1].map((i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 16px", opacity: 0.6 }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#F3E4EA" }} />
                <div style={{ height: 14, width: 260 - i * 60, borderRadius: 7, background: "#F3E4EA" }} />
              </div>
            ))}
          </Glass>
        </Appear>
        <div style={{ position: "absolute", left: 90, top: 1000, display: "flex", alignItems: "center", gap: 14, opacity: sent, transform: `translateX(${(1 - sent) * -30}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px 10px 12px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)" }}>
            <Send size={30} color="white" />
            <Txt size={28} color="white">
              মার্চের শুরুতে মেসেজ
            </Txt>
          </div>
        </div>
        <div style={{ position: "absolute", left: 560, top: 980, display: "flex", alignItems: "center", gap: 14, opacity: sister }}>
          <Avatar who="rumana" size={80} mood="happy" />
          <div style={{ width: 70 * sister, height: 6, borderRadius: 3, background: "#F472B6" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Silhouette size={70} color="#DDD6FE" />
            <Txt size={22} color={MUTED} weight={600}>
              বোন
            </Txt>
          </div>
        </div>
      </Phase>
      <Phase from={t(316)}>
        <div style={{ position: "absolute", left: 70, width: 940, top: 620, display: "flex", gap: 24 }}>
          <Appear at={t(316)} style={{ flex: 1 }}>
            <Glass style={{ borderRadius: 34, padding: "24px 20px", background: "rgba(255,255,255,0.9)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <IconTile icon={Building2} tint={GREY} size={100} />
              <Txt size={34} color={MUTED}>
                বড় বেকারি
              </Txt>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <X size={36} color={RED} strokeWidth={3} />
                <Txt size={28} color={MUTED}>
                  ছেলের নাম জানে না
                </Txt>
              </div>
            </Glass>
          </Appear>
          <Appear at={t(324)} style={{ flex: 1 }}>
            <Glass style={{ borderRadius: 34, padding: "24px 20px", background: "white", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, boxShadow: "0 18px 40px rgba(225,29,116,0.2)", border: "3px solid #F9A8D4" }}>
              <Avatar who="tania" size={100} mood="happy" />
              <Grad size={36}>আপনি</Grad>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Check size={36} color="#16A34A" strokeWidth={3} />
                <Txt size={28}>জানেন</Txt>
              </div>
            </Glass>
          </Appear>
        </div>
        <Pop at={t(330)} style={{ position: "absolute", left: 60, width: 960, top: 905, display: "flex", justifyContent: "center" }}>
          <Chip icon={Crown} tint={AMBER} size={30}>
            সবচেয়ে বড় শক্তি
          </Chip>
        </Pop>
        <Appear at={t(331)} style={{ position: "absolute", left: 70, top: 1010 }}>
          <Chip icon={CalendarHeart} size={26}>
            বিশেষ দিন মনে রাখা
          </Chip>
        </Appear>
        <div style={{ position: "absolute", left: 500, top: 1010, display: "flex", gap: 12 }}>
          {houses.map((i) => {
            const p = interpolate(frame, [f(t(346)) + i * 4, f(t(346)) + i * 4 + 8], [0, 1], clamp);
            return (
              <div key={i} style={{ width: 76, height: 76, borderRadius: 22, background: p > 0.5 ? "linear-gradient(135deg, #F472B6, #BE185D)" : "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.9 + p * 0.1})`, boxShadow: p > 0.5 ? "0 10px 20px rgba(225,29,116,0.3)" : "none" }}>
                <House size={40} color={p > 0.5 ? "white" : "#D58AAE"} />
              </div>
            );
          })}
        </div>
      </Phase>
      <Headline at={t(351)} icon={Heart}>
        <Say from={351} to={357} size={52} align="left" hi={[356, 357]} />
      </Headline>
    </>
  );
};

// ---------- 10. the change: bubbles all over the map carry তানিয়া's logo ----------

const BUBBLES: [number, number, number][] = [
  [0.2, 0.3, 0], [0.75, 0.24, 0.5], [0.36, 0.7, 1.0], [0.84, 0.6, 1.4], [0.12, 0.66, 1.9], [0.6, 0.42, 2.3], [0.5, 0.9, 2.8], [0.88, 0.88, 3.3],
];

const Change: React.FC = () => {
  const { frame, f } = useTime();
  const glow = useProgress(t(358), t(360));
  const x = 60;
  const y = 470;
  const w = 960;
  const h = 640;
  return (
    <>
      <MapBase x={x} y={y} w={w} h={h}>
        {PINS.map(([u, v], i) => (
          <Pin key={i} u={u} v={v} w={w} h={h} drop={1} tania={i === 0} glow={i === 0 ? glow : 0} />
        ))}
        {BUBBLES.map(([u, v, d], i) => {
          const p = interpolate(frame, [f(t(358) + d), f(t(358) + d) + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          const withText = i % 3 === 0;
          return (
            <div key={i} style={{ position: "absolute", left: u * w - 60, top: v * h - 120, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: "30% 100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 14px 8px 8px", borderRadius: 999, background: "white", boxShadow: "0 8px 20px rgba(131,24,67,0.18)" }}>
                <div style={{ width: 46, height: 46, borderRadius: "50%", background: "linear-gradient(135deg, #F472B6, #BE185D)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Store size={24} color="white" />
                </div>
                {withText ? <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: INK, whiteSpace: "nowrap" }}>কেক লাগবে…</span> : null}
              </div>
              <div style={{ position: "absolute", left: 22, bottom: -14, width: 14, height: 14, borderRadius: "50%", background: "white" }} />
            </div>
          );
        })}
      </MapBase>
    </>
  );
};

// ---------- 11. finale: তানিয়া's shop page, the two closing lines, end card ----------

const Finale: React.FC = () => {
  const card = useProgress(END_AT, END_AT + 0.6);
  return (
    <>
      <div style={{ opacity: 1 - card, position: "absolute", inset: 0 }}>
        <Appear at={t(394) - 0.4} style={{ position: "absolute", left: 100, top: 480, width: 880 }}>
          <Glass style={{ borderRadius: 40, overflow: "hidden", padding: 0, background: "white" }}>
            <div style={{ height: 150, background: "linear-gradient(120deg, #FBCFE8, #F9A8D4 60%, #FDE68A)", position: "relative" }}>
              <div style={{ position: "absolute", left: 30, bottom: -60, borderRadius: "50%", border: "6px solid white", overflow: "hidden", background: "white" }}>
                <Avatar who="tania" size={140} mood="happy" />
              </div>
            </div>
            <div style={{ padding: "70px 34px 30px", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Grad size={54}>তানিয়া'স কেক, মিরপুর</Grad>
                <Crown size={50} color={GOLD} fill="#FDE68A" />
              </div>
              <Stars size={34} />
            </div>
          </Glass>
        </Appear>
        <div style={{ position: "absolute", left: 60, width: 960, top: 930, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
          <Say from={394} to={399} size={46} />
          <Say from={400} to={403} size={62} hi={[401, 402]} />
        </div>
      </div>
      {card > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 30, opacity: card, transform: `translateY(${(1 - card) * 30}px)` }}>
          <Glass style={{ padding: 16, borderRadius: 36, background: "rgba(255,255,255,0.98)" }}>
            <img src={LOGO} style={{ width: 190, height: 179, display: "block", mixBlendMode: "multiply" }} />
          </Glass>
          <Grad size={58}>নিজের এলাকার রানি হোন</Grad>
          <div style={{ position: "relative", padding: "18px 44px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 18px 40px rgba(225,29,116,0.32)", overflow: "hidden", fontFamily: fonts.ui, fontWeight: 600, fontSize: 46, color: "white" }}>
            www.mishtio.com
            <Sweep from={END_AT + 0.8} to={END_AT + 2} />
          </div>
        </div>
      ) : null}
      <Confetti at={t(402)} x={540} y={900} />
    </>
  );
};

// ---------- assembly ----------

const SCENES: [start: number, comp: React.FC][] = [
  [0, Hook],
  [t(21), Question],
  [t(76), Familiar],
  [t(85), Armoury],
  [t(96), SearchScene],
  [t(150), AdScene],
  [t(201), ReviewScene],
  [t(256), BoxScene],
  [t(301), RememberScene],
  [t(358), Change],
  [t(394), Finale],
];
const PRE = 0.45;

// Script note: no effects while anyone speaks; keep only cues that land in a silent gap.
const inGap = (s: number) => GAPS.some(([a, b]) => s >= a + 0.05 && s <= b - 0.15);
const cues: Cue[] = (
  [
    [0.02, "pop"],
    ...SCENES.slice(1).map(([s]): Cue => [s - 0.45, "whoosh"]),
    [t(14) - 0.3, "ding"],
    [t(76) - 0.2, "ding"],
    [t(88) - 0.3, "pop"],
    [t(142) - 0.3, "ding"],
    [t(196) - 0.3, "ding"],
    [t(250) - 0.3, "ding"],
    [t(293) - 0.3, "ding"],
    [t(351) - 0.3, "ding"],
    [END_AT + 0.1, "whoosh"],
  ] as Cue[]
).filter(([s]) => inGap(s));

export const Video32: React.FC = () => {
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
            const to = last ? TOTAL_SECONDS_32 + 1 : SCENES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last} push={false}>
                <Comp />
              </SlideScene>
            );
          })}
          <Tracker />
          <Talk />
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-local.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
