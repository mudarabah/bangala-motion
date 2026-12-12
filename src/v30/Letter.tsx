// "প্রিয় হোম বেকার, একটা চিঠি" — Mishtio open letter as a 9:16 reel (one voice reads it).
// Laid out in 1080x1920 design units, zoomed 2x (2160x3840 composition, rendered at scale 0.5).
// The letter on the paper is the spoken text, word by word, from src/v30/timeline.ts, in the
// script's spelling. The envelope line and the sign-off are the script's own on-screen text.
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
import React from "react";
import { Audio } from "@remotion/media";
import { Heart } from "lucide-react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { PaletteProvider, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { LOGO } from "../mishtio/kit";
import { SlideScene, T_OUT } from "../v24/transition";
import { audioDuration, DISPLAY, tail, W, WORDS } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_30 = audioDuration + tail;
const VW = 1080;
const VH = 1920;
const INK = "#3E2A24";
const PINK = "#E86A9A";
const PAPER = "#FFF8F0";
const t = (i: number) => W[i];

// ---------- letter text ----------

// Words a..b as one line of the letter: the line shows just before it is read, each word
// firms up from faint to full ink as it is spoken.
const Line: React.FC<{ a: number; b: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties }> = ({
  a,
  b,
  size = 52,
  color = INK,
  weight = 500,
  center,
  style,
}) => {
  const { frame, f } = useTime();
  const show = interpolate(frame, [f(t(a)) - 16, f(t(a)) - 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const words: React.ReactNode[] = [];
  for (let i = a; i <= b; i++) {
    const text = DISPLAY[i] ?? WORDS[i];
    if (text === "") continue;
    const o = interpolate(frame, [f(t(i)) - 5, f(t(i)) + 4], [0.22, 1], clamp);
    words.push(
      <span key={i} style={{ opacity: o }}>
        {text}{" "}
      </span>,
    );
  }
  return (
    <div
      style={{
        fontFamily: fonts.body,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.6,
        color,
        textAlign: center ? "center" : "left",
        opacity: show,
        transform: `translateY(${(1 - show) * 14}px)`,
        ...style,
      }}
    >
      {words}
    </div>
  );
};

// ---------- paper, background, decorations ----------

const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / 30;
  // heavier while "আমরা জানি…" is read, warm light from "কিন্তু আমরা এটাও জানি…"
  const heavy = interpolate(s, [t(22) - 0.6, t(22) + 0.6, t(61) - 0.4, t(61) + 0.6], [0, 1, 1, 0], clamp);
  const warm = interpolate(s, [t(61) - 0.2, t(61) + 1.2], [0, 1], clamp);
  const d = (p: number, a: number, ph = 0) => Math.sin(frame / p + ph) * a;
  return (
    <AbsoluteFill style={{ background: "#F7EADF", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1000, height: 1000, left: -420 + d(140, 40), top: -200, background: "radial-gradient(closest-side, rgba(248,187,208,0.55), rgba(248,187,208,0))" }} />
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -460 + d(150, 40, 2), bottom: -260, background: "radial-gradient(closest-side, rgba(255,214,170,0.55), rgba(255,214,170,0))" }} />
      <div style={{ position: "absolute", width: 1300, height: 1300, left: -110, top: 300, opacity: warm, background: "radial-gradient(closest-side, rgba(255,214,140,0.55), rgba(255,214,140,0))" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(62,42,36,0) 40%, rgba(62,42,36,0.22) 100%)", opacity: heavy }} />
    </AbsoluteFill>
  );
};

// Soft watercolour dab.
const Wash: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "48% 52% 44% 56%", background: `radial-gradient(closest-side, ${color}, rgba(255,255,255,0))`, filter: "blur(2px)" }} />
);

const Cherry: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path d="M30 8 Q34 24 22 40 M30 8 Q32 26 40 42" stroke="#6B8E4E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <path d="M30 8 Q40 4 46 10 Q38 14 30 8 Z" fill="#8DB36B" />
    <circle cx="21" cy="44" r="10" fill="#D9466F" />
    <circle cx="41" cy="46" r="10" fill="#E2557D" />
    <circle cx="18" cy="40" r="3" fill="rgba(255,255,255,0.6)" />
    <circle cx="38" cy="42" r="3" fill="rgba(255,255,255,0.6)" />
  </svg>
);

