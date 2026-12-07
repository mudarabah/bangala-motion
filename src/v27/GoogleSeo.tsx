// "গুগলে আমার শপ কেন আসে না?" — মিষ্টি আপুর কেক ব্যবসার ক্লাস, new-feature episode (Mishtio "Google-এ খুঁজে পাওয়া").
// 9:16 reel for Facebook: laid out in 1080x1920 design units, zoomed 2x (2160x3840 composition,
// rendered at scale 0.5 to deliver 1080x1920). One narrator voice plays all characters, so a
// talking bust with a name tag shows who speaks. Every on-screen line is a range of spoken words
// (src/v27/timeline.ts); the dashboard steps are a real capture of the demo shop's marketing page.
// Safe areas: text only between y 300 and 1400; nothing important at x > 960, y 1000-1700.
import React from "react";
import { Audio } from "@remotion/media";
import {
  BookOpen,
  CalendarDays,
  Check,
  Gift,
  Home,
  MapPin,
  MousePointerClick,
  Search,
  ShieldAlert,
  Star,
  Store,
  Target,
  ThumbsUp,
  Trophy,
  Wallet,
  X,
} from "lucide-react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Appear, Float, Glass, IconTile, PaletteProvider, Pop, useActive, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { fonts, pinkPalette } from "../theme";
import { Strike } from "../v2/ui";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { C } from "../v11/ui";
import { CAKES, LOGO, PINK, cake } from "../mishtio/kit";
import { shot, Spot } from "../v24/frames";
import { SlideScene, T_OUT } from "../v24/transition";
import { Avatar, NameTag, type Who } from "./people";
import { audioDuration, DISPLAY, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const TOTAL_SECONDS_27 = audioDuration + tail;
const VW = 1080;
const VH = 1920;
const INK = "#3B1A10";
const MUTED = "#7A5A50";
const BRAND = "#E11D74";

// Who says which words (one voice reads every part).
const TURNS: [number, number, Who][] = [
  [0, 21, "tania"],
  [22, 136, "apu"],
  [137, 147, "tania"],
  [148, 390, "apu"],
  [391, 396, "tania"],
  [397, 415, "apu"],
  [416, 422, "tania"],
  [423, 467, "apu"],
  [468, 473, "sumaiya"],
];
const whoAt = (i: number): Who => TURNS.find(([a, b]) => i >= a && i <= b)?.[2] ?? "apu";

// 0..1 mouth opening for `who` at the current frame (moves only while one of their words is heard).
const useTalk = (who: Who) => {
  const { frame, f } = useTime();
  const g = frame - f(0); // global frame
  for (let i = 0; i < W.length; i++) {
    const s = Math.round(W[i] * 30);
    if (s > g) break;
    const e = Math.min(s + 9, i + 1 < W.length ? Math.round(W[i + 1] * 30) : s + 9);
    if (g >= s && g < e && whoAt(i) === who) return 0.45 + 0.55 * Math.abs(Math.sin(g * 0.9));
  }
  return 0;
};

const TalkingHead: React.FC<{ who: Who; size: number; mood?: "calm" | "worried" | "happy" }> = ({ who, size, mood }) => {
  const talk = useTalk(who);
  return <Avatar who={who} size={size} talk={talk} mood={mood} />;
};

// ---------- the speaker card (bottom of the text-safe area) ----------

// [first word, last word] shows that line; [first word, -1] clears the text at that word's time.
type Ln = [number, number];

const Talk: React.FC<{ lines: Ln[]; who?: Who; size?: number }> = ({ lines, who: fixed, size = 46 }) => {
  const { frame, f } = useTime();
  let k = -1;
  lines.forEach(([a], i) => {
    if (frame >= f(t(a)) - 8) k = i;
  });
  const line = k >= 0 ? lines[k] : null;
  const who: Who = fixed ?? (line ? whoAt(line[0]) : whoAt(lines[0][0]));
  const fade = interpolate(frame, [f(t(lines[0][0])) - 26, f(t(lines[0][0])) - 10], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 50, top: 1150, width: 890, opacity: Math.max(fade, k >= 0 ? 1 : 0) }}>
      <Glass style={{ padding: "22px 30px 22px 22px", borderRadius: 40, display: "flex", gap: 26, alignItems: "center", minHeight: 214, background: "rgba(255,255,255,0.88)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flex: "none", width: 150 }}>
          <TalkingHead who={who} size={128} />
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

const Grad: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <span
    style={{
      fontFamily: fonts.ui,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: -2,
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

// Plain search box (no logo: the word "Google" is what is spoken).
const SearchBar: React.FC<{ text: string; p?: number; width: number; size?: number }> = ({ text, p = 1, width, size = 34 }) => {
  const chars = [...text];
  const shown = chars.slice(0, Math.round(chars.length * p)).join("");
  const frame = useCurrentFrame();
  return (
    <div style={{ width, height: size * 2.1, borderRadius: 999, background: "white", boxShadow: "0 8px 22px rgba(131,24,67,0.12), 0 0 0 2px #FBE4EF", display: "flex", alignItems: "center", gap: 16, padding: "0 26px" }}>
      <Search size={size * 0.95} color={BRAND} strokeWidth={2.6} />
      <span style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: size, color: INK, whiteSpace: "nowrap" }}>{shown}</span>
      <span style={{ width: 3, height: size * 1.1, background: BRAND, opacity: p < 1 || frame % 30 < 15 ? 1 : 0, marginLeft: -10 }} />
    </div>
  );
};

const Pin: React.FC<{ size: number; color?: string; children?: React.ReactNode }> = ({ size, color = BRAND, children }) => (
  <div style={{ position: "relative", width: size, height: size * 1.3 }}>
    <svg viewBox="0 0 100 130" width={size} height={size * 1.3} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 10px 14px rgba(131,24,67,0.28))" }}>
      <path d="M50 128 C50 128 8 76 8 46 A42 42 0 0 1 92 46 C92 76 50 128 50 128 Z" fill={color} />
      <circle cx="50" cy="46" r="30" fill="white" />
    </svg>
    <div style={{ position: "absolute", left: size * 0.2, top: size * 0.16, width: size * 0.6, height: size * 0.6, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
  </div>
);

// Light street map drawn in SVG (no real place data).
const StreetMap: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <svg width={w} height={h} viewBox="0 0 940 640" style={{ position: "absolute", inset: 0 }}>
    <rect width="940" height="640" fill="#FFF9FB" />
    {[
      [60, 40, 220, 150],
      [320, 50, 180, 130],
      [600, 30, 280, 160],
      [40, 260, 200, 140],
      [300, 250, 260, 150],
      [630, 270, 250, 120],
      [80, 470, 260, 130],
      [400, 470, 200, 140],
      [660, 450, 220, 160],
    ].map(([x, y, bw, bh], i) => (
      <rect key={i} x={x} y={y} width={bw} height={bh} rx="18" fill={i % 3 === 1 ? "#FDE7F1" : "#F6EEF2"} />
    ))}
    <path d="M0 220 Q300 200 520 228 T940 216" stroke="white" strokeWidth="34" fill="none" />
    <path d="M0 432 Q320 450 560 424 T940 438" stroke="white" strokeWidth="30" fill="none" />
    <path d="M270 0 Q256 320 286 640" stroke="white" strokeWidth="28" fill="none" />
    <path d="M590 0 Q610 300 580 640" stroke="white" strokeWidth="30" fill="none" />
    <path d="M0 220 Q300 200 520 228 T940 216" stroke="#F6C6DC" strokeWidth="2" fill="none" strokeDasharray="10 12" />
    <circle cx="760" cy="560" r="60" fill="#E7F6EC" />
  </svg>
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
      <div style={{ position: "absolute", width: 1000, height: 1000, right: -420 + d(130, 50, 2), top: 640 + d(110, 50, 3), background: "radial-gradient(closest-side, rgba(253,205,170,0.42), rgba(253,205,170,0))" }} />
      <div style={{ position: "absolute", width: 900, height: 900, left: -200 + d(150, 40, 4), bottom: -380, background: "radial-gradient(closest-side, rgba(216,180,254,0.22), rgba(216,180,254,0))" }} />
    </AbsoluteFill>
  );
};

// ---------- 1. hook: Google shows only big bakeries ----------

const ResultRow: React.FC<{ at: number; label: React.ReactNode; tint: [string, string]; dashed?: boolean }> = ({ at, label, tint, dashed }) => (
  <Appear at={at} rise={20}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 18px", borderRadius: 24, background: dashed ? "rgba(255,255,255,0.4)" : "white", border: dashed ? "3px dashed #F6C6DC" : "1px solid #FBE4EF" }}>
      <IconTile icon={Store} tint={tint} size={64} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
        {label}
        <div style={{ height: 10, width: "70%", borderRadius: 6, background: "#F6EEF2" }} />
      </div>
    </div>
  </Appear>
);

const Hook: React.FC = () => {
  const type = useProgress(t(1) - 0.3, t(4) + 0.3, Easing.linear);
  const { frame, f } = useTime();
  const shake = frame > f(t(13)) && frame < f(t(13)) + 14 ? Math.sin(frame * 2.2) * 8 : 0;
  const lift = useProgress(t(15), t(16));
  return (
    <>
      <div style={{ position: "absolute", left: 180, top: 410 - lift * 30, width: 720 }}>
        <Glass style={{ padding: 30, borderRadius: 48, display: "flex", flexDirection: "column", gap: 18, background: "rgba(255,255,255,0.9)" }}>
          <div style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 40, color: INK, textAlign: "center", letterSpacing: -1 }}>Google</div>
          <SearchBar text="কেক মিরপুর" p={type} width={656} />
          <ResultRow at={t(6)} tint={C.amber} label={<Say from={7} to={8} size={30} align="left" />} />
          <ResultRow at={t(7)} tint={C.violet} label={<div style={{ height: 14, width: 210, borderRadius: 7, background: "#EADCE3" }} />} />
          <ResultRow at={t(8)} tint={C.sky} label={<div style={{ height: 14, width: 250, borderRadius: 7, background: "#EADCE3" }} />} />
          <div style={{ transform: `translateX(${shake}px)` }}>
            <ResultRow
              at={t(10)}
              dashed
              tint={PINK}
              label={
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: "#B07A93" }}>তানিয়ার শপ</span>
                  <Pop at={t(13)}>
                    <div style={{ width: 40, height: 40, borderRadius: 99, background: "#EF4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <X size={26} color="white" strokeWidth={3.4} />
                    </div>
                  </Pop>
                </div>
              }
            />
          </div>
        </Glass>
      </div>
      <Appear at={t(16)} style={{ position: "absolute", left: 70, top: 830 }}>
        <Float amp={5}>
          <Glass style={{ padding: 10, borderRadius: 34, transform: "rotate(-5deg)" }}>
            <Img src={cake(CAKES.drip)} style={{ width: 230, height: 250, objectFit: "cover", borderRadius: 26, display: "block" }} />
          </Glass>
        </Float>
      </Appear>
      <Talk lines={[[0, 9], [10, 14], [15, 21]]} />
    </>
  );
};

