// Home-tutor ad, business studies, classes 9–12 (2026-11-30 Alex Bell voice, ~29 s).
// The client's own style: deep navy field, gold highlights, Noto Sans Bengali, no emoji.
// Spoken lines appear word by word as they are said; the extra on-screen text (the four teaching
// points, "মিরপুর, ঢাকা" and the phone number) is the client's own on-screen copy from the script.
import React from "react";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/google-fonts/NotoSansBengali";
import { Award, BookOpen, Calculator, CheckCircle2, GraduationCap, Home, Landmark, Lightbulb, MapPin, Phone } from "lucide-react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { audioDuration, SCENE_START, tail, W, WORDS, type SceneKey } from "./timeline";

const { fontFamily } = loadFont("normal", { subsets: ["bengali", "latin"], weights: ["400", "600", "700", "800"] });

const NAVY = "#0B1B3F";
const NAVY2 = "#132C63";
const GOLD = "#E8B84A";
const GOLD2 = "#F6D27A";
const INK = "#F4F1EA";
const MUTED = "rgba(244,241,234,0.72)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LEAD = 4; // frames before the word

const SceneCtx = React.createContext(0);
const useLocal = () => {
  const frame = useCurrentFrame();
  const start = React.useContext(SceneCtx);
  const { fps } = useVideoConfig();
  return { frame, fps, at: (sec: number) => Math.round(sec * fps) - start };
};
const useIn = (sec: number, len = 14, delay = 0) => {
  const { frame, at } = useLocal();
  return interpolate(frame, [at(sec) - LEAD + delay, at(sec) - LEAD + delay + len], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
};

const clean = (s: string) => s.replace(/[।,?]+$/u, "");

// One word that rises in when it is spoken.
const Wd: React.FC<{ i: number; gold?: boolean; text?: string }> = ({ i, gold, text }) => {
  const p = useIn(W[i], 10);
  return (
    <span
      style={{
        display: "inline-block",
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined,
        color: gold ? GOLD2 : INK,
        marginRight: "0.28em",
      }}
    >
      {text ?? clean(WORDS[i])}
    </span>
  );
};

// A spoken line: words a..b, with some in gold.
const Line: React.FC<{ a: number; b: number; gold?: number[]; size?: number; weight?: number; center?: boolean; style?: React.CSSProperties }> = ({ a, b, gold = [], size = 56, weight = 700, center, style }) => (
  <div style={{ fontFamily, fontSize: size, fontWeight: weight, lineHeight: 1.35, textAlign: center ? "center" : "left", ...style }}>
    {Array.from({ length: b - a + 1 }, (_, k) => a + k).map((i) => (
      <Wd key={i} i={i} gold={gold.includes(i)} />
    ))}
  </div>
);

// Fade + rise for any block.
const Rise: React.FC<{ at: number; delay?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, delay = 0, style, children }) => {
  const p = useIn(at, 16, delay);
  return <div style={{ ...style, opacity: p, transform: `${style?.transform ?? ""} translateY(${(1 - p) * 30}px)` }}>{children}</div>;
};

// Dark glass card with a thin gold edge.
const Card: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: "linear-gradient(160deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))",
      border: "1.5px solid rgba(232,184,74,0.45)",
      borderRadius: 32,
      boxShadow: "0 30px 60px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)",
      ...style,
    }}
  >
    {children}
  </div>
);

const GoldIcon: React.FC<{ icon: typeof Award; size?: number }> = ({ icon: I, size = 84 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: `linear-gradient(145deg, ${GOLD2}, ${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 12px 30px rgba(232,184,74,0.35)", flexShrink: 0 }}>
    <I size={size * 0.52} color={NAVY} strokeWidth={2.2} />
  </div>
);

// Navy field with two slow gold glows and fine gold lines.
const Field: React.FC = () => {
  const frame = useCurrentFrame();
  const d = (p: number, a: number) => Math.sin(frame / p) * a;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 0%, ${NAVY2} 0%, ${NAVY} 60%, #070F26 100%)` }}>
      <div style={{ position: "absolute", left: 1250 + d(90, 40), top: -200 + d(70, 30), width: 900, height: 900, borderRadius: 999, background: "radial-gradient(circle, rgba(232,184,74,0.16), rgba(232,184,74,0) 65%)" }} />
      <div style={{ position: "absolute", left: -300 + d(80, 40), top: 600 + d(100, 30), width: 900, height: 900, borderRadius: 999, background: "radial-gradient(circle, rgba(80,130,255,0.16), rgba(80,130,255,0) 65%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 60, height: 1, background: "linear-gradient(90deg, rgba(232,184,74,0), rgba(232,184,74,0.5), rgba(232,184,74,0))" }} />
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 60, height: 1, background: "linear-gradient(90deg, rgba(232,184,74,0), rgba(232,184,74,0.5), rgba(232,184,74,0))" }} />
    </AbsoluteFill>
  );
};