const Swirl: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60">
    <path d="M10 48 Q30 58 50 48 Q48 38 30 40 Q14 40 16 32 Q30 22 44 30 Q42 20 30 18 Q20 18 24 10 Q30 4 34 8" stroke="#F3B6C8" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Flour: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    {[
      [0, 0, 5], [18, 8, 3], [30, -6, 4], [8, 20, 2.5], [44, 14, 3], [26, 26, 2], [-12, 14, 3.5],
    ].map(([dx, dy, r], i) => (
      <div key={i} style={{ position: "absolute", left: x + dx, top: y + dy, width: r * 2, height: r * 2, borderRadius: 99, background: "rgba(231,214,196,0.9)" }} />
    ))}
  </>
);

const Flame: React.FC<{ size: number }> = ({ size }) => {
  const frame = useCurrentFrame();
  const fl = 1 + Math.sin(frame * 0.5) * 0.05 + Math.sin(frame * 1.3) * 0.03;
  return (
    <svg width={size} height={size * 1.5} viewBox="0 0 20 30" style={{ display: "block", transform: `scaleY(${fl}) rotate(${Math.sin(frame * 0.3) * 3}deg)`, transformOrigin: "50% 100%" }}>
      <path d="M10 1 Q19 14 15 23 Q12 29 10 29 Q8 29 5 23 Q1 14 10 1 Z" fill="#F59E0B" />
      <path d="M10 10 Q15 18 13 24 Q11 28 10 28 Q9 28 7 24 Q5 18 10 10 Z" fill="#FDE68A" />
    </svg>
  );
};

const Candle: React.FC<{ h?: number; glow?: number }> = ({ h = 110, glow = 1 }) => (
  <div style={{ position: "relative", width: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ position: "absolute", top: -50, width: 160, height: 160, borderRadius: 99, background: `radial-gradient(closest-side, rgba(253,186,116,${0.5 * glow}), rgba(253,186,116,0))` }} />
    <Flame size={26} />
    <div style={{ width: 3, height: 8, background: "#3E2A24" }} />
    <div style={{ width: 30, height: h, borderRadius: 6, background: "repeating-linear-gradient(135deg, #FBCFE8 0 10px, #FFF1F5 10px 20px)", boxShadow: "inset -4px 0 0 rgba(0,0,0,0.05)" }} />
  </div>
);

const Twinkles: React.FC<{ on: number }> = ({ on }) => {
  const frame = useCurrentFrame();
  const P: [number, number][] = [[90, 380], [960, 450], [140, 880], [930, 820], [70, 1260], [960, 1300], [520, 340], [300, 1380]];
  return (
    <>
      {P.map(([x, y], i) => {
        const tw = Math.max(0, Math.sin(frame / 18 + i * 1.7));
        return (
          <svg key={i} width={30} height={30} viewBox="-10 -10 20 20" style={{ position: "absolute", left: x, top: y, opacity: on * tw * 0.85, transform: `scale(${0.5 + tw * 0.6})` }}>
            <path d="M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10 Z" fill="#E8B84A" />
          </svg>
        );
      })}
    </>
  );
};

// The letter sheet every page is written on.
const Sheet: React.FC<{ children: React.ReactNode; deco?: React.ReactNode }> = ({ children, deco }) => (
  <div
    style={{
      position: "absolute",
      left: 60,
      top: 330,
      width: 960,
      height: 1080,
      borderRadius: 18,
      background: PAPER,
      boxShadow: "0 30px 70px rgba(62,42,36,0.16), 0 3px 10px rgba(62,42,36,0.06)",
      overflow: "hidden",
    }}
  >
    {/* faint paper grain and ruled lines */}
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(180deg, rgba(62,42,36,0) 0 72px, rgba(232,106,154,0.07) 72px 74px)", backgroundPosition: "0 40px" }} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.6), rgba(255,255,255,0) 60%)" }} />
    {deco}
    <div style={{ position: "absolute", left: 70, right: 70, top: 70, bottom: 120 }}>{children}</div>
    <div style={{ position: "absolute", left: 70, bottom: 34, display: "flex", alignItems: "center", gap: 10, opacity: 0.85 }}>
      <img src={LOGO} style={{ width: 46, height: 43, mixBlendMode: "multiply" }} />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: "#9A7B70" }}>মিষ্টিও</span>
    </div>
  </div>
);