// ---------- 2. Google doesn't know you ----------

const Know: React.FC = () => {
  const out = useProgress(t(32) - 0.3, t(33));
  const { frame } = useTime();
  const sway = Math.sin(frame / 18) * 40;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: 1 - out, transform: `scale(${1 - out * 0.1})` }}>
        <Appear at={t(22)}>
          <Glass style={{ width: 520, padding: "40px 30px", borderRadius: 44, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            <IconTile icon={Store} tint={PINK} size={120} />
            <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 46, color: INK }}>তানিয়ার শপ</div>
            <div style={{ display: "flex", gap: 10 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} size={34} color="#F59E0B" fill="#FCD34D" />
              ))}
            </div>
          </Glass>
        </Appear>
        <Appear at={t(26)} style={{ position: "absolute", left: 600 + sway, top: -40 }}>
          <div style={{ position: "relative", width: 260, height: 260 }}>
            <div style={{ position: "absolute", left: 20, top: 20, width: 170, height: 170, borderRadius: 999, border: "16px solid #A21CAF", background: "rgba(255,255,255,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 110, color: "#A21CAF", lineHeight: 1 }}>?</span>
            </div>
            <div style={{ position: "absolute", left: 168, top: 170, width: 34, height: 110, borderRadius: 18, background: "#A21CAF", transform: "rotate(-42deg)", transformOrigin: "top center" }} />
          </div>
        </Appear>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
        <Pop at={t(37)}>
          <Glass style={{ padding: "26px 70px", borderRadius: 999 }}>
            <Grad size={120}>SEO</Grad>
          </Glass>
        </Pop>
        <Pop at={t(39)}>
          <Glass style={{ padding: "26px 70px", borderRadius: 999 }} active={1}>
            <Grad size={120}>Local SEO</Grad>
          </Glass>
        </Pop>
      </div>
      <Talk lines={[[22, 25], [26, 31], [32, 40]]} />
    </>
  );
};

// ---------- 3. Google is a library ----------