// ---------- scenes ----------

const Hook: React.FC = () => (
  <>
    <Rise at={W[0]} style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center" }}>
      <GoldIcon icon={GraduationCap} size={130} />
    </Rise>
    <div style={{ position: "absolute", left: 160, right: 160, top: 490 }}>
      <Line a={0} b={10} gold={[4, 5, 6, 8, 9]} size={70} weight={800} center />
    </div>
  </>
);

const Teacher: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 140, top: 410, width: 900 }}>
      <Line a={11} b={19} gold={[11, 12, 18]} size={64} weight={800} />
    </div>
    <div style={{ position: "absolute", left: 1150, top: 300, display: "flex", flexDirection: "column", gap: 40 }}>
      {[14, 15].map((i, n) => (
        <Rise key={i} at={W[i]} style={{ transform: `translateX(${n * 90}px)` }}>
          <Card style={{ width: 520, padding: "40px 46px", display: "flex", alignItems: "center", gap: 30 }}>
            <GoldIcon icon={Award} size={96} />
            <div style={{ fontFamily, fontSize: 92, fontWeight: 800, color: GOLD2, letterSpacing: 2 }}>{clean(WORDS[i])}</div>
          </Card>
        </Rise>
      ))}
    </div>
  </>
);

const SUBJECTS: { a: number; b: number; icon: typeof Award }[] = [
  { a: 24, b: 24, icon: Calculator },
  { a: 25, b: 27, icon: Landmark },
  { a: 29, b: 30, icon: Lightbulb },
];