// ---------- pages ----------

// 0. The envelope: "আপনার জন্য একটা চিঠি আছে।", the wax seal breaks, the flap opens.
const Envelope: React.FC = () => {
  const { frame } = useTime();
  const crack = useProgress(t(4) - 0.1, t(4) + 0.25);
  const flap = useProgress(t(4) + 0.2, t(5) - 0.3, Easing.inOut(Easing.cubic));
  const rise = useProgress(t(5) - 0.6, t(5) - 0.1, Easing.out(Easing.cubic));
  const bob = Math.sin(frame / 22) * 6;
  return (
    <>
      <div style={{ position: "absolute", left: 80, width: 920, top: 400, textAlign: "center" }}>
        <Line a={0} b={4} size={60} weight={600} center />
      </div>
      <div style={{ position: "absolute", left: 190, top: 680 + bob, width: 700, height: 460, perspective: 1600 }}>
        {/* letter peeking out */}
        <div style={{ position: "absolute", left: 50, right: 50, top: 30 - rise * 220, height: 360, borderRadius: 12, background: PAPER, boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}>
          <div style={{ margin: "40px 40px 0", height: 10, borderRadius: 5, background: "rgba(62,42,36,0.12)", width: "60%" }} />
          <div style={{ margin: "22px 40px 0", height: 10, borderRadius: 5, background: "rgba(62,42,36,0.1)", width: "80%" }} />
        </div>
        {/* body */}
        <div style={{ position: "absolute", inset: 0, top: 60, borderRadius: 22, background: "linear-gradient(160deg, #F9C9DA, #F2A7C1)", boxShadow: "0 30px 60px rgba(196,80,120,0.25)", overflow: "hidden" }}>
          <svg width={700} height={400} viewBox="0 0 700 400" style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M0 400 L350 190 L700 400 Z" fill="rgba(255,255,255,0.18)" />
            <path d="M0 0 L300 220 M700 0 L400 220" stroke="rgba(255,255,255,0.25)" strokeWidth="3" />
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: fonts.display, fontWeight: 600, fontSize: 58, color: "#7A2846", transform: "rotate(-3deg)" }}>
            প্রিয় হোম বেকার
          </div>
        </div>
        {/* flap */}
        <div style={{ position: "absolute", left: 0, top: 60, width: 700, height: 240, transformOrigin: "50% 0%", transform: `rotateX(${flap * 178}deg)`, zIndex: flap > 0.5 ? 0 : 2 }}>
          <svg width={700} height={240} viewBox="0 0 700 240">
            <path d="M0 0 L700 0 L350 230 Z" fill={flap > 0.5 ? "#E995B3" : "#F5B5CB"} />
          </svg>
        </div>
        {/* wax seal */}
        <div style={{ position: "absolute", left: 350 - 52, top: 60 + 180, width: 104, height: 104, zIndex: 3, opacity: 1 - flap }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "radial-gradient(circle at 35% 30%, #F06F98, #B8325F)", boxShadow: "0 6px 14px rgba(120,20,60,0.35)", transform: `translateX(${-crack * 8}px) rotate(${-crack * 10}deg)`, clipPath: "polygon(0 0, 52% 0, 46% 100%, 0 100%)" }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: "radial-gradient(circle at 35% 30%, #F06F98, #B8325F)", transform: `translateX(${crack * 8}px) rotate(${crack * 10}deg)`, clipPath: "polygon(52% 0, 100% 0, 100% 100%, 46% 100%)" }} />
          <Heart size={46} color="#FDE2EA" fill="#FDE2EA" style={{ position: "absolute", left: 29, top: 30, opacity: 1 - crack * 0.6 }} />
        </div>
      </div>
    </>
  );
};