const BOOK_TINTS = ["#F9A8D4", "#C4B5FD", "#FCD34D", "#D6A88A", "#F472B6", "#A5B4FC", "#FDBA74", "#E9D5FF"];

const Library: React.FC = () => {
  const pick = useProgress(t(57), t(60));
  return (
    <>
      <Appear at={t(41)} style={{ position: "absolute", left: 80, top: 400 }}>
        <Glass style={{ width: 920, height: 650, padding: "26px 30px", borderRadius: 44 }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
            <div style={{ padding: "8px 30px", borderRadius: 16, background: "#3B1A10", color: "#FDE68A", fontFamily: fonts.ui, fontWeight: 600, fontSize: 32, letterSpacing: 1 }}>Google</div>
          </div>
          {[0, 1, 2].map((row) => (
            <div key={row} style={{ position: "relative", height: 160, display: "flex", alignItems: "flex-end", gap: 12, padding: "0 12px", borderBottom: "14px solid #C08457", marginBottom: 18 }}>
              {Array.from({ length: 11 }).map((_, i) => {
                const n = row * 11 + i;
                const hl = row === 1 && (i === 3 || i === 4 || i === 7);
                const h = 96 + ((n * 37) % 44);
                const out = hl ? pick : 0;
                return (
                  <Appear key={i} at={t(43) + n * 0.06} rise={30} style={{ transform: `translateY(${-out * 40}px)` }}>
                    <div
                      style={{
                        width: 58,
                        height: h,
                        borderRadius: 8,
                        background: BOOK_TINTS[n % BOOK_TINTS.length],
                        boxShadow: hl && out > 0 ? `0 0 0 ${4 * out}px #E11D74, 0 16px 26px rgba(225,29,116,${0.35 * out})` : "inset -6px 0 0 rgba(0,0,0,0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <div style={{ width: 30, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.7)" }} />
                    </div>
                  </Appear>
                );
              })}
            </div>
          ))}
        </Glass>
      </Appear>
      <Appear at={t(49)} style={{ position: "absolute", left: 0, right: 0, top: 1072, display: "flex", justifyContent: "center" }}>
        <Glass style={{ padding: "12px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12 }}>
          <BookOpen size={34} color={BRAND} />
          <Say from={49} to={52} size={34} />
        </Glass>
      </Appear>
      <Pop at={t(53)} style={{ position: "absolute", left: 100, top: 980 }}>
        <Glass style={{ padding: "10px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 12 }}>
          <Search size={30} color={BRAND} />
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 34, color: INK }}>কেক</span>
        </Glass>
      </Pop>
      <Talk lines={[[41, 46], [47, 52], [53, 62]]} />
    </>
  );
};

// ---------- 4. SEO = a clear label on your book ----------

const SeoScene: React.FC = () => {
  const label = useProgress(t(74) - 0.1, t(74) + 0.35, Easing.out(Easing.back(1.4)));
  const hand = useProgress(t(84), t(88));
  const dust = 1 - useProgress(t(70), t(73));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Pop at={t(63)}>
          <Grad size={170}>SEO</Grad>
        </Pop>
        <Appear at={t(65)}>
          <div style={{ display: "flex", gap: 18, fontFamily: fonts.ui, fontWeight: 600, fontSize: 44, color: MUTED }}>
            {["Search", "Engine", "Optimization"].map((w, i) => (
              <Appear key={w} at={t(65 + i)} rise={12}>
                <span>
                  <span style={{ color: BRAND }}>{w[0]}</span>
                  {w.slice(1)}
                </span>
              </Appear>
            ))}
          </div>
        </Appear>
      </div>
      {/* the book: dusty and plain, then a label, then handed to the customer */}
      <div style={{ position: "absolute", left: 170 + hand * 300, top: 720, transform: `rotate(${-6 + hand * 6}deg)` }}>
        <Appear at={t(68)}>
          <div style={{ position: "relative", width: 260, height: 340, borderRadius: 18, background: "linear-gradient(160deg, #F9A8D4, #DB2777)", boxShadow: "0 24px 50px rgba(131,24,67,0.25), inset -14px 0 0 rgba(0,0,0,0.1)" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: `rgba(160,140,130,${0.55 * dust})` }} />
            <div
              style={{
                position: "absolute",
                left: 28,
                top: 110,
                width: 190,
                padding: "16px 0",
                borderRadius: 14,
                background: "white",
                textAlign: "center",
                transform: `scale(${label}) rotate(${(1 - label) * -20}deg)`,
                opacity: Math.min(1, label * 2),
                boxShadow: "0 8px 18px rgba(131,24,67,0.2)",
              }}
            >
              <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 52, color: BRAND }}>কেক</div>
              <div style={{ height: 8, width: 110, borderRadius: 4, background: "#FBE4EF", margin: "6px auto 0" }} />
            </div>
          </div>
        </Appear>
      </div>
      <Appear at={t(84)} style={{ position: "absolute", left: 760, top: 780 }}>
        <Avatar who="sumaiya" size={180} mood="happy" />
      </Appear>
      <Talk lines={[[63, 67], [68, 75], [76, 89]]} />
    </>
  );
};

// ---------- 5. Local SEO: the shops near the person searching ----------

// deterministic scatter of shop dots
const DOTS = Array.from({ length: 70 }, (_, i) => ({ x: 40 + ((i * 137.5) % 860), y: 40 + ((i * 89.3 + (i % 7) * 31) % 560) }));
const CX = 470;
const CY = 320;