const Subjects: React.FC = () => (
  <>
    <Rise at={W[20]} style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center" }}>
      <Card style={{ padding: "22px 60px", borderRadius: 999 }}>
        <Line a={20} b={23} gold={[20, 22]} size={62} weight={800} center />
      </Card>
    </Rise>
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", gap: 44 }}>
      {SUBJECTS.map(({ a, b, icon }) => (
        <Rise key={a} at={W[a]}>
          <Card style={{ width: 480, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <GoldIcon icon={icon} size={100} />
            <Line a={a} b={b} size={50} center />
          </Card>
        </Rise>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center" }}>
      <Line a={31} b={35} gold={[34, 35]} size={52} center />
    </div>
  </>
);

// The client's four teaching points (on-screen copy from the script), one after another.
const POINTS = ["সহজ উপস্থাপনা", "ধারণাভিত্তিক শিক্ষা", "দুর্বলতা চিহ্নিত করে বিশেষ মনোযোগ", "পরীক্ষার উপযোগী প্রস্তুতি"];

const Method: React.FC = () => {
  const { frame, at } = useLocal();
  const strike = interpolate(frame, [at(W[37]), at(W[38]) + 6], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 140, top: 330, width: 860 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <Line a={36} b={38} size={64} weight={800} style={{ color: MUTED }} />
          <div style={{ position: "absolute", left: 0, top: "52%", height: 6, borderRadius: 4, width: `${strike * 92}%`, background: GOLD }} />
        </div>
        <Line a={39} b={46} gold={[40, 41, 43]} size={58} weight={800} style={{ marginTop: 30 }} />
      </div>
      <div style={{ position: "absolute", left: 1080, top: 250, display: "flex", flexDirection: "column", gap: 26 }}>
        {POINTS.map((p, n) => (
          <Rise key={p} at={W[39] + n * 1.1}>
            <Card style={{ width: 700, padding: "28px 36px", display: "flex", alignItems: "center", gap: 24 }}>
              <CheckCircle2 size={48} color={GOLD} strokeWidth={2.4} />
              <div style={{ fontFamily, fontSize: 44, fontWeight: 700, color: INK }}>{p}</div>
            </Card>
          </Rise>
        ))}
      </div>
    </>
  );
};

const Contact: React.FC = () => {
  const { frame } = useLocal();
  const glow = 0.5 + 0.5 * Math.sin(frame / 12);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center", gap: 40 }}>
        <Rise at={W[47]}>
          <Card style={{ padding: "26px 44px", display: "flex", alignItems: "center", gap: 22, borderRadius: 999 }}>
            <MapPin size={52} color={GOLD} />
            <div style={{ fontFamily, fontSize: 56, fontWeight: 800, color: INK }}>মিরপুর, ঢাকা</div>
          </Card>
        </Rise>
        <Rise at={W[49]}>
          <Card style={{ padding: "26px 44px", display: "flex", alignItems: "center", gap: 22, borderRadius: 999 }}>
            <Home size={52} color={GOLD} />
            <Line a={49} b={54} gold={[51, 52]} size={50} />
          </Card>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
        <Line a={55} b={62} gold={[56, 57, 58, 60, 61]} size={56} weight={800} center />
      </div>
      <Rise at={W[60]} style={{ position: "absolute", left: 0, right: 0, top: 540, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 34,
            padding: "34px 70px",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${GOLD}, ${GOLD2})`,
            boxShadow: `0 24px 60px rgba(232,184,74,${0.25 + 0.2 * glow})`,
          }}
        >
          <Phone size={74} color={NAVY} strokeWidth={2.4} />
          <div style={{ fontFamily, fontSize: 104, fontWeight: 800, color: NAVY, letterSpacing: 4 }}>01560063544</div>
        </div>
      </Rise>
      <Rise at={W[61]} delay={10} style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", gap: 18, alignItems: "center" }}>
        <BookOpen size={40} color={GOLD} />
        <div style={{ fontFamily, fontSize: 40, fontWeight: 600, color: MUTED }}>নবম–দ্বাদশ · ব্যবসায় শিক্ষা শাখা</div>
      </Rise>
    </>
  );
};

// ---------- assembly ----------

const SCENES: Record<SceneKey, React.FC> = { hook: Hook, teacher: Teacher, subjects: Subjects, method: Method, contact: Contact };
const ORDER = Object.keys(SCENE_START) as SceneKey[];
const PRE = 0.35;
const T = 14; // frames of the cross-slide
export const TOTAL_SECONDS_25 = audioDuration + tail;

const Slide: React.FC<{ dur: number; first: boolean; last: boolean; children: React.ReactNode }> = ({ dur, first, last, children }) => {
  const frame = useCurrentFrame();
  const i = first ? 1 : interpolate(frame, [0, T + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = last ? 0 : interpolate(frame, [dur - T, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity: Math.min(i, 1 - o), transform: `translateX(${(1 - i) * 120 - o * 140}px) scale(${(0.97 + 0.03 * i) * (1 - 0.03 * o)})` }}>
      {children}
    </AbsoluteFill>
  );
};

export const Video25: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, zoom: 2 }}>
        <Field />
        {ORDER.map((key, n) => {
          const Comp = SCENES[key];
          const from = Math.max(0, Math.round((W[SCENE_START[key]] - PRE) * fps));
          const last = n === ORDER.length - 1;
          const to = last ? Math.ceil((TOTAL_SECONDS_25 + 1) * fps) : Math.round((W[SCENE_START[ORDER[n + 1]]] - PRE) * fps) + T;
          return (
            <Sequence key={key} from={from} durationInFrames={to - from} premountFor={fps}>
              <SceneCtx.Provider value={from}>
                <Slide dur={to - from} first={n === 0} last={last}>
                  <Comp />
                </Slide>
              </SceneCtx.Provider>
            </Sequence>
          );
        })}
      </div>
      <Audio src={staticFile("voiceover-tutor.mp3")} />
    </AbsoluteFill>
  );
};
