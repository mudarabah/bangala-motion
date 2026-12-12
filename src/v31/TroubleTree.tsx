// "টাকা দিয়ে ঝামেলার গাছ লাগাবেন?" — মিষ্টি আপুর কেক ব্যবসার ক্লাস (Mishtio), 9:16 reel.
// Laid out in 1080x1920 design units, zoomed 2x (2160x3840 composition, rendered at scale 0.5).
// One voice plays তানিয়া, মিষ্টি আপু and the narrator; the speaker card shows who talks.
// Spoken lines are word ranges of src/v31/timeline.ts. Costs, labels and the end card are the
// script's on-screen text; every cost is the script's "আনুমানিক উদাহরণ".
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
import React from "react";
import { Audio } from "@remotion/media";
import {
  AlarmClock,
  BadgeCheck,
  Check,
  Coffee,
  Crown,
  DatabaseBackup,
  Flower2,
  Heart,
  RefreshCw,
  Server,
  ShieldCheck,
  ShieldAlert,
  Smartphone,
  TrendingUp,
  UserX,
  Wallet,
  Frown,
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
import { audioDuration, DISPLAY, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_31 = audioDuration + tail;
const END_AT = audioDuration + 0.2;
const VW = 1080;
const VH = 1920;
const INK = "#3B1A10";
const MUTED = "#7A5A50";
const RED = "#DC2626";
const GREEN: [string, string] = ["#86EFAC", "#16A34A"];
const AMBER: [string, string] = ["#FDE68A", "#D97706"];
const ROSE: [string, string] = ["#FCA5A5", "#DC2626"];

// ---------- who speaks ----------

type Sp = Who | "narr";
// [first word, last word, speaker]; the narrator's lines in `hide` ranges are drawn inside the
// scene (fruit labels, thorn cards, headlines), so the speaker card steps aside for them.
const LINES: [number, number, Sp][] = [
  [0, 7, "tania"], [8, 14, "tania"], [15, 19, "tania"],
  [20, 23, "apu"], [24, 28, "apu"],
  [34, 41, "apu"],
  [50, 53, "apu"], [54, 57, "apu"], [58, 60, "apu"], [61, 65, "apu"], [66, 72, "apu"],
  [105, 110, "tania"],
  [111, 115, "apu"], [117, 123, "apu"], [124, 131, "apu"], [132, 138, "apu"],
  [139, 142, "narr"], [143, 148, "narr"], [149, 154, "narr"], [155, 158, "narr"], [159, 163, "narr"],
  [169, 174, "apu"], [175, 184, "apu"], [185, 192, "apu"], [193, 200, "apu"],
  [201, 208, "tania"],
  [209, 212, "apu"], [213, 220, "apu"],
];
// Word ranges the narrator reads that live in the scene, not the card.
const IN_SCENE: [number, number][] = [[29, 33], [42, 49], [73, 104], [164, 168], [221, 230]];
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
const TalkingHead: React.FC<{ who: Who; size: number; mood?: "calm" | "worried" | "happy" }> = ({ who, size, mood }) => (
  <Avatar who={who} size={size} talk={useTalk(who)} mood={mood} />
);

// Speaker card: the current line, with the talking face (or a flower for the narrator).
const Talk: React.FC = () => {
  const frame = useCurrentFrame();
  const fr = (s: number) => Math.round(s * 30);
  let k = -1;
  LINES.forEach(([a], i) => {
    if (frame >= fr(t(a)) - 8) k = i;
  });
  if (k < 0) return null;
  const [a, b, who] = LINES[k];
  const nextLine = k + 1 < LINES.length ? t(LINES[k + 1][0]) : Infinity;
  // an in-scene narrator part between this line and the next hides the card
  const hideAt = Math.min(...IN_SCENE.map(([s0]) => t(s0)).filter((s0) => s0 > t(b) && s0 < nextLine), nextLine === Infinity ? audioDuration : Infinity);
  const prevLine = k > 0 ? LINES[k - 1][1] : -1;
  const shownBefore = k > 0 && !IN_SCENE.some(([s0]) => s0 > prevLine && s0 < a);
  const inn = shownBefore ? 1 : interpolate(frame, [fr(t(a)) - 14, fr(t(a)) - 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = hideAt === Infinity ? 1 : interpolate(frame, [fr(hideAt) - 14, fr(hideAt) - 4], [1, 0], clamp);
  const o = Math.min(inn, out);
  if (o <= 0) return null;
  const narr = who === "narr";
  return (
    <div style={{ position: "absolute", left: 50, top: 1150, width: 890, opacity: o, transform: `translateY(${(1 - inn) * 26}px)` }}>
      <Glass style={{ padding: "22px 30px 22px 22px", borderRadius: 40, display: "flex", gap: 26, alignItems: "center", minHeight: 214, background: narr ? "rgba(255,247,251,0.95)" : "rgba(255,255,255,0.92)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: "none", width: 150 }}>
          {narr ? <IconTile icon={Flower2} tint={PINK} size={120} /> : <TalkingHead who={who as Who} size={128} mood={who === "tania" && k === 11 ? "worried" : "calm"} />}
          {narr ? null : <NameTag who={who as Who} />}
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

const Grad: React.FC<{ children: React.ReactNode; size: number; green?: boolean; style?: React.CSSProperties }> = ({ children, size, green, style }) => (
  <span
    style={{
      fontFamily: fonts.display,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.2,
      backgroundImage: green ? "linear-gradient(90deg, #16A34A, #15803D)" : "linear-gradient(90deg, #E11D74, #A21CAF)",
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

const Corner: React.FC = () => (
  <div style={{ position: "absolute", left: 50, right: 50, top: 300, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <Glass style={{ padding: "8px 20px 8px 10px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12, background: "rgba(255,255,255,0.94)" }}>
      <img src={LOGO} style={{ width: 52, height: 49, mixBlendMode: "multiply" }} />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 24, color: "#7A2E4F" }}>মিষ্টি আপুর কেক ব্যবসার ক্লাস</span>
    </Glass>
    <div style={{ padding: "6px 16px", borderRadius: 999, background: "rgba(255,255,255,0.8)", fontFamily: fonts.body, fontWeight: 500, fontSize: 21, color: MUTED }}>কাল্পনিক দৃশ্য</div>
  </div>
);

const Estimate: React.FC<{ top?: number }> = ({ top = 388 }) => (
  <div style={{ position: "absolute", right: 50, top, padding: "6px 16px", borderRadius: 999, background: "#FEF3C7", border: "2px solid #F59E0B", fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: "#92400E" }}>আনুমানিক উদাহরণ</div>
);

const VBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const d = (p: number, a: number, ph = 0) => Math.sin(frame / p + ph) * a;
  return (
    <AbsoluteFill style={{ background: "#FFF7FA", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1100, height: 1100, left: -420 + d(120, 50), top: -160 + d(140, 40, 1), background: "radial-gradient(closest-side, rgba(249,168,212,0.5), rgba(249,168,212,0))" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(130, 50, 2), top: 640 + d(110, 50, 3), background: "radial-gradient(closest-side, rgba(187,247,208,0.45), rgba(187,247,208,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -200 + d(150, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(253,224,150,0.3), rgba(253,224,150,0))" }} />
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

// ---------- the tree ----------

// Branch tips (fruits / flowers) in design units; the trunk stands at x 540 on y 1090.
const TIPS: [number, number][] = [
  [300, 610],
  [780, 610],
  [215, 820],
  [865, 820],
  [540, 500],
];

// Grows 0..1; `thorns` 0..1 adds spikes; `bloom` makes it the pink Mishtio tree.
const Tree: React.FC<{ grow: number; thorns?: number; bloom?: boolean; scale?: number; style?: React.CSSProperties }> = ({ grow, thorns = 0, bloom, scale = 1, style }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 40) * 1.2;
  const leaf = bloom ? ["#FBCFE8", "#F9A8D4", "#F472B6"] : ["#A7D58A", "#7FBF63", "#5FA348"];
  const bark = bloom ? "#9D5B6E" : "#7A4A2A";
  const g = Math.max(0, grow);
  const canopy = interpolate(g, [0.35, 1], [0, 1], clamp);
  const trunkH = 520 * Math.min(1, g / 0.5);
  return (
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute", left: 0, top: 0, transform: `scale(${scale}) rotate(${sway * 0.3}deg)`, transformOrigin: "540px 1090px", ...style }}>
      <ellipse cx="540" cy="1095" rx={260 * Math.min(1, g * 2)} ry="26" fill="rgba(120,80,40,0.16)" />
      {/* canopy blobs behind */}
      <g opacity={canopy} transform={`translate(540 700) scale(${0.4 + 0.6 * canopy}) translate(-540 -700)`}>
        {[
          [540, 560, 230],
          [330, 660, 190],
          [750, 660, 190],
          [250, 820, 140],
          [830, 820, 140],
          [540, 760, 210],
        ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={leaf[i % 3]} opacity={0.9} />
        ))}
      </g>
      {/* trunk + branches */}
      <path d={`M520 1090 Q526 ${1090 - trunkH * 0.5} 532 ${1090 - trunkH} L548 ${1090 - trunkH} Q556 ${1090 - trunkH * 0.5} 562 1090 Z`} fill={bark} />
      {g > 0.45
        ? TIPS.map(([x, y], i) => {
            const p = interpolate(g, [0.45 + i * 0.06, 0.75 + i * 0.05], [0, 1], clamp);
            const sx = 540;
            const sy = 760 + (i % 2) * 40;
            return <path key={i} d={`M${sx} ${sy} Q${(sx + x) / 2} ${y + 40} ${sx + (x - sx) * p} ${sy + (y - sy) * p}`} stroke={bark} strokeWidth={14 - i} fill="none" strokeLinecap="round" />;
          })
        : null}
      {/* thorns */}
      {thorns > 0
        ? TIPS.flatMap(([x, y], i) =>
            [0.35, 0.6, 0.85].map((p, k) => {
              const sx = 540 + (x - 540) * p;
              const sy = 760 + (i % 2) * 40 + (y - 760 - (i % 2) * 40) * p;
              const s = thorns * 26;
              return <path key={`${i}-${k}`} d={`M${sx - 8} ${sy} L${sx} ${sy - s} L${sx + 8} ${sy} Z`} fill="#4A2A18" transform={`rotate(${k * 50 - 40 + i * 20} ${sx} ${sy})`} />;
            }),
          )
        : null}
      {/* flowers on the pink tree */}
      {bloom
        ? [
            [430, 520], [650, 520], [360, 700], [720, 700], [540, 640], [280, 860], [800, 860], [470, 820], [610, 820],
          ].map(([x, y], i) => {
            const p = interpolate(canopy, [0.5 + (i % 4) * 0.1, 0.9 + (i % 4) * 0.025], [0, 1], clamp);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${p}) rotate(${frame * 0.4 + i * 30})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse key={a} cx="0" cy="-14" rx="10" ry="15" fill="white" transform={`rotate(${a})`} />
                ))}
                <circle r="8" fill="#FBBF24" />
              </g>
            );
          })
        : null}
    </svg>
  );
};

// A fruit with its label (script's fruit table); `hi` glows while Apu mentions it.
const Fruit: React.FC<{ at: number; x: number; y: number; name: string; cost: string; hi?: number; dim?: number }> = ({ at, x, y, name, cost, hi = 0, dim = 0 }) => {
  const { frame, f } = useTime();
  const p = interpolate(frame, [f(at) - 4, f(at) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  if (p <= 0) return null;
  const left = x < 540;
  return (
    <div style={{ position: "absolute", left: x - 36, top: y - 10, opacity: 1 - dim * 0.6 }}>
      <svg width={72} height={80} viewBox="0 0 72 80" style={{ transform: `scale(${p * (1 + hi * 0.15)})`, transformOrigin: "36px 10px", filter: hi > 0 ? `drop-shadow(0 0 ${12 * hi}px rgba(220,38,38,0.7))` : undefined }}>
        <path d="M36 4 L36 16" stroke="#5B3A1E" strokeWidth="4" strokeLinecap="round" />
        <path d="M36 12 Q48 2 56 8 Q46 16 36 12 Z" fill="#4D9B3A" />
        <circle cx="36" cy="46" r="28" fill="#E5484D" />
        <circle cx="26" cy="36" r="7" fill="rgba(255,255,255,0.45)" />
        <text x="36" y="55" textAnchor="middle" fontSize="26" fontWeight="800" fill="white" fontFamily={fonts.display}>
          ৳
        </text>
      </svg>
      <div
        style={{
          position: "absolute",
          top: 84,
          [left ? "left" : "right"]: -30,
          opacity: p,
          padding: "8px 16px",
          borderRadius: 18,
          background: hi > 0 ? `rgba(254,226,226,${0.6 + 0.4 * hi})` : "rgba(255,255,255,0.96)",
          border: `2px solid rgba(220,38,38,${0.15 + 0.6 * hi})`,
          boxShadow: "0 10px 24px rgba(131,24,67,0.12)",
          whiteSpace: "nowrap",
          textAlign: left ? "left" : "right",
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 28, color: INK }}>{name}</div>
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: MUTED }}>{cost}</div>
      </div>
    </div>
  );
};

const FRUITS: [word: number, name: string, cost: string, mention: number][] = [
  [42, "ডোমেইন", "বছরে ৳১,২০০–২,০০০", 50],
  [43, "সার্ভার বা হোস্টিং", "মাসে ৳১,০০০–২,০০০", 54],
  [46, "ডেভেলপার", "শুরুতে ৳২০,০০০–৫০,০০০+", 58],
  [47, "মেইনটেন্যান্স", "মাসে ৳১,০০০–৩,০০০", 61],
  [48, "নতুন ফিচার", "প্রতিবার আলাদা খরচ", 66],
];

const useHi = (from: number, to: number) => {
  const { frame, f } = useTime();
  return Math.min(interpolate(frame, [f(from) - 6, f(from) + 4], [0, 1], clamp), interpolate(frame, [f(to) - 6, f(to) + 4], [1, 0], clamp));
};

// ---------- scenes ----------

// 1. Hook: Tania sees ৳299/month and wants "one-time" instead; Apu offers to show a tree.
const Hook: React.FC = () => {
  const { frame, f } = useTime();
  const tilt = Math.sin(frame / 14) * 2;
  const once = useProgress(t(15) - 0.2, t(15) + 0.3);
  const seed = useProgress(t(27) - 0.3, t(27) + 0.3, Easing.out(Easing.back(1.5)));
  const q = useProgress(t(29) - 0.3, t(29) + 0.2);
  const shift = useProgress(t(24) - 0.3, t(24) + 0.4);
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 430, transform: `translateX(${-shift * 30}px)`, opacity: 1 - q * 0.25 }}>
        <TalkingHead who="tania" size={200} mood="worried" />
      </div>
      <div style={{ position: "absolute", left: 330, top: 410, transform: `rotate(${tilt}deg) translateY(${-q * 10}px)`, opacity: 1 - q * 0.6 }}>
        <div style={{ width: 300, height: 450, borderRadius: 44, padding: 12, background: "#3B1A10", boxShadow: "0 24px 50px rgba(59,26,16,0.25)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 34, background: "linear-gradient(180deg, #FFF1F5, #FCE7F3)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <img src={LOGO} style={{ width: 90, height: 85, mixBlendMode: "multiply" }} />
            <Grad size={74}>৳২৯৯</Grad>
            <Txt size={34} color={MUTED} weight={600}>
              প্রতি মাসে
            </Txt>
          </div>
        </div>
        <Pop at={t(3)} style={{ position: "absolute", right: -40, top: -30 }}>
          <div style={{ width: 86, height: 86, borderRadius: 43, background: "white", boxShadow: "0 10px 24px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 54, color: RED }}>?</div>
        </Pop>
      </div>
      <div style={{ position: "absolute", left: 680, top: 560, opacity: once * (1 - q * 0.7), transform: `scale(${0.8 + 0.2 * once})` }}>
        <Glass style={{ padding: "14px 22px", borderRadius: 28, background: "rgba(255,255,255,0.96)", display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
          <Txt size={30}>নিজের ওয়েবসাইট</Txt>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Check size={30} color="#16A34A" strokeWidth={3} />
            <Txt size={28} color="#16A34A">
              একবারেই শেষ?
            </Txt>
          </div>
        </Glass>
      </div>
      <div style={{ position: "absolute", left: 740, top: 800 }}>
        <TalkingHead who="apu" size={190} />
        <Coffee size={56} color="#9D174D" style={{ position: "absolute", left: -40, top: 130 }} />
      </div>
      {seed > 0 ? (
        <div style={{ position: "absolute", left: 470, top: 900, transform: `scale(${seed})`, transformOrigin: "50% 100%" }}>
          <svg width={140} height={120} viewBox="0 0 70 60">
            <path d="M35 40 Q35 22 35 14" stroke="#4D9B3A" strokeWidth="4" strokeLinecap="round" />
            <path d="M35 22 Q22 10 14 16 Q24 28 35 22 Z" fill="#7FBF63" />
            <path d="M35 18 Q48 6 56 12 Q46 24 35 18 Z" fill="#7FBF63" />
            <ellipse cx="35" cy="50" rx="28" ry="9" fill="#A0703F" />
          </svg>
        </div>
      ) : null}
      {q > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 690, display: "flex", justifyContent: "center", opacity: q, transform: `translateY(${(1 - q) * 30}px)` }}>
          <Glass active={1} style={{ padding: "22px 36px", borderRadius: 36, background: "rgba(255,255,255,0.97)", maxWidth: 900 }}>
            <Say from={29} to={33} size={58} />
          </Glass>
        </div>
      ) : null}
    </>
  );
};

// 2. The seed "নিজের ওয়েবসাইট" is watered with taka notes and grows a tree of cost fruits.
const Fruits: React.FC = () => {
  const { frame, f } = useTime();
  const grow = interpolate(frame, [f(t(37)), f(t(42)) - 6], [0.02, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const seedOut = useProgress(t(37), t(38));
  const rain = frame >= f(t(35)) - 10 && frame < f(t(38)) + 10;
  return (
    <>
      <Tree grow={grow} />
      {/* seed with its label */}
      <div style={{ position: "absolute", left: 540 - 150, top: 1000, width: 300, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - seedOut }}>
        <Appear at={t(34)}>
          <div style={{ padding: "10px 22px", borderRadius: 999, background: "white", boxShadow: "0 10px 24px rgba(0,0,0,0.1)", fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: INK, whiteSpace: "nowrap" }}>নিজের ওয়েবসাইট</div>
        </Appear>
      </div>
      <svg width={80} height={60} viewBox="0 0 40 30" style={{ position: "absolute", left: 500, top: 1060, opacity: 1 - seedOut }}>
        <ellipse cx="20" cy="16" rx="14" ry="10" fill="#8B5A2B" />
        <path d="M14 12 Q20 6 26 12" stroke="#B07A45" strokeWidth="2" fill="none" />
      </svg>
      {rain
        ? Array.from({ length: 8 }).map((_, i) => {
            const g = frame - f(t(35)) + 10 - i * 5;
            if (g < 0) return null;
            const y = 520 + ((g * 14) % 560);
            return (
              <div key={i} style={{ position: "absolute", left: 420 + (i % 4) * 60, top: y, width: 70, height: 36, borderRadius: 6, background: "linear-gradient(160deg, #BBF7D0, #4ADE80)", border: "2px solid #16A34A", transform: `rotate(${(i % 2 ? 1 : -1) * 18 + g * 3}deg)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 22, color: "#14532D" }}>
                ৳
              </div>
            );
          })
        : null}
      {FRUITS.map(([w, name, cost, m], i) => (
        <FruitHi key={w} at={t(w)} x={TIPS[i][0]} y={TIPS[i][1]} name={name} cost={cost} from={t(m)} to={i < 4 ? t(FRUITS[i + 1][3]) : t(72) + 0.6} />
      ))}
      <Phase from={t(42) - 0.2}>
        <Estimate />
      </Phase>
    </>
  );
};
const FruitHi: React.FC<{ at: number; x: number; y: number; name: string; cost: string; from: number; to: number }> = ({ from, to, ...rest }) => {
  const hi = useHi(from, to);
  return <Fruit {...rest} hi={hi} />;
};

// 3. Thorns grow: each trouble is a card read by the narrator; then the headline.
const THORNS: [number, number, LucideIcon][] = [
  [73, 80, AlarmClock],
  [81, 83, ShieldAlert],
  [84, 90, Wallet],
  [91, 99, UserX],
];
const Thorns: React.FC = () => {
  const thorns = useProgress(t(73) - 0.4, t(74));
  const head = useProgress(t(100) - 0.3, t(100) + 0.3);
  return (
    <>
      <div style={{ opacity: 1 - head * 0.6 }}>
        <Tree grow={1} thorns={thorns} />
        {FRUITS.map(([w, name, cost], i) => (
          <Fruit key={w} at={0} x={TIPS[i][0]} y={TIPS[i][1]} name={name} cost={cost} dim={1} />
        ))}
      </div>
      <Phase from={t(73) - 0.2} to={t(100)}>
        <div style={{ position: "absolute", left: 60, top: 440, width: 880, display: "flex", flexDirection: "column", gap: 18 }}>
          {THORNS.map(([a, b, Icon]) => (
            <Appear key={a} at={t(a)}>
              <Glass style={{ padding: "16px 24px 16px 16px", borderRadius: 30, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,0.97)", border: "2px solid rgba(220,38,38,0.25)" }}>
                <IconTile icon={Icon} tint={ROSE} size={66} />
                <div style={{ flex: 1 }}>
                  <Say from={a} to={b} size={36} align="left" />
                </div>
              </Glass>
            </Appear>
          ))}
        </div>
      </Phase>
      <div style={{ position: "absolute", left: 60, top: 1150, display: "flex", alignItems: "flex-end", gap: 24 }}>
        <Avatar who="tania" size={190} mood="worried" />
        <Bill />
      </div>
      {head > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 620, display: "flex", justifyContent: "center", opacity: head, transform: `scale(${0.92 + 0.08 * head})` }}>
          <Glass active={1} style={{ padding: "26px 40px", borderRadius: 40, background: "rgba(255,255,255,0.97)", textAlign: "center" }}>
            <Say from={100} to={104} size={66} />
          </Glass>
        </div>
      ) : null}
    </>
  );
};
const Bill: React.FC = () => {
  const { frame, f } = useTime();
  const h = interpolate(frame, [f(t(73)), f(t(104))], [70, 230], clamp);
  return (
    <div style={{ width: 200, height: h, borderRadius: "10px 10px 4px 4px", background: "white", boxShadow: "0 10px 24px rgba(0,0,0,0.1)", padding: 16, display: "flex", flexDirection: "column", gap: 10, overflow: "hidden", marginBottom: 6 }}>
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
          <div style={{ width: 90, height: 10, borderRadius: 5, background: "#EADCE3" }} />
          <div style={{ width: 40, height: 10, borderRadius: 5, background: "#FCA5A5" }} />
        </div>
      ))}
    </div>
  );
};

// 4. First-year bill (script's example numbers) vs Mishtio ৳299 × 12.
const ROWS: [string, string][] = [
  ["ডোমেইন", "১,৫০০"],
  ["সার্ভার (১,৫০০ × ১২)", "১৮,০০০"],
  ["ডেভেলপার", "২৫,০০০"],
  ["মেইনটেন্যান্স (১,৫০০ × ১২)", "১৮,০০০"],
  ["২টা নতুন ফিচার", "১০,০০০"],
];
const Ledger: React.FC = () => {
  const { frame, f } = useTime();
  const flip = useProgress(t(107) - 0.3, t(107) + 0.4);
  const big = useProgress(t(105) - 0.2, t(105) + 0.3);
  const worry = useProgress(t(117), t(117) + 0.5);
  return (
    <>
      <Estimate />
      <Glass style={{ position: "absolute", left: 50, top: 450, width: 600, padding: "24px 28px", borderRadius: 34, background: "rgba(255,255,255,0.97)" }}>
        <Txt size={34}>প্রথম বছরের খরচ</Txt>
        <div style={{ height: 14 }} />
        {ROWS.map(([k, v], i) => (
          <Appear key={k} at={t(104) - 0.2 + i * 0.12} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px dashed #EADCE3" }}>
            <Txt size={26} weight={600} color={MUTED}>
              {k}
            </Txt>
            <Txt size={27}>৳{v}</Txt>
          </Appear>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, transform: `scale(${1 + Math.sin(big * Math.PI) * 0.06})` }}>
          <Txt size={32}>মোট</Txt>
          <Txt size={46} color={RED} weight={800}>
            ≈ ৳৭২,৫০০
          </Txt>
        </div>
      </Glass>
      <div style={{ position: "absolute", left: 680, top: 560, width: 300, perspective: 1200 }}>
        <div style={{ transform: `rotateY(${(1 - flip) * 90}deg)`, opacity: flip > 0.02 ? 1 : 0 }}>
          <Glass active={1} style={{ padding: 24, borderRadius: 32, background: "rgba(255,255,255,0.98)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <img src={LOGO} style={{ width: 80, height: 76, mixBlendMode: "multiply" }} />
            <Txt size={28} color={MUTED} weight={600}>
              প্রথম বছর
            </Txt>
            <Txt size={26} color={MUTED} weight={600}>
              ৳২৯৯ × ১২
            </Txt>
            <Grad size={52} green>
              ৳৩,৫৮৮
            </Grad>
          </Glass>
        </div>
      </div>
      <div style={{ position: "absolute", left: 120, top: 920, display: "flex", gap: 40, alignItems: "center", opacity: worry }}>
        {[AlarmClock, Frown].map((I, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <IconTile icon={I} tint={AMBER} size={70} />
            <Txt size={32}>{i ? "মাথাব্যথা" : "সময়"}</Txt>
          </div>
        ))}
      </div>
    </>
  );
};

// 5. The trouble tree gives way to Mishtio's pink garden; then the narrator's flowers.
const CARE: [number, string, LucideIcon][] = [
  [125, "সার্ভার", Server],
  [126, "নিরাপত্তা", ShieldCheck],
  [127, "আপডেট", RefreshCw],
  [128, "ব্যাকআপ", DatabaseBackup],
];
const Garden: React.FC = () => {
  const { frame, f } = useTime();
  const grow = interpolate(frame, [f(t(124)) - 20, f(t(124)) + 30], [0.1, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const old = interpolate(frame, [f(t(124)) - 24, f(t(124)) + 4], [1, 0], clamp);
  const calm = useProgress(t(132) - 0.2, t(132) + 0.4);
  const head = useProgress(t(164) - 0.3, t(164) + 0.3);
  return (
    <>
      {old > 0 ? <Tree grow={1} thorns={1} style={{ opacity: old, filter: `blur(${(1 - old) * 8}px)` }} /> : null}
      <Tree grow={grow} bloom scale={0.92} />
      <div style={{ position: "absolute", left: 80, top: 960, width: 900, display: "flex", justifyContent: "space-between", opacity: 1 - head }}>
        {CARE.map(([w, label, Icon]) => (
          <Pop key={w} at={t(w)}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px 10px 10px", borderRadius: 999, background: "rgba(255,255,255,0.96)", boxShadow: "0 8px 20px rgba(131,24,67,0.12)" }}>
              <IconTile icon={Icon} tint={GREEN} size={44} />
              <Txt size={24}>{label}</Txt>
            </div>
          </Pop>
        ))}
      </div>
      <div style={{ position: "absolute", left: 120, top: 790, opacity: calm * (1 - head), transform: `translateY(${(1 - calm) * 20}px)` }}>
        <Avatar who="tania" size={150} mood="happy" />
      </div>
      {[139, 143, 149, 155, 159].map((w, i) => (
        <Bloom key={w} at={t(w)} x={[300, 780, 215, 865, 540][i]} y={[600, 600, 810, 810, 490][i]} />
      ))}
      {head > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 960, display: "flex", justifyContent: "center", opacity: head }}>
          <Glass active={1} style={{ padding: "22px 40px", borderRadius: 40, background: "rgba(255,255,255,0.97)" }}>
            <Say from={164} to={168} size={56} />
          </Glass>
        </div>
      ) : null}
    </>
  );
};
const Bloom: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const { frame, f } = useTime();
  const p = interpolate(frame, [f(at) - 6, f(at) + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x - 50, top: y - 50, width: 100, height: 100, transform: `scale(${p}) rotate(${frame * 0.6}deg)` }}>
      <svg width={100} height={100} viewBox="-50 -50 100 100">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="0" cy="-24" rx="15" ry="24" fill="#EC4899" opacity="0.9" transform={`rotate(${a})`} />
        ))}
        <circle r="15" fill="#FDE68A" />
      </svg>
    </div>
  );
};

// 6. A professional shop raises the brand: crown, respectful customers, a fair price.
const Brand: React.FC = () => {
  const crown = useProgress(t(181) - 0.2, t(184));
  const fair = useProgress(t(196) - 0.2, t(197) + 0.2);
  return (
    <>
      <div style={{ position: "absolute", left: 210, top: 470, width: 660 }}>
        <div style={{ position: "absolute", left: 270, top: -60 - crown * 10, opacity: crown, transform: `scale(${0.6 + 0.4 * crown})` }}>
          <Crown size={120} color="#D97706" fill="#FDE68A" strokeWidth={1.8} />
        </div>
        <Glass active={crown} style={{ padding: 0, borderRadius: 36, overflow: "hidden", background: "rgba(255,255,255,0.98)" }}>
          <div style={{ height: 70, background: "repeating-linear-gradient(90deg, #F472B6 0 60px, #FFF1F5 60px 120px)" }} />
          <div style={{ padding: "22px 30px", display: "flex", alignItems: "center", gap: 24 }}>
            <Avatar who="tania" size={150} mood="happy" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Grad size={44}>প্রফেশনাল শপ</Grad>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <BadgeCheck size={34} color="#16A34A" />
                <Txt size={28} color={MUTED} weight={600}>
                  নিজের নামে, গোছানো বেকারি
                </Txt>
              </div>
            </div>
          </div>
        </Glass>
      </div>
      <Appear at={t(185)} style={{ position: "absolute", left: 120, top: 860, display: "flex", gap: 30, alignItems: "center" }}>
        <Avatar who="sumaiya" size={130} mood="happy" />
        <Avatar who="rumana" size={130} mood="happy" />
        <Heart size={56} color="#E11D74" fill="#F472B6" />
      </Appear>
      <div style={{ position: "absolute", left: 600, top: 880, opacity: fair, transform: `rotate(${-6 + fair * 6}deg) scale(${0.8 + 0.2 * fair})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 26px", borderRadius: 24, background: "linear-gradient(90deg, #22C55E, #16A34A)", boxShadow: "0 14px 30px rgba(22,163,74,0.3)" }}>
          <Check size={38} color="white" strokeWidth={3} />
          <Txt size={36} color="white">
            ন্যায্য দাম
          </Txt>
        </div>
      </div>
    </>
  );
};

// 7. "খরচ না… বিনিয়োগ!" — ৳10 a day, a cup of tea = a whole digital bakery.
const Invest: React.FC = () => {
  const strike = useProgress(t(206), t(207));
  const stamp = useProgress(t(208) - 0.1, t(208) + 0.3, Easing.out(Easing.back(1.6)));
  const day = useProgress(t(209) - 0.2, t(210) + 0.2);
  return (
    <>
      <div style={{ position: "absolute", left: 60, width: 960, top: 450, display: "flex", justifyContent: "center", gap: 40, alignItems: "center" }}>
        <Glass style={{ padding: "22px 34px", borderRadius: 32, background: "rgba(255,255,255,0.97)", display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Grad size={70}>৳২৯৯</Grad>
          <div style={{ position: "relative" }}>
            <Txt size={38} color={MUTED}>
              খরচ
            </Txt>
            <div style={{ position: "absolute", left: -6, top: 26, height: 5, width: `${strike * 112}%`, background: RED, borderRadius: 3 }} />
          </div>
        </Glass>
        <div style={{ opacity: stamp, transform: `scale(${stamp}) rotate(-6deg)`, display: "flex", alignItems: "center", gap: 14, padding: "18px 30px", borderRadius: 26, border: "6px solid #16A34A", background: "rgba(255,255,255,0.96)" }}>
          <TrendingUp size={52} color="#16A34A" strokeWidth={2.6} />
          <Txt size={56} color="#16A34A" weight={800}>
            বিনিয়োগ
          </Txt>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: 740, display: "flex", justifyContent: "center", opacity: day, transform: `translateY(${(1 - day) * 20}px)` }}>
        <div style={{ padding: "14px 30px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 14px 30px rgba(225,29,116,0.3)" }}>
          <Txt size={42} color="white">
            দিনে ~৳১০
          </Txt>
        </div>
      </div>
      <Appear at={t(213)} style={{ position: "absolute", left: 60, width: 960, top: 880, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
        <IconTile icon={Coffee} tint={AMBER} size={100} />
        <Txt size={70} color={MUTED}>
          =
        </Txt>
        <Appear at={t(217)}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 24px 14px 14px", borderRadius: 30, background: "rgba(255,255,255,0.97)", boxShadow: "0 14px 30px rgba(131,24,67,0.14)" }}>
            <IconTile icon={Smartphone} tint={PINK} size={90} />
            <Txt size={36}>পুরো ডিজিটাল বেকারি</Txt>
          </div>
        </Appear>
      </Appear>
    </>
  );
};

// 8. Both trees one last time; the trouble tree fades; the two closing lines; end card.
const Finale: React.FC = () => {
  const fade = useProgress(t(224), t(226));
  const card = useProgress(END_AT, END_AT + 0.6);
  return (
    <>
      <div style={{ position: "absolute", left: -250, top: -280, width: VW, height: VH, transform: "scale(0.55)", transformOrigin: "540px 1090px", opacity: (1 - fade * 0.85) * (1 - card), filter: `blur(${fade * 5}px)` }}>
        <Tree grow={1} thorns={1} />
      </div>
      <div style={{ position: "absolute", left: 250, top: -280, width: VW, height: VH, transform: `scale(${0.55 + fade * 0.05})`, transformOrigin: "540px 1090px", opacity: 1 - card * 0.7 }}>
        <Tree grow={1} bloom />
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: 790, display: "flex", justifyContent: "space-around", opacity: 1 - card }}>
        <Txt size={30} color={MUTED} style={{ opacity: 1 - fade * 0.7, textDecoration: fade > 0.5 ? "line-through" : undefined }}>
          ঝামেলার গাছ
        </Txt>
        <Grad size={32}>মিষ্টিওর বাগান</Grad>
      </div>
      <div style={{ position: "absolute", left: 60, width: 960, top: 880, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: 1 - card }}>
        <Say from={221} to={226} size={48} />
        <Say from={227} to={230} size={54} hi={[228, 229]} />
      </div>
      {card > 0 ? (
        <div style={{ position: "absolute", left: 60, width: 960, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: card, transform: `translateY(${(1 - card) * 30}px)` }}>
          <Glass style={{ padding: 14, borderRadius: 32, background: "rgba(255,255,255,0.98)" }}>
            <img src={LOGO} style={{ width: 150, height: 142, display: "block", mixBlendMode: "multiply" }} />
          </Glass>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <Txt size={36} color={MUTED} weight={600}>
              মাসিক
            </Txt>
            <Grad size={72}>৳২৯৯</Grad>
          </div>
          <div style={{ padding: "10px 24px", borderRadius: 999, background: "#DCFCE7", border: "2px solid #22C55E" }}>
            <Txt size={32} color="#15803D">
              বাৎসরিক প্ল্যানে আরও সাশ্রয়
            </Txt>
          </div>
          <div style={{ position: "relative", padding: "18px 44px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 18px 40px rgba(225,29,116,0.32)", overflow: "hidden", fontFamily: fonts.ui, fontWeight: 600, fontSize: 44, color: "white" }}>
            www.mishtio.com
            <Sweep from={END_AT + 0.8} to={END_AT + 2} />
          </div>
        </div>
      ) : null}
      <Confetti at={t(229)} x={790} y={560} />
    </>
  );
};

// ---------- assembly ----------

const SCENES: [start: number, comp: React.FC][] = [
  [0, Hook],
  [t(34), Fruits],
  [t(73), Thorns],
  [t(105), Ledger],
  [t(124), Garden],
  [t(169), Brand],
  [t(201), Invest],
  [t(221), Finale],
];
const PRE = 0.45;

const cues: Cue[] = [
  ...SCENES.slice(1).map(([s]): Cue => [s - 0.5, "whoosh"]),
  [W[3], "pop"],
  [W[27], "pop"],
  [W[35], "tick"],
  ...[42, 43, 46, 47, 48].map((i): Cue => [W[i], "ding"]),
  [W[70], "pop"],
  ...[73, 81, 84, 91].map((i): Cue => [W[i], "stamp"]),
  [W[100], "ding"],
  [W[105], "stamp"],
  [W[107], "ding"],
  ...[125, 126, 127, 128].map((i): Cue => [W[i], "pop"]),
  ...[139, 143, 149, 155, 159].map((i): Cue => [W[i], "ding"]),
  [W[181], "ding"],
  [W[196], "pop"],
  [W[208], "stamp"],
  [W[213], "pop"],
  [W[229], "ding"],
  [END_AT + 0.1, "whoosh"],
];

export const Video31: React.FC = () => {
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
            const to = last ? TOTAL_SECONDS_31 + 1 : SCENES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last}>
                <Comp />
              </SlideScene>
            );
          })}
          <Talk />
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-tree.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};