const LocalScene: React.FC = () => {
  const { frame, f } = useTime();
  const zoom = useProgress(t(100), t(103));
  const ring = useProgress(t(112), t(114));
  const rise = useProgress(t(129), t(131), Easing.out(Easing.back(1.6)));
  const area = useActive(t(121));
  const s = 1 + zoom * 1.6;
  const query = frame >= f(t(105)) ? "আমার কাছে কেকের শপ" : frame >= f(t(102)) ? "কেক মিরপুর" : "কেক";
  const qp = frame >= f(t(105)) ? useClampProgress(frame, f(t(105)), f(t(108))) : frame >= f(t(102)) ? useClampProgress(frame, f(t(102)), f(t(103)) + 8) : useClampProgress(frame, f(t(92)), f(t(93)) + 6);
  return (
    <>
      <Appear at={t(90)} style={{ position: "absolute", left: 140, top: 400 }}>
        <SearchBar text={query} p={qp} width={800} size={36} />
      </Appear>
      <Appear at={t(90)} style={{ position: "absolute", left: 70, top: 520 }}>
        <Glass style={{ width: 940, height: 600, padding: 0, borderRadius: 40, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, transform: `scale(${s})`, transformOrigin: `${CX}px ${CY}px` }}>
            <StreetMap w={940} h={640} />
            {DOTS.map((d, i) => {
              const near = Math.hypot(d.x - CX, d.y - CY) < 150;
              const on = interpolate(frame, [f(t(94)) + i * 1.2, f(t(94)) + i * 1.2 + 6], [0, 1], clamp);
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    left: d.x - 9,
                    top: d.y - 9,
                    width: 18,
                    height: 18,
                    borderRadius: 99,
                    background: near ? "#A21CAF" : "#D6A88A",
                    opacity: on * (near ? 1 : 1 - zoom * 0.75),
                    transform: `scale(${(1 / s) * (0.6 + 0.4 * on)})`,
                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                  }}
                />
              );
            })}
          </div>
          {/* the customer's home and the "nearby" ring */}
          <div style={{ position: "absolute", left: CX - 230 * ring, top: CY - 230 * ring, width: 460 * ring, height: 460 * ring, borderRadius: 999, border: "4px dashed #E11D74", background: "rgba(244,114,182,0.10)", opacity: ring }} />
          <Pop at={t(110)} style={{ position: "absolute", left: CX - 40, top: CY - 40 }}>
            <div style={{ width: 80, height: 80, borderRadius: 24, background: "white", boxShadow: "0 10px 24px rgba(131,24,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Home size={44} color={INK} />
            </div>
          </Pop>
          <div style={{ position: "absolute", left: 640, top: 120 - rise * 30, opacity: Math.min(1, rise * 2), transform: `scale(${0.5 + rise * 0.5})` }}>
            <Pin size={120}>
              <Avatar who="tania" size={70} />
            </Pin>
          </div>
          <div style={{ position: "absolute", left: 60, top: 40, opacity: area }}>
            <Glass style={{ padding: "8px 22px", borderRadius: 999, display: "flex", alignItems: "center", gap: 8 }}>
              <MapPin size={28} color={BRAND} />
              <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 32, color: INK }}>মিরপুর</span>
            </Glass>
          </div>
        </Glass>
      </Appear>
      <Talk lines={[[90, 99], [100, 114], [115, 122], [123, 136]]} />
    </>
  );
};

// plain helper (not a hook despite the name pattern; safe to call conditionally)
function useClampProgress(frame: number, a: number, b: number) {
  return interpolate(frame, [a, Math.max(b, a + 1)], [0, 1], clamp);
}

// ---------- 6. "I have a Facebook page" ----------

const WhyQ: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
      <Appear at={t(141)}>
        <Glass style={{ width: 380, height: 470, padding: 0, borderRadius: 40, overflow: "hidden" }}>
          <div style={{ height: 120, background: "linear-gradient(135deg, #60A5FA, #2563EB)" }} />
          <div style={{ marginTop: -56, display: "flex", justifyContent: "center" }}>
            <Avatar who="tania" size={112} />
          </div>
          <div style={{ padding: "16px 30px", display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
            <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 36, color: "#1D4ED8" }}>Facebook</span>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 999, background: "#DBEAFE" }}>
              <ThumbsUp size={26} color="#1D4ED8" />
              <div style={{ width: 90, height: 10, borderRadius: 5, background: "#93C5FD" }} />
            </div>
            <div style={{ width: 260, height: 10, borderRadius: 5, background: "#EEF2FF" }} />
            <div style={{ width: 200, height: 10, borderRadius: 5, background: "#EEF2FF" }} />
          </div>
        </Glass>
      </Appear>
      <Pop at={t(144)}>
        <Glass style={{ width: 300, height: 300, borderRadius: 999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
          <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 42, color: INK }}>Google</span>
          <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 110, color: "#A21CAF", lineHeight: 1 }}>?</span>
        </Glass>
      </Pop>
    </div>
    <Talk lines={[[137, 143], [144, 147]]} />
  </>
);

// ---------- 7. four benefits ----------

const BENEFITS: { a: number; b: number; end: number; icon: typeof Target; tint: [string, string] }[] = [
  { a: 148, b: 153, end: 174, icon: Target, tint: C.rose },
  { a: 174, b: 177, end: 196, icon: Wallet, tint: C.green },
  { a: 196, b: 200, end: 209, icon: MapPin, tint: PINK },
  { a: 209, b: 213, end: 225, icon: Star, tint: C.amber },
];