// 1. "আপনি হয়তো এখন রান্নাঘরে…" with a piping bag, flour and a phone with 17 unread.
const PipingBag: React.FC = () => (
  <svg width={190} height={240} viewBox="0 0 100 130">
    <path d="M20 10 Q50 0 80 10 L56 104 L44 104 Z" fill="#FBE3EC" stroke="#E9A9BF" strokeWidth="2.5" />
    <path d="M24 14 Q50 6 76 14" stroke="#F3B6C8" strokeWidth="8" fill="none" strokeLinecap="round" />
    <path d="M44 104 L56 104 L53 118 L47 118 Z" fill="#C9CED6" />
    <path d="M47 118 Q50 126 53 118" fill="#F3B6C8" />
  </svg>
);
const Kitchen: React.FC = () => {
  const { frame, f } = useTime();
  const badge = interpolate(frame, [f(t(18)) - 6, f(t(18)) + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const buzz = frame > f(t(18)) && frame < f(t(18)) + 16 ? Math.sin(frame * 2.5) * 4 : 0;
  return (
    <Sheet
      deco={
        <>
          <Wash x={900} y={60} r={120} color="rgba(248,187,208,0.7)" />
          <Wash x={60} y={1000} r={140} color="rgba(255,214,170,0.7)" />
          <div style={{ position: "absolute", right: 40, top: 26 }}>
            <Swirl size={90} />
          </div>
        </>
      }
    >
      <Line a={5} b={7} size={52} weight={700} color={PINK} />
      <div style={{ height: 24 }} />
      <Line a={8} b={11} />
      <Line a={12} b={16} />
      <Line a={17} b={21} />
      <div style={{ position: "absolute", left: 60, top: 600, transform: "rotate(-18deg)" }}>
        <PipingBag />
      </div>
      <Flour x={300} y={780} />
      <Flour x={360} y={700} />
      <div style={{ position: "absolute", left: 470, top: 520, transform: `rotate(6deg) translateX(${buzz}px)` }}>
        <div style={{ width: 230, height: 380, borderRadius: 36, padding: 10, background: "#3E2A24", boxShadow: "0 20px 40px rgba(62,42,36,0.25)" }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 28, background: "linear-gradient(180deg, #FFF1F5, #FCE7F3)", display: "flex", flexDirection: "column", gap: 12, padding: 18 }}>
            {[0.8, 0.6, 0.75, 0.5].map((w, i) => (
              <div key={i} style={{ height: 30, width: `${w * 100}%`, borderRadius: 15, background: "white", alignSelf: i % 2 ? "flex-end" : "flex-start" }} />
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", right: -26, top: -26, minWidth: 74, height: 74, borderRadius: 37, background: "#E11D48", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(225,29,72,0.4)", transform: `scale(${badge})`, fontFamily: fonts.body, fontWeight: 700, fontSize: 36, color: "white" }}>
          ১৭
        </div>
      </div>
    </Sheet>
  );
};

// 2. "আমরা জানি…": quiet, heavier; only a candle in the corner.
const WeKnow: React.FC = () => (
  <Sheet
    deco={
      <>
        <Wash x={880} y={1000} r={160} color="rgba(253,186,116,0.35)" />
        <div style={{ position: "absolute", right: 90, bottom: 120 }}>
          <Candle h={120} />
        </div>
      </>
    }
  >
    <Line a={22} b={26} />
    <Line a={27} b={29} />
    <div style={{ height: 22 }} />
    <Line a={30} b={35} />
    <div style={{ height: 22 }} />
    <Line a={36} b={43} />
    <Line a={44} b={48} />
    <div style={{ height: 22 }} />
    <Line a={49} b={54} />
    <Line a={55} b={60} />
  </Sheet>
);

// 3. "কিন্তু আমরা এটাও জানি…": three small drawn moments light up as each is read.
const NameCake: React.FC = () => (
  <svg width={150} height={130} viewBox="0 0 120 104">
    <ellipse cx="60" cy="94" rx="52" ry="8" fill="rgba(62,42,36,0.08)" />
    <rect x="16" y="46" width="88" height="46" rx="10" fill="#FBCFE8" />
    <path d="M16 56 Q27 66 38 56 Q49 66 60 56 Q71 66 82 56 Q93 66 104 56 L104 50 Q104 46 100 46 L20 46 Q16 46 16 50 Z" fill="white" />
    <rect x="34" y="66" width="52" height="14" rx="7" fill="#E86A9A" />
    <circle cx="40" cy="38" r="6" fill="#D9466F" />
    <circle cx="80" cy="38" r="6" fill="#D9466F" />
  </svg>
);
const BirthdayCake: React.FC = () => (
  <svg width={150} height={130} viewBox="0 0 120 104">
    <ellipse cx="60" cy="94" rx="52" ry="8" fill="rgba(62,42,36,0.08)" />
    <rect x="22" y="50" width="76" height="42" rx="10" fill="#C08457" />
    <path d="M22 58 Q32 68 41 58 Q51 68 60 58 Q70 68 79 58 Q89 68 98 58 L98 54 Q98 50 94 50 L26 50 Q22 50 22 54 Z" fill="#7C4A2D" />
    <rect x="57" y="26" width="6" height="24" rx="2" fill="#93C5FD" />
    <path d="M60 10 Q67 20 60 26 Q53 20 60 10 Z" fill="#F59E0B" />
  </svg>
);
const WeddingCake: React.FC = () => (
  <svg width={150} height={130} viewBox="0 0 120 104">
    <ellipse cx="60" cy="96" rx="52" ry="7" fill="rgba(62,42,36,0.08)" />
    <rect x="18" y="68" width="84" height="26" rx="6" fill="white" stroke="#F3D3DF" strokeWidth="2" />
    <rect x="30" y="44" width="60" height="24" rx="6" fill="white" stroke="#F3D3DF" strokeWidth="2" />
    <rect x="42" y="22" width="36" height="22" rx="6" fill="white" stroke="#F3D3DF" strokeWidth="2" />
    {[30, 48, 66, 84].map((x) => (
      <circle key={x} cx={x} cy="80" r="3.4" fill="#E8B84A" />
    ))}
    <path d="M60 6 Q66 0 70 6 Q66 14 60 18 Q54 14 50 6 Q54 0 60 6 Z" fill="#E86A9A" />
  </svg>
);
const Moment: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const { frame, f } = useTime();
  const on = interpolate(frame, [f(at) - 8, f(at) + 8], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: 230, height: 190, display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.35 + 0.65 * on, transform: `scale(${0.9 + 0.1 * on})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 99, background: `radial-gradient(closest-side, rgba(255,214,140,${0.75 * on}), rgba(255,214,140,0))` }} />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};
const ButWeKnow: React.FC = () => (
  <Sheet
    deco={
      <>
        <Wash x={80} y={80} r={140} color="rgba(255,214,140,0.6)" />
        <Wash x={900} y={980} r={150} color="rgba(248,187,208,0.6)" />
      </>
    }
  >
    <Line a={61} b={64} size={50} weight={700} color={PINK} />
    <div style={{ display: "flex", justifyContent: "space-between", margin: "8px -10px 6px" }}>
      <Moment at={t(65)}>
        <NameCake />
      </Moment>
      <Moment at={t(80)}>
        <BirthdayCake />
      </Moment>
      <Moment at={t(92)}>
        <WeddingCake />
      </Moment>
    </div>
    <Line a={65} b={71} size={44} />
    <Line a={72} b={79} size={44} />
    <div style={{ height: 14 }} />
    <Line a={80} b={84} size={44} />
    <Line a={85} b={91} size={44} />
    <div style={{ height: 14 }} />
    <Line a={92} b={98} size={44} />
    <Line a={99} b={101} size={44} />
  </Sheet>
);

// 4. "সেই মুহূর্তগুলো আপনার হাতে বানানো।" — the line on its own, pink and large.
const YourHands: React.FC = () => (
  <Sheet
    deco={
      <>
        <Wash x={480} y={500} r={420} color="rgba(255,214,140,0.45)" />
        <div style={{ position: "absolute", left: 60, top: 70 }}>
          <Cherry size={90} />
        </div>
        <div style={{ position: "absolute", right: 60, bottom: 110 }}>
          <Swirl size={100} />
        </div>
      </>
    }
  >
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <Line a={102} b={103} size={74} weight={700} color={PINK} center style={{ lineHeight: 1.35 }} />
      <Line a={104} b={106} size={74} weight={700} color={PINK} center style={{ lineHeight: 1.35 }} />
    </div>
  </Sheet>
);

// 5. "আপনার কাজ ছোট না…" then the three pink lines.
const YouAre: React.FC = () => (
  <Sheet
    deco={
      <>
        <Wash x={900} y={70} r={130} color="rgba(248,187,208,0.7)" />
        <Wash x={70} y={1010} r={130} color="rgba(255,214,170,0.7)" />
      </>
    }
  >
    <Line a={107} b={110} />
    <Line a={111} b={117} />
    <div style={{ height: 44 }} />
    <Line a={118} b={120} size={60} weight={700} color={PINK} />
    <Line a={121} b={122} size={60} weight={700} color={PINK} />
    <Line a={123} b={129} size={56} weight={700} color={PINK} style={{ lineHeight: 1.45 }} />
  </Sheet>
);

// 6. "ক্লান্ত লাগলে একটু থামুন…", "এগিয়ে যান", sign-off, a cake with a lit candle and the logo.
const GoOn: React.FC = () => {
  const end = useProgress(audioDuration - 0.2, audioDuration + 0.8);
  return (
    <Sheet
      deco={
        <>
          <Wash x={480} y={820} r={300} color="rgba(255,214,140,0.45)" />
          <div style={{ position: "absolute", right: 60, top: 60 }}>
            <Cherry size={80} />
          </div>
        </>
      }
    >
      <Line a={130} b={133} />
      <Line a={134} b={137} />
      <div style={{ height: 30 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Line a={138} b={139} size={68} weight={700} color={PINK} />
        <GoOnHeart />
      </div>
      <Line a={140} b={141} size={40} weight={600} color="#7A5A50" style={{ marginTop: 8 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", height: 150 }}>
          <div style={{ position: "absolute", left: -30, bottom: -12 }}>
            <Candle h={70} glow={0.8} />
          </div>
        </div>
        <svg width={300} height={140} viewBox="0 0 150 70">
          <rect x="15" y="14" width="120" height="50" rx="12" fill="#FBCFE8" />
          <path d="M15 24 Q30 36 45 24 Q60 36 75 24 Q90 36 105 24 Q120 36 135 24 L135 20 Q135 14 129 14 L21 14 Q15 14 15 20 Z" fill="white" />
          <circle cx="40" cy="44" r="5" fill="#D9466F" />
          <circle cx="75" cy="46" r="5" fill="#D9466F" />
          <circle cx="110" cy="44" r="5" fill="#D9466F" />
        </svg>
        <div style={{ marginTop: 26, opacity: end, transform: `translateY(${(1 - end) * 16}px)` }}>
          <img src={LOGO} style={{ width: 130, height: 123, mixBlendMode: "multiply" }} />
        </div>
      </div>
    </Sheet>
  );
};
const GoOnHeart: React.FC = () => {
  const { frame, f } = useTime();
  const p = interpolate(frame, [f(t(139)) - 4, f(t(139)) + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const beat = 1 + Math.max(0, Math.sin((frame - f(t(139))) / 9)) * 0.06;
  return <Heart size={64} color={PINK} fill={PINK} style={{ transform: `scale(${p * beat})`, opacity: Math.min(1, p) }} />;
};

// ---------- assembly ----------

const PAGES: [start: number, comp: React.FC][] = [
  [0, Envelope],
  [t(5), Kitchen],
  [t(22), WeKnow],
  [t(61), ButWeKnow],
  [t(102), YourHands],
  [t(107), YouAre],
  [t(130), GoOn],
];
const PRE = 0.45;

const cues: Cue[] = [
  ...PAGES.slice(1).map(([s]): Cue => [s - 0.5, "whoosh"]),
  [t(4), "tick"],
  [t(18), "pop"],
  [t(65), "ding"],
  [t(80), "ding"],
  [t(92), "ding"],
  [t(139), "pop"],
  [audioDuration, "ding"],
];

export const Video30: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  const frame = useCurrentFrame();
  const warm = interpolate(frame / 30, [t(61), t(61) + 1, t(102) + 2, t(107)], [0, 1, 1, 0.4], clamp);
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, zoom: 2, overflow: "hidden" }}>
          <Background />
          {PAGES.map(([start, Comp], i) => {
            const last = i === PAGES.length - 1;
            const from = Math.max(0, start - PRE);
            const to = last ? TOTAL_SECONDS_30 + 1 : PAGES[i + 1][0] - PRE + overlap;
            return (
              <SlideScene key={i} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last}>
                <Comp />
              </SlideScene>
            );
          })}
          <Twinkles on={warm} />
        </div>
        <Audio src={staticFile("voiceover-letter.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