const BenefitArt: React.FC<{ k: number }> = ({ k }) => {
  const { frame, f } = useTime();
  if (k === 0) {
    const scroll = (frame * 3) % 150;
    return (
      <div style={{ display: "flex", gap: 30, justifyContent: "center", alignItems: "center" }}>
        <Appear at={t(154)}>
          <Glass style={{ width: 300, height: 340, padding: 18, borderRadius: 30, overflow: "hidden" }}>
            <div style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 26, color: "#1D4ED8", marginBottom: 10 }}>Facebook</div>
            <div style={{ transform: `translateY(${-scroll}px)`, display: "flex", flexDirection: "column", gap: 14 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ height: 136, borderRadius: 18, background: i % 2 ? "#EEF2FF" : "#FCE7F3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {i % 3 === 1 ? <Img src={cake(CAKES.forest)} style={{ width: 110, height: 110, borderRadius: 14, objectFit: "cover" }} /> : <div style={{ width: 140, height: 10, borderRadius: 5, background: "#C7D2FE" }} />}
                </div>
              ))}
            </div>
          </Glass>
        </Appear>
        <Appear at={t(162)}>
          <Glass style={{ width: 400, height: 340, padding: 24, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
            <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 32, color: INK }}>Google</span>
            <SearchBar text="কেক" p={useClampProgress(frame, f(t(165)), f(t(167)))} width={340} size={30} />
            <Pop at={t(171)}>
              <div style={{ padding: "10px 30px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)" }}>
                <Say from={171} to={173} size={40} style={{ filter: "brightness(0) invert(1)" }} />
              </div>
            </Pop>
          </Glass>
        </Appear>
      </div>
    );
  }
  if (k === 1) {
    const click = useClampProgress(frame, f(t(187)), f(t(187)) + 14);
    return (
      <div style={{ display: "flex", gap: 30, justifyContent: "center", alignItems: "center" }}>
        <Appear at={t(178)}>
          <Glass style={{ width: 470, padding: 24, borderRadius: 30, display: "flex", flexDirection: "column", gap: 14, position: "relative" }}>
            <SearchBar text="কেক মিরপুর" width={420} size={28} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", padding: 12, borderRadius: 18, background: i === 1 ? `rgba(244,114,182,${0.12 + 0.2 * click})` : "#FFF7FA" }}>
                <IconTile icon={Store} tint={i === 1 ? PINK : C.violet} size={48} />
                {i === 1 ? <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 28, color: INK }}>তানিয়ার শপ</span> : <div style={{ width: 180, height: 10, borderRadius: 5, background: "#EADCE3" }} />}
              </div>
            ))}
            <div style={{ position: "absolute", left: 330, top: 212 - (1 - click) * 40, opacity: interpolate(frame, [f(t(184)), f(t(184)) + 8], [0, 1], clamp) }}>
              <MousePointerClick size={64} color={INK} fill="white" />
            </div>
          </Glass>
        </Appear>
        <Pop at={t(192)}>
          <div style={{ width: 200, height: 200, borderRadius: 999, background: "linear-gradient(160deg, #86EFAC, #16A34A)", boxShadow: "0 18px 40px rgba(22,163,74,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 96, color: "white" }}>৳০</span>
          </div>
        </Pop>
      </div>
    );
  }
  if (k === 2) {
    const path = useProgress(t(204), t(208));
    return (
      <Appear at={t(197)} style={{ display: "flex", justifyContent: "center" }}>
        <Glass style={{ width: 800, height: 360, padding: 0, borderRadius: 34, overflow: "hidden", position: "relative" }}>
          <StreetMap w={800} h={545} />
          <svg width="800" height="360" style={{ position: "absolute", inset: 0 }}>
            <path d="M200 250 Q350 140 560 150" stroke="#E11D74" strokeWidth="7" fill="none" strokeDasharray="16 14" pathLength={1} strokeDashoffset={0} opacity={path > 0 ? 1 : 0} style={{ clipPath: `inset(0 ${(1 - path) * 100}% 0 0)` }} />
          </svg>
          <Pop at={t(201)} style={{ position: "absolute", left: 160, top: 210 }}>
            <div style={{ width: 80, height: 80, borderRadius: 24, background: "white", boxShadow: "0 10px 24px rgba(131,24,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Home size={44} color={INK} />
            </div>
          </Pop>
          <Pop at={t(197)} style={{ position: "absolute", left: 520, top: 30 }}>
            <Pin size={100}>
              <Store size={40} color={BRAND} />
            </Pin>
          </Pop>
        </Glass>
      </Appear>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
      {[214, 218, 221].map((at, i) => (
        <Appear key={at} at={t(at)} style={{ transform: `translateX(${(i - 1) * 40}px)` }}>
          <Glass style={{ width: 640, padding: "18px 24px", borderRadius: 28, display: "flex", alignItems: "center", gap: 20 }}>
            <Avatar who={i === 1 ? "sumaiya" : i === 0 ? "apu" : "tania"} size={70} mood="happy" />
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 6 }}>
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} size={30} color="#F59E0B" fill="#FCD34D" />
                ))}
              </div>
              <div style={{ width: 380 - i * 50, height: 10, borderRadius: 5, background: "#EADCE3" }} />
            </div>
          </Glass>
        </Appear>
      ))}
    </div>
  );
};

const Benefits: React.FC = () => {
  const { frame, f } = useTime();
  let k = 0;
  BENEFITS.forEach((b, i) => {
    if (frame >= f(t(b.a)) - 6) k = i;
  });
  const B = BENEFITS[k];
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", gap: 22 }}>
        {BENEFITS.map((b, i) => {
          const on = i <= k;
          return (
            <Pop key={i} at={t(b.a)}>
              <div style={{ width: 86, height: 86, borderRadius: 999, background: on ? `linear-gradient(160deg, ${b.tint[0]}, ${b.tint[1]})` : "#F6EEF2", boxShadow: i === k ? `0 0 0 8px rgba(244,114,182,0.25)` : "none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 44, color: "white" }}>
                {"১২৩৪"[i]}
              </div>
            </Pop>
          );
        })}
      </div>
      <div key={k} style={{ position: "absolute", left: 60, right: 60, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <Appear at={t(B.a)}>
          <Glass style={{ padding: "20px 34px", borderRadius: 999, display: "flex", alignItems: "center", gap: 20 }} active={1}>
            <IconTile icon={B.icon} tint={B.tint} size={70} />
            <Say from={B.a} to={B.b} size={50} />
          </Glass>
        </Appear>
        <BenefitArt k={k} />
      </div>
      <Talk lines={[[148, -1], [154, 161], [162, 168], [169, 173], [174, -1], [178, 188], [189, 195], [196, -1], [201, 208], [209, -1], [214, 224]]} who="apu" />
    </>
  );
};

// ---------- 8. two doors ----------

const Door: React.FC<{ at: number; label: string; tint: [string, string]; open: number }> = ({ at, label, tint, open }) => (
  <Appear at={at}>
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div style={{ padding: "8px 26px", borderRadius: 999, background: `linear-gradient(90deg, ${tint[0]}, ${tint[1]})`, fontFamily: fonts.ui, fontWeight: 600, fontSize: 34, color: "white" }}>{label}</div>
      <div style={{ position: "relative", width: 250, height: 390, borderRadius: "125px 125px 18px 18px", background: "#FFF1E6", boxShadow: `inset 0 0 0 10px ${tint[1]}` , overflow: "hidden", perspective: 600 }}>
        <div style={{ position: "absolute", inset: 10, borderRadius: "115px 115px 10px 10px", background: `linear-gradient(160deg, ${tint[0]}, ${tint[1]})`, transformOrigin: "left center", transform: `rotateY(${-70 * open}deg)` }}>
          <div style={{ position: "absolute", right: 26, top: 200, width: 18, height: 18, borderRadius: 99, background: "white" }} />
        </div>
      </div>
    </div>
  </Appear>
);

const Doors: React.FC = () => {
  const open = useProgress(t(229), t(231));
  const { frame, f } = useTime();
  const walkers = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", gap: 90 }}>
        <Door at={t(225)} label="Facebook" tint={["#60A5FA", "#2563EB"]} open={open} />
        <Door at={t(226)} label="Google" tint={["#F472B6", "#A21CAF"]} open={open} />
      </div>
      {walkers.map((i) => {
        const left = i % 2 === 0;
        const s = f(t(231)) + i * 10;
        const p = interpolate(frame, [s, s + 50], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const x = (left ? 280 : 790) + (540 - (left ? 280 : 790)) * p - 30;
        const y = 760 + p * 150;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, opacity: p > 0 && p < 0.98 ? 1 : 0 }}>
            <Avatar who={i % 3 === 0 ? "sumaiya" : i % 3 === 1 ? "apu" : "tania"} size={60} mood="happy" />
          </div>
        );
      })}
      <Appear at={t(229)} style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center" }}>
        <Glass style={{ padding: "14px 34px", borderRadius: 999, display: "flex", alignItems: "center", gap: 14 }}>
          <Store size={40} color={BRAND} />
          <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 40, color: INK }}>তানিয়ার শপ</span>
        </Glass>
      </Appear>
      <Talk lines={[[225, 228], [229, 238]]} />
    </>
  );
};

// ---------- 9. the new feature ----------

const Feature: React.FC = () => {
  const lid = useProgress(t(245), t(247), Easing.out(Easing.cubic));
  const rise = useProgress(t(248), t(250), Easing.out(Easing.cubic));
  return (
    <>
      <Pop at={t(241)} style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center" }}>
        <Glass style={{ padding: "10px 28px", borderRadius: 999 }}>
          <Say from={241} to={244} size={38} />
        </Glass>
      </Pop>
      {/* gift box */}
      <Appear at={t(239)} style={{ position: "absolute", left: 340, top: 760 }}>
        <div style={{ position: "relative", width: 400, height: 300 }}>
          <div style={{ position: "absolute", left: 20, top: 60, width: 360, height: 240, borderRadius: 26, background: "linear-gradient(160deg, #F9A8D4, #E11D74)", boxShadow: "0 24px 50px rgba(131,24,67,0.3)" }} />
          <div style={{ position: "absolute", left: 182, top: 60, width: 36, height: 240, background: "#FDE68A" }} />
          <div style={{ position: "absolute", left: 0, top: 10, width: 400, height: 70, borderRadius: 20, background: "linear-gradient(160deg, #FBCFE8, #F472B6)", transform: `translate(${lid * 160}px, ${-lid * 160}px) rotate(${lid * 28}deg)`, opacity: 1 - lid * 0.6 }}>
            <div style={{ position: "absolute", left: 182, top: 0, width: 36, height: 70, background: "#FDE68A" }} />
            <Gift size={70} color="#FDE68A" style={{ position: "absolute", left: 165, top: -62 }} />
          </div>
        </div>
      </Appear>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820 - rise * 330, display: "flex", justifyContent: "center", opacity: rise }}>
        <Glass style={{ padding: "26px 40px", borderRadius: 40, display: "flex", alignItems: "center", gap: 22, background: "rgba(255,255,255,0.96)" }} active={1}>
          <IconTile icon={MapPin} tint={PINK} size={84} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <Say from={245} to={248} size={32} align="left" />
            <Say from={249} to={252} size={58} align="left" hi={[251, 252]} />
          </div>
          <Sweep from={t(250)} to={t(250) + 1.2} />
        </Glass>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", gap: 18, opacity: rise }}>
        {[0, 1, 2, 3].map((i) => (
          <Pop key={i} at={t(254) + i * 0.12}>
            <div style={{ width: 70, height: 70, borderRadius: 999, background: "linear-gradient(160deg, #F472B6, #A21CAF)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 36, color: "white" }}>
              {"১২৩৪"[i]}
            </div>
          </Pop>
        ))}
      </div>
      <Talk lines={[[239, 244], [245, -1], [253, 255]]} who="apu" />
    </>
  );
};

// ---------- 10. the four steps on the real dashboard ----------

// Full-width panel showing the real capture (1164 px wide) at 920/1164 so its text stays readable.
const CAP_W = 920;
type Spt = [from: number, to: number, x: number, y: number, w: number, h: number];
// [time, scroll y] keyframes of the capture inside the panel (display px)
const PAN: [number, number][] = [
  [t(256), 0],
  [t(260), 0],
  [t(262), 1032],
  [t(283) - 0.4, 1032],
  [t(283), 260],
  [t(312), 260],
  [t(313), 1312],
  [t(320) - 0.4, 1312],
  [t(320), 519],
  [t(335), 519],
  [t(336), 1516],
  [t(346) - 0.4, 1516],
  [t(346), 766],
  [t(362), 766],
  [t(363), 1656],
  [t(366), 1656],
  [t(367), 1789],
];
// highlight rings in capture display px (before scroll)
const SPOTS: Spt[] = [
  [t(256), t(260), 14, 196, 890, 216],
  [t(262), t(283), 14, 1222, 890, 196],
  [t(283), t(312), 14, 398, 890, 310],
  [t(313), t(320), 14, 1505, 890, 204],
  [t(320), t(335), 14, 714, 890, 198],
  [t(336), t(346), 14, 1713, 890, 196],
  [t(346), t(363), 14, 930, 890, 262],
  [t(363), t(367), 14, 1855, 890, 170],
  [t(367), t(372), 14, 2252, 260, 92],
  [t(372), t(391), 14, 2018, 890, 196],
];

const usePanOf = (keys: [number, number][]) => {
  const { frame, f } = useTime();
  return interpolate(frame, keys.map(([s]) => f(s)), keys.map(([, y]) => y), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};

const DashPanel: React.FC<{ top: number; height: number; pan: [number, number][]; spots: Spt[] }> = ({ top, height, pan, spots }) => {
  const y = usePanOf(pan);
  const { frame, f } = useTime();
  return (
    <Glass style={{ position: "absolute", left: 70, top, width: CAP_W + 20, height, padding: 10, borderRadius: 40, background: "rgba(255,255,255,0.96)" }}>
      <div style={{ position: "relative", width: CAP_W, height: height - 20, borderRadius: 30, overflow: "hidden", background: "white" }}>
        <div style={{ position: "absolute", left: 0, top: -y, width: CAP_W }}>
          <Img src={shot("google-card")} style={{ width: CAP_W, display: "block" }} />
          {spots.map(([a, b, x, sy, w, h], i) => {
            const on = Math.min(interpolate(frame, [f(a), f(a) + 8], [0, 1], clamp), interpolate(frame, [f(b) - 6, f(b)], [1, 0], clamp));
            return on > 0 ? <Spot key={i} x={x} y={sy} w={w} h={h} on={on} /> : null;
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 40, background: "linear-gradient(rgba(255,255,255,0), rgba(255,255,255,0.9))" }} />
      </div>
    </Glass>
  );
};

const STEPS = [
  { a: 256, b: 259 },
  { a: 283, b: 289 },
  { a: 320, b: 323 },
  { a: 346, b: 351 },
];

const Steps: React.FC = () => {
  const { frame, f } = useTime();
  let k = 0;
  STEPS.forEach((s, i) => {
    if (frame >= f(t(s.a)) - 6) k = i;
  });
  const S = STEPS[k];
  return (
    <>
      <div key={k} style={{ position: "absolute", left: 70, top: 395, width: 940, display: "flex", alignItems: "center", gap: 22 }}>
        <Pop at={t(S.a)}>
          <div style={{ width: 92, height: 92, borderRadius: 999, background: "linear-gradient(160deg, #F472B6, #A21CAF)", boxShadow: "0 14px 30px rgba(162,28,175,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 54, color: "white" }}>
            {"১২৩৪"[k]}
          </div>
        </Pop>
        <Appear at={t(S.a + 2)} style={{ flex: 1 }}>
          <Say from={S.a + 2} to={S.b} size={50} align="left" hi={[S.b]} />
        </Appear>
      </div>
      <DashPanel top={510} height={610} pan={PAN} spots={SPOTS} />
      <Talk
        who="apu"
        lines={[
          [256, -1],
          [260, 265],
          [266, 268],
          [269, 282],
          [283, -1],
          [290, 295],
          [296, 311],
          [312, 319],
          [320, -1],
          [324, 334],
          [335, 345],
          [346, -1],
          [352, 362],
          [363, 371],
          [372, 380],
          [381, 390],
        ]}
      />
    </>
  );
};

const LatinChip: React.FC<{ text: string; size?: number }> = ({ text, size = 30 }) => (
  <span style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: size, color: INK, whiteSpace: "nowrap" }}>{text}</span>
);

// ---------- 11. "sounds scary" ----------

const SCARED_PAN: [number, number][] = [
  [t(391), 0],
  [t(409), 0],
  [t(410), 600],
  [t(412) + 0.2, 600],
  [t(413), 1060],
];
const OPEN_SPOTS: Spt[] = [
  [t(410), t(413), 30, 650, 210, 100],
  [t(413), t(416), 30, 1108, 210, 100],
];

const Scared: React.FC = () => {
  const { frame, f } = useTime();
  const calm = useProgress(t(397) - 0.2, t(398));
  const shiver = frame < f(t(397)) ? Math.sin(frame * 1.6) * 4 : 0;
  return (
    <>
      <div style={{ position: "absolute", left: 70, right: 70, top: 390, height: 300, display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", transform: `translateX(${shiver}px)` }}>
          <Appear at={t(391)}>
            <TalkingHead who="tania" size={230} mood={calm > 0.5 ? "happy" : "worried"} />
          </Appear>
          <div style={{ position: "absolute", right: 14, top: 24, opacity: 1 - calm }}>
            <svg width="40" height="56" viewBox="0 0 40 56">
              <path d="M20 2 C20 2 4 26 4 36 A16 16 0 0 0 36 36 C36 26 20 2 20 2 Z" fill="#93C5FD" />
            </svg>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "flex-start" }}>
          <Appear at={t(391)}>
            <Glass style={{ padding: "12px 26px", borderRadius: 999 }}>
              <LatinChip text="Search Console" size={40} />
            </Glass>
          </Appear>
          <Pop at={t(397)}>
            <div style={{ padding: "16px 34px", borderRadius: 999, background: "linear-gradient(90deg, #22C55E, #16A34A)", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 14px 30px rgba(22,163,74,0.3)" }}>
              <Check size={40} color="white" strokeWidth={3} />
              <Say from={397} to={399} size={44} style={{ filter: "brightness(0) invert(1)" }} />
            </div>
          </Pop>
        </div>
      </div>
      <Appear at={t(400)}>
        <DashPanel top={720} height={400} pan={SCARED_PAN} spots={OPEN_SPOTS} />
      </Appear>
      <Talk lines={[[391, 396], [397, -1], [400, 408], [409, 415]]} />
    </>
  );
};

// ---------- 12. honest: ranking takes time ----------

const Honest: React.FC = () => {
  const { frame, f } = useTime();
  const phase = frame >= f(t(458)) - 6 ? 5 : frame >= f(t(445)) - 6 ? 4 : frame >= f(t(435)) - 6 ? 3 : frame >= f(t(425)) - 6 ? 2 : frame >= f(t(423)) - 6 ? 1 : 0;
  const shuffle = useProgress(t(427), t(434));
  const weeks = useProgress(t(437), t(444), Easing.linear);
  const nope = frame >= f(t(423)) && frame < f(t(423)) + 16 ? Math.sin(frame * 1.8) * 14 : 0;
  return (
    <>
      <div key={phase} style={{ position: "absolute", left: 60, right: 60, top: 420, height: 690, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
        {phase <= 1 ? (
          <>
            <Appear at={t(416)}>
              <div style={{ position: "relative", transform: `translateX(${nope}px) rotate(${nope * 0.3}deg)`, opacity: phase === 1 ? 0.45 : 1 }}>
                <div style={{ width: 300, height: 300, borderRadius: 999, background: "linear-gradient(160deg, #FDE68A, #F59E0B)", boxShadow: "0 24px 60px rgba(245,158,11,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Trophy size={150} color="white" />
                </div>
                <div style={{ position: "absolute", right: -20, top: -10, width: 110, height: 110, borderRadius: 999, background: BRAND, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fonts.display, fontWeight: 800, fontSize: 66, color: "white" }}>১</div>
              </div>
            </Appear>
            {phase === 1 ? (
              <Pop at={t(423)}>
                <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 120, color: "#A21CAF" }}>
                  <Say from={423} to={424} size={110} hi={[423, 424]} />
                </div>
              </Pop>
            ) : null}
          </>
        ) : null}
        {phase === 2 ? (
          <Appear at={t(425)}>
            <Glass style={{ width: 760, padding: 26, borderRadius: 36, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontFamily: fonts.ui, fontWeight: 600, fontSize: 34, color: INK, textAlign: "center" }}>Google</div>
              {[0, 1, 2, 3].map((i) => {
                const order = [2, 0, 3, 1][i];
                const y = interpolate(shuffle, [0, 1], [i, order]) * 92 - i * 92;
                return (
                  <div key={i} style={{ transform: `translateY(${y}px)`, display: "flex", alignItems: "center", gap: 16, padding: "14px 18px", borderRadius: 20, background: i === 0 ? "#FCE7F3" : "#FFF7FA", height: 78, boxSizing: "border-box" }}>
                    <IconTile icon={Store} tint={i === 0 ? PINK : C.violet} size={48} />
                    {i === 0 ? <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: INK }}>তানিয়ার শপ</span> : <div style={{ width: 220, height: 10, borderRadius: 5, background: "#EADCE3" }} />}
                  </div>
                );
              })}
            </Glass>
          </Appear>
        ) : null}
        {phase === 3 ? (
          <Appear at={t(435)}>
            <Glass style={{ width: 760, padding: 30, borderRadius: 36, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <CalendarDays size={80} color={BRAND} />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[0, 1, 2, 3].map((r) => (
                  <div key={r} style={{ display: "flex", gap: 12 }}>
                    {Array.from({ length: 7 }).map((_, c) => {
                      const n = r * 7 + c;
                      const on = weeks * 28 > n;
                      return <div key={c} style={{ width: 64, height: 54, borderRadius: 12, background: on ? "linear-gradient(160deg, #F9A8D4, #E11D74)" : "#F6EEF2" }} />;
                    })}
                  </div>
                ))}
              </div>
              <Say from={437} to={444} size={40} hi={[438]} />
            </Glass>
          </Appear>
        ) : null}
        {phase === 4 ? (
          <>
            <Appear at={t(445)}>
              <div style={{ padding: "26px 40px", borderRadius: "40px 40px 40px 10px", background: "white", boxShadow: "0 18px 40px rgba(131,24,67,0.14)" }}>
                <Strike at={t(453)}>
                  <Say from={448} to={452} size={50} />
                </Strike>
              </div>
            </Appear>
            <Pop at={t(453)}>
              <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 999, background: "#FEE2E2", border: "3px solid #EF4444" }}>
                <ShieldAlert size={48} color="#DC2626" />
                <Say from={455} to={457} size={44} />
              </div>
            </Pop>
          </>
        ) : null}
        {phase === 5 ? (
          <>
            {[
              [460, 463, Check],
              [465, 467, Star],
            ].map(([a, b, Icon]) => (
              <Appear key={a as number} at={t(a as number)}>
                <Glass style={{ width: 760, padding: "26px 34px", borderRadius: 36, display: "flex", alignItems: "center", gap: 24 }} active={1}>
                  <IconTile icon={Icon as typeof Check} tint={(a as number) === 460 ? C.green : C.amber} size={86} />
                  <Say from={a as number} to={b as number} size={50} align="left" />
                </Glass>
              </Appear>
            ))}
          </>
        ) : null}
      </div>
      <Talk lines={[[416, 422], [423, -1], [425, 434], [435, -1], [445, 457], [458, -1]]} />
    </>
  );
};

// ---------- 13. end: the customer finds Tania ----------

const End: React.FC = () => {
  const pin = useProgress(t(468) - 0.4, t(469), Easing.out(Easing.back(1.6)));
  return (
    <>
      <Appear at={t(468) - 0.6} style={{ position: "absolute", left: 140, top: 400 }}>
        <SearchBar text="কেক মিরপুর" width={800} size={36} />
      </Appear>
      <Appear at={t(468) - 0.6} style={{ position: "absolute", left: 70, top: 520 }}>
        <Glass style={{ width: 940, height: 470, padding: 0, borderRadius: 40, overflow: "hidden" }}>
          <StreetMap w={940} h={640} />
          <div style={{ position: "absolute", left: 210, top: 250, width: 80, height: 80, borderRadius: 24, background: "white", boxShadow: "0 10px 24px rgba(131,24,67,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Home size={44} color={INK} />
          </div>
          <div style={{ position: "absolute", left: 420, top: 70 - pin * 20, transform: `scale(${0.4 + pin * 0.6})`, opacity: Math.min(1, pin * 2) }}>
            <Pin size={130}>
              <Avatar who="tania" size={76} mood="happy" />
            </Pin>
          </div>
          <Pop at={t(470)} style={{ position: "absolute", left: 570, top: 130 }}>
            <Glass style={{ padding: "12px 22px", borderRadius: 24, display: "flex", flexDirection: "column", gap: 8 }}>
              <span style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 34, color: INK }}>তানিয়ার শপ</span>
              <div style={{ display: "flex", gap: 4 }}>
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} size={26} color="#F59E0B" fill="#FCD34D" />
                ))}
              </div>
            </Glass>
          </Pop>
        </Glass>
      </Appear>
      <Appear at={t(473) + 0.7} style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
        <Glass style={{ padding: 10, borderRadius: 28, background: "rgba(255,255,255,0.97)" }}>
          <img src={LOGO} style={{ width: 90, height: 85, display: "block", mixBlendMode: "multiply" }} />
        </Glass>
        <div style={{ position: "relative", padding: "18px 44px", borderRadius: 999, background: "linear-gradient(90deg, #E11D74, #F472B6)", boxShadow: "0 18px 40px rgba(225,29,116,0.32)", overflow: "hidden", fontFamily: fonts.ui, fontWeight: 600, fontSize: 44, color: "white" }}>
          www.mishtio.com
          <Sweep from={t(473) + 1.2} to={t(473) + 2.4} />
        </div>
      </Appear>
      <Talk lines={[[468, 473]]} />
    </>
  );
};

// ---------- assembly ----------

const SCENES: [first: number, comp: React.FC][] = [
  [0, Hook],
  [22, Know],
  [41, Library],
  [63, SeoScene],
  [90, LocalScene],
  [137, WhyQ],
  [148, Benefits],
  [225, Doors],
  [239, Feature],
  [256, Steps],
  [391, Scared],
  [416, Honest],
  [468, End],
];
const PRE = 0.45;

const cues: Cue[] = [
  ...SCENES.slice(1).map(([i]): Cue => [W[i] - 0.5, "whoosh"]),
  ...[1, 2, 3, 4].map((i): Cue => [W[i], "tick"]),
  ...[6, 7, 8, 37, 39, 53, 68, 110, 154, 162, 178, 197, 201, 214, 218, 221, 225, 226, 254, 266, 274, 292, 298, 301, 327, 341, 361, 375, 397, 410].map((i): Cue => [W[i], "pop"]),
  [W[13], "stamp"],
  [W[74], "stamp"],
  [W[130], "ding"],
  [W[171], "ding"],
  [W[192], "ding"],
  [W[245], "ding"],
  [W[250], "ding"],
  [W[370], "ding"],
  [W[453], "stamp"],
  [W[470], "ding"],
];

export const Video27: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: VW, height: VH, zoom: 2, overflow: "hidden" }}>
          <VBackground />
          {SCENES.map(([first, Comp], i) => {
            const last = i === SCENES.length - 1;
            const from = Math.max(0, W[first] - PRE);
            const to = last ? TOTAL_SECONDS_27 + 1 : W[SCENES[i + 1][0]] - PRE + overlap;
            return (
              <SlideScene key={first} from={i === 0 ? 0 : from} to={to} first={i === 0} last={last}>
                <Comp />
              </SlideScene>
            );
          })}
          <Corner />
        </div>
        <Audio src={staticFile("voiceover-google-seo.mp3")} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
