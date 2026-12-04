// Mudarabah new investment rules explainer (2026-12-04 Alex Bell voice, four parts, ~9 min).
// Part 1: announcement, what changed, why, automation. Part 2: the six steps, the ৳50,000 example,
// unsold goods. Part 3: documents, the security-cheque note, other rules. Part 4: eight tips, summary.
// Spoken lines are ranges of transcript words (../v11/sayf.tsx); English words are shown in Bangla
// spelling (timeline DISPLAY). Extra on-screen copy (chapter names, the ledger, notes) is the client's
// own on-screen text from the script. Style: green glass (Mudarabah).
import React from "react";
import { Audio } from "@remotion/media";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Ban,
  BookOpen,
  Boxes,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  DoorOpen,
  Download,
  Eye,
  FileCheck2,
  FileSignature,
  FileText,
  FileX,
  FolderOpen,
  Handshake,
  Headphones,
  Landmark,
  Layers,
  Lock,
  MessageSquareWarning,
  PackageX,
  PenLine,
  PiggyBank,
  Route,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sprout,
  Stamp,
  Store,
  Truck,
  User,
  Users,
  Wallet,
  Warehouse,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { Appear, Background, CheckBadge, Float, Glass, GradPill, IconTile, LogoCard, LogoMark, PaletteProvider, Pill, Pop, useActive, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { design, fonts, greenPalette } from "../theme";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { C, Wash } from "../v11/ui";
import { LightSweep, SlideScene, T_OUT } from "../v24/transition";
import { audioDuration, DISPLAY, DUR, HAVE_AUDIO, O, START, tail, W, WORDS } from "./timeline";

const { t, Say } = makeSay(W, WORDS, DISPLAY);
const p1 = (i: number) => O[0] + i;
const p2 = (i: number) => O[1] + i;
const p3 = (i: number) => O[2] + i;
const p4 = (i: number) => O[3] + i;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GREEN: [string, string] = ["#86EFAC", "#16A34A"];
const INK = "#10251A";

// ---------- shared pieces ----------

const Txt: React.FC<{ size?: number; weight?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ size = 34, weight = 700, color = INK, style, children }) => (
  <div style={{ fontFamily: fonts.body, fontSize: size, fontWeight: weight, color, lineHeight: 1.3, ...style }}>{children}</div>
);

const Row: React.FC<{ a: number; b: number; icon?: LucideIcon; tint?: [string, string]; hi?: number[]; size?: number; style?: React.CSSProperties }> = ({ a, b, icon, tint = GREEN, hi, size = 40, style }) => (
  <Appear at={t(a)} style={{ display: "flex", alignItems: "center", gap: 20, ...style }}>
    {icon ? <IconTile icon={icon} tint={tint} size={72} /> : null}
    <Say from={a} to={b} hi={hi} size={size} align="left" />
  </Appear>
);

const Head: React.FC<{ a: number; b: number; hi?: number[]; size?: number; center?: boolean; top?: number }> = ({ a, b, hi, size = 60, center, top = 120 }) => (
  <Appear at={t(a)} style={{ position: "absolute", left: center ? 0 : 110, right: center ? 0 : 110, top, display: "flex", justifyContent: center ? "center" : "flex-start" }}>
    <Say from={a} to={b} hi={hi} size={size} align={center ? "center" : "left"} />
  </Appear>
);

// A card of the client's on-screen copy.
const Note: React.FC<{ at: number; tone?: "green" | "amber" | "rose"; icon?: LucideIcon; children: React.ReactNode; style?: React.CSSProperties; width?: number }> = ({ at, tone = "green", icon: I, children, style, width = 640 }) => {
  const c = tone === "amber" ? ["#FEF3C7", "#B45309"] : tone === "rose" ? ["#FFE4E6", "#BE123C"] : ["#DCFCE7", "#15803D"];
  return (
    <Appear at={at} style={style}>
      <div style={{ width, display: "flex", alignItems: "center", gap: 18, padding: "22px 28px", borderRadius: 28, background: c[0], border: `2px solid ${c[1]}55`, boxShadow: "0 14px 34px rgba(16,37,26,0.10)" }}>
        {I ? <I size={44} color={c[1]} strokeWidth={2.3} style={{ flexShrink: 0 }} /> : null}
        <Txt size={32} color={c[1]}>{children}</Txt>
      </div>
    </Appear>
  );
};

const Chapter: React.FC<{ n: string; name: string; at: number }> = ({ n, name, at }) => (
  <Appear at={at} rise={0} style={{ position: "absolute", left: 60, bottom: 40 }}>
    <Pill size={24}>
      {n}/১১ · {name}
    </Pill>
  </Appear>
);

const ExampleTag: React.FC<{ at: number }> = ({ at }) => (
  <Appear at={at} rise={0} style={{ position: "absolute", right: 60, top: 150 }}>
    <div style={{ padding: "10px 22px", borderRadius: 999, background: "#FDE68A", color: "#92400E", fontFamily: fonts.body, fontWeight: 800, fontSize: 26, boxShadow: "0 8px 20px rgba(146,64,14,0.15)" }}>উদাহরণ মাত্র</div>
  </Appear>
);

const Money: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 64, color = "#15803D" }) => (
  <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: size, color, lineHeight: 1.1 }}>{children}</div>
);

// A big icon card with a spoken caption.
const Tile: React.FC<{ a: number; b: number; icon: LucideIcon; tint?: [string, string]; w?: number; h?: number; size?: number }> = ({ a, b, icon, tint = GREEN, w = 360, h = 300, size = 38 }) => (
  <Appear at={t(a)}>
    <Glass style={{ width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, padding: 26 }}>
      <IconTile icon={icon} tint={tint} size={96} />
      <Say from={a} to={b} size={size} />
    </Glass>
  </Appear>
);

// ---------- part 1 ----------

const Intro: React.FC = () => (
  <>
    <Wash tone="green" />
    <Appear at={t(0)} style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center" }}>
      <LogoCard size={260} />
    </Appear>
    <Head a={0} b={1} center top={440} size={66} />
    <Appear at={t(2)} style={{ position: "absolute", left: 200, right: 200, top: 560, display: "flex", justifyContent: "center" }}>
      <Say from={2} to={15} hi={[2, 3, 4]} size={42} />
    </Appear>
    <Appear at={t(16)} style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
      <GradPill icon={AlertTriangle} size={40}>
        নতুন বিনিয়োগ ব্যবস্থা
      </GradPill>
    </Appear>
  </>
);

const AGENDA: { a: number; b: number; icon: LucideIcon; tint: [string, string] }[] = [
  { a: 29, b: 31, icon: Layers, tint: GREEN },
  { a: 32, b: 34, icon: Route, tint: C.teal },
  { a: 35, b: 38, icon: Wallet, tint: C.amber },
  { a: 39, b: 43, icon: FolderOpen, tint: C.sky },
  { a: 47, b: 51, icon: Sprout, tint: C.lime },
];

const Agenda: React.FC = () => (
  <>
    <Wash tone="teal" />
    <Head a={19} b={24} hi={[23, 24]} center top={140} size={64} />
    <Appear at={t(25)} style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center" }}>
      <Say from={25} to={28} size={40} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", gap: 26 }}>
      {AGENDA.map((x) => (
        <Tile key={x.a} {...x} w={318} h={300} size={32} />
      ))}
    </div>
  </>
);

const Change: React.FC = () => {
  const dim = useProgress(t(67) - 0.2, t(67) + 0.6);
  return (
    <>
      <Wash tone="green" />
      <Appear at={t(52)} style={{ position: "absolute", left: 120, top: 150, opacity: 1 - 0.5 * dim, filter: `grayscale(${0.3 + 0.7 * dim})`, transform: `scale(${1 - 0.05 * dim})` }}>
        <Glass style={{ width: 760, padding: "34px 40px" }}>
          <Txt size={30} color="#64748B">আগে</Txt>
          <Say from={52} to={66} hi={[56, 57]} size={40} align="left" />
        </Glass>
      </Appear>
      <Appear at={t(67)} style={{ position: "absolute", left: 1000, top: 150 }}>
        <Glass active={1} style={{ width: 800, padding: "34px 40px" }}>
          <Txt size={30} color="#15803D">এখন থেকে</Txt>
          <Say from={67} to={75} hi={[74]} size={44} align="left" />
        </Glass>
      </Appear>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
        {[
          { at: 78, icon: Wallet, label: "আপনার পুঁজি" },
          { at: 81, icon: Handshake, label: "আমাদের পরিশ্রম" },
          { at: 87, icon: Coins, label: "লাভ ভাগাভাগি" },
        ].map((x, i) => (
          <React.Fragment key={x.at}>
            {i > 0 ? (
              <Pop at={t(x.at)}>
                <Txt size={70} color="#16A34A">{i === 1 ? "+" : "="}</Txt>
              </Pop>
            ) : null}
            <Appear at={t(x.at)}>
              <Glass style={{ width: 360, height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
                <IconTile icon={x.icon} tint={i === 2 ? C.amber : GREEN} size={96} />
                <Txt size={36}>{x.label}</Txt>
              </Glass>
            </Appear>
          </React.Fragment>
        ))}
      </div>
      <Appear at={t(84)} style={{ position: "absolute", left: 0, right: 0, top: 870, display: "flex", justifyContent: "center" }}>
        <Say from={84} to={99} hi={[86, 87, 97]} size={36} />
      </Appear>
    </>
  );
};

const Old: React.FC = () => (
  <>
    <Wash tone="teal" />
    <Appear at={t(100)} style={{ position: "absolute", left: 140, top: 170 }}>
      <Float amp={6}>
        <IconTile icon={ShieldCheck} tint={GREEN} size={200} />
      </Float>
    </Appear>
    <div style={{ position: "absolute", left: 420, top: 160, width: 1300, display: "flex", flexDirection: "column", gap: 26 }}>
      <Appear at={t(100)}>
        <Say from={100} to={108} hi={[108]} size={44} align="left" />
      </Appear>
      <Appear at={t(109)}>
        <Say from={109} to={114} hi={[110, 111, 112, 113]} size={60} align="left" />
      </Appear>
      <Appear at={t(115)}>
        <Say from={115} to={120} size={40} align="left" />
      </Appear>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 40 }}>
      <Note at={t(109)} icon={CheckCircle2} width={680}>
        আগের চুক্তি: আগের নিয়মেই চলবে
      </Note>
      <Note at={t(121)} icon={BadgeCheck} width={680}>
        নতুন বিনিয়োগ: মুদারাবাহ নিয়মে
      </Note>
    </div>
  </>
);

const Why: React.FC = () => {
  const tilt = interpolate(useProgress(t(148), t(157)), [0, 1], [-14, 0]);
  return (
    <>
      <Wash tone="green" />
      <Head a={131} b={133} hi={[133]} size={66} />
      <div style={{ position: "absolute", left: 110, top: 250, display: "flex", gap: 24 }}>
        <Tile a={134} b={137} icon={Building2} w={300} h={230} size={30} />
        <Tile a={138} b={139} icon={Layers} tint={C.teal} w={300} h={230} size={30} />
        <Tile a={140} b={141} icon={Users} tint={C.sky} w={300} h={230} size={30} />
      </div>
      <Appear at={t(142)} style={{ position: "absolute", left: 110, top: 560, width: 980 }}>
        <Say from={142} to={157} hi={[155, 156]} size={40} align="left" />
      </Appear>
      <Appear at={t(142)} style={{ position: "absolute", left: 1260, top: 330 }}>
        <div style={{ position: "relative", width: 520, height: 420 }}>
          <div style={{ position: "absolute", left: 250, top: 120, width: 20, height: 280, borderRadius: 10, background: "#86EFAC" }} />
          <div style={{ position: "absolute", left: 40, top: 110, width: 440, height: 16, borderRadius: 8, background: "#16A34A", transform: `rotate(${tilt}deg)` }} />
          <div style={{ position: "absolute", left: 20, top: 140 + tilt * 3, width: 120, height: 70, borderRadius: "0 0 60px 60px", background: "#DCFCE7", border: "3px solid #16A34A" }} />
          <div style={{ position: "absolute", left: 380, top: 140 - tilt * 3, width: 120, height: 70, borderRadius: "0 0 60px 60px", background: "#DCFCE7", border: "3px solid #16A34A" }} />
          <div style={{ position: "absolute", left: 170, top: 390, width: 180, height: 20, borderRadius: 10, background: "#16A34A" }} />
        </div>
      </Appear>
    </>
  );
};

const Why2: React.FC = () => (
  <>
    <Wash tone="teal" />
    <div style={{ position: "absolute", left: 110, top: 150, width: 1700, display: "flex", flexDirection: "column", gap: 28 }}>
      <Appear at={t(158)}>
        <Say from={158} to={166} hi={[160, 161, 164]} size={52} align="left" />
      </Appear>
      <Appear at={t(167)}>
        <Say from={167} to={172} hi={[170, 171]} size={44} align="left" />
      </Appear>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      {["প্রকৃত বিক্রি", "প্রকৃত লাভ", "ন্যায্য ভাগ"].map((s, i) => (
        <React.Fragment key={s}>
          {i > 0 ? (
            <Pop at={t(167) + i * 0.5}>
              <ArrowRight size={54} color="#16A34A" />
            </Pop>
          ) : null}
          <Pop at={t(167) + i * 0.5}>
            <GradPill size={40}>{s}</GradPill>
          </Pop>
        </React.Fragment>
      ))}
    </div>
    <Row a={173} b={179} icon={BarChart3} hi={[177, 179]} size={44} style={{ position: "absolute", left: 110, top: 620 }} />
    <Note at={t(175)} tone="rose" icon={Ban} width={900} style={{ position: "absolute", left: 510, top: 820 }}>
      কোনো নির্দিষ্ট বা নিশ্চিত লাভের প্রতিশ্রুতি নেই
    </Note>
  </>
);

// A phone with a skeleton investor dashboard.
const DashPhone: React.FC<{ w?: number; children?: React.ReactNode; bars?: number }> = ({ w = 360, children, bars = 1 }) => (
  <Glass style={{ width: w, height: w * 1.95, padding: 12, borderRadius: w * 0.14, background: "rgba(255,255,255,0.95)" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "linear-gradient(180deg,#F0FDF4,#FFFFFF)", padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <LogoMark width={110} />
      </div>
      <div style={{ height: 120, borderRadius: 20, background: "linear-gradient(135deg,#16A34A,#0D9488)", padding: 18 }}>
        <div style={{ width: 90, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.6)" }} />
        <div style={{ width: 160, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.9)", marginTop: 16 }} />
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 150, padding: "0 6px" }}>
        {[0.4, 0.6, 0.5, 0.8, 0.7, 1].map((h, i) => (
          <div key={i} style={{ flex: 1, height: `${h * 100 * bars}%`, borderRadius: 8, background: i === 5 ? "#16A34A" : "#86EFAC" }} />
        ))}
      </div>
      {[0.9, 0.7, 0.8].map((x, i) => (
        <div key={i} style={{ height: 50, borderRadius: 14, background: "#ECFDF5", display: "flex", alignItems: "center", padding: "0 14px", gap: 10 }}>
          <div style={{ width: 26, height: 26, borderRadius: 8, background: "#BBF7D0" }} />
          <div style={{ width: `${x * 60}%`, height: 12, borderRadius: 6, background: "#A7F3D0" }} />
        </div>
      ))}
      {children}
    </div>
  </Glass>
);

const Auto: React.FC = () => {
  const { frame } = useTime();
  const icons: LucideIcon[] = [FileSignature, PenLine, BarChart3, Wallet];
  return (
    <>
      <Wash tone="green" />
      <div style={{ position: "absolute", left: 110, top: 180, width: 900, display: "flex", flexDirection: "column", gap: 34 }}>
        <Appear at={t(180)}>
          <Say from={180} to={188} hi={[185, 186, 187]} size={52} align="left" />
        </Appear>
        <Row a={189} b={193} icon={FileX} tint={C.rose} size={42} />
        <Row a={194} b={197} icon={DoorOpen} tint={C.amber} size={42} />
      </div>
      <Appear at={t(182)} style={{ position: "absolute", left: 1290, top: 110 }}>
        <div style={{ position: "relative" }}>
          <DashPhone w={380} />
          {icons.map((I, i) => {
            const a = frame / 60 + (i * Math.PI) / 2;
            return (
              <div key={i} style={{ position: "absolute", left: 190 - 45 + Math.cos(a) * 300, top: 370 - 45 + Math.sin(a) * 330 }}>
                <IconTile icon={I} tint={[GREEN, C.teal, C.sky, C.amber][i]} size={90} />
              </div>
            );
          })}
        </div>
      </Appear>
    </>
  );
};

const Sign: React.FC = () => {
  const draw = useProgress(t(210), t(212) + 0.4);
  return (
    <>
      <Wash tone="teal" />
      <div style={{ position: "absolute", left: 110, top: 160, width: 950, display: "flex", flexDirection: "column", gap: 30 }}>
        <Row a={198} b={205} icon={FileSignature} size={42} hi={[204, 205]} />
        <Row a={206} b={212} icon={PenLine} tint={C.teal} size={42} hi={[210, 211]} />
        <Row a={213} b={221} icon={FileCheck2} tint={C.sky} size={40} hi={[218]} />
        <Row a={222} b={228} icon={Download} tint={C.amber} size={40} hi={[226]} />
      </div>
      <Appear at={t(201)} style={{ position: "absolute", left: 1180, top: 130 }}>
        <Glass style={{ width: 600, height: 780, padding: 46, background: "rgba(255,255,255,0.96)" }}>
          <Txt size={40} weight={800}>চুক্তিপত্র</Txt>
          <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 18 }}>
            {[1, 0.92, 0.96, 0.8, 0.94, 0.7, 0.88, 0.6].map((x, i) => (
              <div key={i} style={{ width: `${x * 100}%`, height: 14, borderRadius: 7, background: "#E2E8F0" }} />
            ))}
          </div>
          <svg width={420} height={140} style={{ position: "absolute", left: 60, top: 520 }}>
            <path d="M10 90 C 60 20, 90 130, 140 70 S 220 20, 260 90 S 340 120, 400 50" fill="none" stroke="#15803D" strokeWidth={6} strokeLinecap="round" strokeDasharray={700} strokeDashoffset={700 * (1 - draw)} />
          </svg>
          <div style={{ position: "absolute", left: 60, right: 60, top: 660, height: 3, background: "#CBD5E1" }} />
          <Pop at={t(212)} style={{ position: "absolute", right: 40, top: 40 }}>
            <CheckBadge size={90} />
          </Pop>
        </Glass>
      </Appear>
    </>
  );
};

const Live: React.FC = () => {
  const grow = useProgress(t(229), t(240));
  return (
    <>
      <Wash tone="green" />
      <div style={{ position: "absolute", left: 110, top: 200, width: 950, display: "flex", flexDirection: "column", gap: 34 }}>
        <Row a={229} b={237} icon={BarChart3} size={46} hi={[235]} />
        <Row a={238} b={248} icon={Eye} tint={C.teal} size={42} hi={[246, 247]} />
      </div>
      <Appear at={t(229)} style={{ position: "absolute", left: 1300, top: 110 }}>
        <DashPhone w={380} bars={0.2 + 0.8 * grow} />
      </Appear>
      <Pop at={t(231)} style={{ position: "absolute", left: 1180, top: 300 }}>
        <Pill icon={ShoppingBag} size={30}>বিক্রি</Pill>
      </Pop>
      <Pop at={t(242)} style={{ position: "absolute", left: 1180, top: 420 }}>
        <Pill icon={Coins} size={30}>লাভ</Pill>
      </Pop>
    </>
  );
};

const Settle: React.FC = () => {
  const bar = useProgress(t(249), t(253));
  return (
    <>
      <Wash tone="teal" />
      <div style={{ position: "absolute", left: 110, top: 150, width: 1700 }}>
        <Appear at={t(249)}>
          <Say from={249} to={253} hi={[250, 252]} size={48} align="left" />
        </Appear>
      </div>
      <Appear at={t(249)} style={{ position: "absolute", left: 110, top: 270 }}>
        <Glass style={{ width: 900, padding: "30px 36px" }}>
          <div style={{ height: 30, borderRadius: 15, background: "#DCFCE7", overflow: "hidden" }}>
            <div style={{ width: `${bar * 100}%`, height: "100%", background: "linear-gradient(90deg,#16A34A,#0D9488)" }} />
          </div>
          <Pop at={t(253)} style={{ marginTop: 20 }}>
            <GradPill icon={CheckCircle2} size={30}>সেটেলমেন্ট সম্পন্ন</GradPill>
          </Pop>
        </Glass>
      </Appear>
      <Appear at={t(254)} style={{ position: "absolute", left: 1100, top: 260 }}>
        <Glass active={0.6} style={{ width: 700, padding: "30px 36px", display: "flex", alignItems: "center", gap: 24 }}>
          <IconTile icon={PiggyBank} tint={GREEN} size={96} />
          <Say from={254} to={262} hi={[256, 258, 260]} size={38} align="left" />
        </Glass>
      </Appear>
      <Appear at={t(263)} style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
        <Glass style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: 20 }}>
          <IconTile icon={Wallet} tint={C.amber} size={84} />
          <Say from={263} to={267} hi={[265, 266]} size={40} />
        </Glass>
        <Txt size={40} color="#64748B">অথবা</Txt>
        <Glass style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: 20 }}>
          <IconTile icon={Sprout} tint={GREEN} size={84} />
          <Say from={269} to={273} hi={[270, 272]} size={40} />
        </Glass>
      </Appear>
    </>
  );
};

// ---------- part 2 ----------

const STEPS: { a: number; b: number; c: number; d: number; icon: LucideIcon; tag: string }[] = [
  { a: p2(5), b: p2(9), c: p2(10), d: p2(33), icon: Layers, tag: "প্রজেক্ট" },
  { a: p2(34), b: p2(39), c: p2(40), d: p2(62), icon: FileSignature, tag: "~১৫ দিন" },
  { a: p2(63), b: p2(65), c: p2(66), d: p2(77), icon: Store, tag: "বিক্রি" },
  { a: p2(78), b: p2(80), c: p2(81), d: p2(95), icon: CalendarClock, tag: "৪ + ১ মাস" },
  { a: p2(96), b: p2(98), c: p2(99), d: p2(119), icon: BadgeCheck, tag: "৭ কর্মদিবস" },
  { a: p2(120), b: p2(123), c: p2(124), d: p2(131), icon: Wallet, tag: "৭ কর্মদিবস" },
];

const Steps: React.FC = () => {
  const { frame, f } = useTime();
  const now = frame;
  const cur = STEPS.reduce((acc, s, i) => (now >= f(t(s.a)) - 6 ? i : acc), -1);
  return (
    <>
      <Wash tone="green" />
      <Head a={p2(0)} b={p2(4)} hi={[p2(3), p2(4)]} size={60} />
      <div style={{ position: "absolute", left: 160, right: 160, top: 330, height: 6, borderRadius: 3, background: "#BBF7D0" }} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 250, display: "flex", justifyContent: "space-between" }}>
        {STEPS.map((s, i) => {
          const on = i <= cur;
          const active = i === cur;
          return (
            <Appear key={i} at={t(s.a)} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 250, gap: 12 }}>
              <div style={{ transform: `scale(${active ? 1.12 : 0.9})`, opacity: on ? 1 : 0.5 }}>
                <IconTile icon={s.icon} tint={active ? GREEN : C.teal} size={130} />
              </div>
              <Txt size={26} color="#15803D">ধাপ {"১২৩৪৫৬"[i]}</Txt>
              <Txt size={26} weight={600} color="#475569">{s.tag}</Txt>
            </Appear>
          );
        })}
      </div>
      {STEPS.map((s, i) =>
        i === cur ? (
          <Appear key={i} at={t(s.a)} style={{ position: "absolute", left: 210, right: 210, top: 600 }}>
            <Glass active={0.5} style={{ padding: "34px 44px", display: "flex", flexDirection: "column", gap: 16 }}>
              <Say from={s.a} to={s.b} size={46} align="left" />
              <Say from={s.c} to={s.d} size={34} align="left" />
            </Glass>
          </Appear>
        ) : null,
      )}
    </>
  );
};

const ExIntro: React.FC = () => (
  <>
    <Wash tone="amber" />
    <ExampleTag at={t(p2(132))} />
    <Head a={p2(132)} b={p2(136)} hi={[p2(134)]} center top={220} size={66} />
    <Appear at={t(p2(137))} style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center" }}>
      <Say from={p2(137)} to={p2(142)} size={42} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", gap: 30 }}>
      <Tile a={p2(143)} b={p2(147)} icon={BarChart3} w={420} h={260} size={34} />
      <Tile a={p2(148)} b={p2(150)} icon={Scale} tint={C.amber} w={420} h={260} size={34} />
      <Tile a={p2(151)} b={p2(154)} icon={AlertTriangle} tint={C.rose} w={420} h={260} size={34} />
    </div>
  </>
);

const Rahim: React.FC<{ size?: number }> = ({ size = 150 }) => (
  <div style={{ width: size, height: size, borderRadius: 999, background: "linear-gradient(160deg,#BBF7D0,#16A34A)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 34px rgba(22,163,74,0.3)" }}>
    <User size={size * 0.55} color="white" strokeWidth={2.2} />
  </div>
);

const RahimScene: React.FC = () => (
  <>
    <Wash tone="green" />
    <ExampleTag at={t(p2(155))} />
    <Appear at={t(p2(155))} style={{ position: "absolute", left: 160, top: 220, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <Rahim size={200} />
      <Txt size={36}>রহিম সাহেব</Txt>
    </Appear>
    <div style={{ position: "absolute", left: 500, top: 230, width: 1300 }}>
      <Appear at={t(p2(155))}>
        <Say from={p2(155)} to={p2(169)} hi={[p2(160), p2(161), p2(162)]} size={42} align="left" />
      </Appear>
    </div>
    <div style={{ position: "absolute", left: 500, top: 460, display: "flex", alignItems: "center", gap: 36 }}>
      <Appear at={t(p2(160))}>
        <Glass style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: 20 }}>
          <IconTile icon={Wallet} tint={GREEN} size={84} />
          <Money>৳৫০,০০০</Money>
        </Glass>
      </Appear>
      <Pop at={t(p2(165))}>
        <ArrowRight size={64} color="#16A34A" />
      </Pop>
      <Appear at={t(p2(165))}>
        <IconTile icon={Boxes} tint={C.amber} size={150} />
      </Appear>
      <Pop at={t(p2(170))}>
        <ArrowRight size={64} color="#16A34A" />
      </Pop>
      <Appear at={t(p2(176))}>
        <Glass active={0.7} style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: 20 }}>
          <IconTile icon={ShoppingBag} tint={C.teal} size={84} />
          <Money>৳৭০,০০০</Money>
        </Glass>
      </Appear>
    </div>
    <Appear at={t(p2(170))} style={{ position: "absolute", left: 500, top: 720, width: 1300 }}>
      <Say from={p2(170)} to={p2(180)} hi={[p2(178), p2(179)]} size={42} align="left" />
    </Appear>
  </>
);

const LEDGER: { at: number; label: string; v: string; kind?: "minus" | "sum" | "total" }[] = [
  { at: p2(181), label: "মোট বিক্রি", v: "৳৭০,০০০" },
  { at: p2(184), label: "বাদ: পণ্যের ক্রয়মূল্য (মূলধন)", v: "− ৳৫০,০০০", kind: "minus" },
  { at: p2(192), label: "মোট লাভ", v: "৳২০,০০০", kind: "sum" },
  { at: p2(198), label: "বাদ: ব্যবসার খরচ (পরিবহন, প্যাকেজিং ইত্যাদি)", v: "− ৳৮,০০০", kind: "minus" },
  { at: p2(209), label: "নিট লাভ", v: "৳১২,০০০", kind: "total" },
];

const Ledger: React.FC = () => (
  <>
    <Wash tone="teal" />
    <ExampleTag at={t(p2(181))} />
    <Appear at={t(p2(181))} style={{ position: "absolute", left: 300, top: 120 }}>
      <Glass style={{ width: 1320, padding: "36px 50px", background: "rgba(255,255,255,0.95)" }}>
        {LEDGER.map((r) => (
          <Appear key={r.at} at={t(r.at)} rise={20}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 10px", borderTop: r.kind === "sum" || r.kind === "total" ? "3px solid #16A34A" : "1px solid #E2E8F0", background: r.kind === "total" ? "#DCFCE7" : undefined, borderRadius: r.kind === "total" ? 18 : 0 }}>
              <Txt size={r.kind === "total" ? 44 : 36} weight={r.kind ? 800 : 600} color={r.kind === "minus" ? "#B91C1C" : INK}>{r.label}</Txt>
              <Money size={r.kind === "total" ? 64 : 48} color={r.kind === "minus" ? "#B91C1C" : "#15803D"}>{r.v}</Money>
            </div>
          </Appear>
        ))}
      </Glass>
    </Appear>
    <Appear at={t(p2(214))} style={{ position: "absolute", left: 200, right: 200, top: 850, display: "flex", justifyContent: "center" }}>
      <Say from={p2(214)} to={p2(231)} hi={[p2(217), p2(218)]} size={34} />
    </Appear>
  </>
);

const Split: React.FC = () => {
  const s = useProgress(t(p2(235)), t(p2(237)));
  return (
    <>
      <Wash tone="green" />
      <ExampleTag at={t(p2(232))} />
      <Head a={p2(232)} b={p2(236)} hi={[p2(235), p2(236)]} center top={120} size={52} />
      <div style={{ position: "absolute", left: 960 - 130, top: 250 }}>
        <div style={{ position: "relative", width: 260, height: 260 }}>
          {[0, 1].map((h) => (
            <div key={h} style={{ position: "absolute", left: h ? 130 : 0, top: 0, width: 130, height: 260, overflow: "hidden", opacity: 1 - s, transform: `translateX(${(h ? 1 : -1) * s * 280}px)` }}>
              <div style={{ position: "absolute", left: h ? -130 : 0, width: 260, height: 260, borderRadius: 999, background: "radial-gradient(circle at 35% 30%,#FDE68A,#F59E0B)", boxShadow: "0 18px 40px rgba(245,158,11,0.35)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Money size={52} color="#7C2D12">৳১২,০০০</Money>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 220, right: 220, top: 560, display: "flex", justifyContent: "space-between" }}>
        <Appear at={t(p2(237))}>
          <Glass active={0.8} style={{ width: 600, padding: "28px 36px" }}>
            <Txt size={32} color="#15803D">বিনিয়োগকারীর অংশ (৫০%)</Txt>
            <Money>৳৬,০০০</Money>
          </Glass>
        </Appear>
        <Appear at={t(p2(242))}>
          <Glass style={{ width: 600, padding: "28px 36px" }}>
            <Txt size={32} color="#475569">কোম্পানির অংশ (৫০%)</Txt>
            <Money color="#0F766E">৳৬,০০০</Money>
          </Glass>
        </Appear>
      </div>
      <Appear at={t(p2(248))} style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", alignItems: "center", gap: 26 }}>
        <Rahim size={90} />
        <Txt size={40}>৳৫০,০০০ + ৳৬,০০০ =</Txt>
        <Pop at={t(p2(261))}>
          <GradPill size={46}>৳৫৬,০০০</GradPill>
        </Pop>
      </Appear>
    </>
  );
};

const Unsold: React.FC = () => {
  const months = Math.floor(interpolate(useProgress(t(p2(265)), t(p2(271))), [0, 1], [0, 5]));
  const lift = useProgress(t(p2(276)), t(p2(280)));
  return (
    <>
      <Wash tone="amber" />
      <div style={{ position: "absolute", left: 110, top: 150, width: 900, display: "flex", flexDirection: "column", gap: 28 }}>
        <Appear at={t(p2(265))}>
          <Say from={p2(265)} to={p2(280)} hi={[p2(274), p2(276), p2(279)]} size={42} align="left" />
        </Appear>
        <Appear at={t(p2(281))}>
          <Say from={p2(281)} to={p2(290)} hi={[p2(283), p2(284), p2(286), p2(289), p2(290)]} size={40} align="left" />
        </Appear>
        <Appear at={t(p2(291))}>
          <Say from={p2(291)} to={p2(296)} size={36} align="left" />
        </Appear>
      </div>
      <Appear at={t(p2(265))} style={{ position: "absolute", left: 1150, top: 150, display: "flex", gap: 12 }}>
        {[0, 1, 2, 3, 4].map((m) => (
          <div key={m} style={{ width: 110, height: 110, borderRadius: 22, background: m < months ? (m === 4 ? "#FDE68A" : "#16A34A") : "rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 18px rgba(0,0,0,0.08)" }}>
            <Calendar size={50} color={m < months ? "white" : "#94A3B8"} />
          </div>
        ))}
      </Appear>
      <Appear at={t(p2(272))} style={{ position: "absolute", left: 1200, top: 380 }}>
        <div style={{ width: 520, height: 300, borderBottom: "10px solid #A16207", position: "relative" }}>
          {[0, 1, 2].map((b) => (
            <div key={b} style={{ position: "absolute", left: 60 + b * 150, bottom: 0, transform: `translateY(${-lift * 240}px)`, opacity: 1 - lift * 0.2 }}>
              <IconTile icon={Boxes} tint={C.amber} size={120} />
            </div>
          ))}
        </div>
      </Appear>
      <Pop at={t(p2(276))} style={{ position: "absolute", left: 1290, top: 720 }}>
        <Pill icon={Building2} size={34}>কোম্পানি কিনে নেয়</Pill>
      </Pop>
    </>
  );
};

const Unsold2: React.FC = () => (
  <>
    <Wash tone="green" />
    <ExampleTag at={t(p2(297))} />
    <Appear at={t(p2(297))} style={{ position: "absolute", left: 110, top: 150, width: 1500 }}>
      <Say from={p2(297)} to={p2(311)} hi={[p2(309), p2(310)]} size={44} align="left" />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
      <Appear at={t(p2(309))}>
        <Glass style={{ padding: "30px 44px" }}>
          <Txt size={30} color="#475569">গড় পাইকারি মূল্য</Txt>
          <Money>৳৭,০০০</Money>
        </Glass>
      </Appear>
      <Pop at={t(p2(316))}>
        <Txt size={64} color="#16A34A">× ৯০%</Txt>
      </Pop>
      <Pop at={t(p2(319))}>
        <Txt size={64} color="#16A34A">=</Txt>
      </Pop>
      <Appear at={t(p2(319))}>
        <Glass active={0.8} style={{ padding: "30px 44px" }}>
          <Txt size={30} color="#15803D">কোম্পানি কিনবে</Txt>
          <Money>৳৬,৩০০</Money>
        </Glass>
      </Appear>
    </div>
    <Row a={p2(324)} b={p2(330)} icon={BarChart3} hi={[p2(327), p2(328)]} size={42} style={{ position: "absolute", left: 420, top: 700 }} />
    <Note at={t(p2(283))} tone="amber" icon={Building2} width={1100} style={{ position: "absolute", left: 410, top: 860 }}>
      অবিক্রিত পণ্য = কোম্পানি কিনে নেয় (শেষ ৩০ দিনের গড় পাইকারি দামের ৯০%)
    </Note>
  </>
);

// ---------- part 3 ----------

const DOCS: { a: number; b: number; icon: LucideIcon; extra?: boolean }[] = [
  { a: p3(9), b: p3(14), icon: FileSignature },
  { a: p3(15), b: p3(20), icon: FileText },
  { a: p3(21), b: p3(26), icon: FileCheck2 },
  { a: p3(27), b: p3(32), icon: Building2 },
  { a: p3(52), b: p3(57), icon: Stamp, extra: true },
  { a: p3(58), b: p3(60), icon: Landmark, extra: true },
];

const Docs: React.FC = () => (
  <>
    <Wash tone="teal" />
    <Head a={p3(0)} b={p3(8)} hi={[p3(0), p3(7)]} size={50} top={110} />
    <div style={{ position: "absolute", left: 110, top: 240, display: "grid", gridTemplateColumns: "repeat(2, 520px)", gap: 22 }}>
      {DOCS.slice(0, 4).map((d) => (
        <Appear key={d.a} at={t(d.a)}>
          <Glass style={{ padding: "22px 26px", display: "flex", alignItems: "center", gap: 18 }}>
            <IconTile icon={d.icon} tint={GREEN} size={72} />
            <Say from={d.a} to={d.b} size={32} align="left" />
          </Glass>
        </Appear>
      ))}
    </div>
    <Appear at={t(p3(33))} style={{ position: "absolute", left: 1220, top: 230, bottom: 120, width: 6, borderRadius: 3, background: "#16A34A" }}>
      <span />
    </Appear>
    <Appear at={t(p3(33))} style={{ position: "absolute", left: 1270, top: 230, width: 560 }}>
      <Txt size={30} color="#15803D">মোট বিনিয়োগ ৳৫০,০০০-এর বেশি (সব প্রজেক্ট মিলিয়ে)</Txt>
    </Appear>
    <div style={{ position: "absolute", left: 1270, top: 360, display: "flex", flexDirection: "column", gap: 22 }}>
      {DOCS.slice(4).map((d) => (
        <Appear key={d.a} at={t(d.a)}>
          <Glass active={0.6} style={{ width: 540, padding: "22px 26px", display: "flex", alignItems: "center", gap: 18 }}>
            <IconTile icon={d.icon} tint={C.amber} size={72} />
            <Say from={d.a} to={d.b} size={32} align="left" />
          </Glass>
        </Appear>
      ))}
    </div>
    <Appear at={t(p3(33))} style={{ position: "absolute", left: 110, top: 840, width: 1060 }}>
      <Say from={p3(33)} to={p3(51)} hi={[p3(37), p3(42), p3(43)]} size={32} align="left" />
    </Appear>
  </>
);

const Cheque: React.FC = () => (
  <>
    <Wash tone="amber" />
    <Appear at={t(p3(61))} style={{ position: "absolute", left: 110, top: 150 }}>
      <Say from={p3(61)} to={p3(65)} size={44} align="left" />
    </Appear>
    <Appear at={t(p3(66))} style={{ position: "absolute", left: 110, top: 260, width: 1700 }}>
      <Say from={p3(66)} to={p3(72)} hi={[p3(68), p3(70), p3(71), p3(72)]} size={70} align="left" />
    </Appear>
    <Appear at={t(p3(66))} style={{ position: "absolute", left: 110, top: 440 }}>
      <Glass style={{ width: 640, height: 300, padding: 34, background: "rgba(255,255,255,0.96)" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Txt size={34} weight={800}>নিরাপত্তা চেক</Txt>
          <Landmark size={50} color="#15803D" />
        </div>
        {[0.9, 0.6, 0.75].map((x, i) => (
          <div key={i} style={{ marginTop: 26, width: `${x * 100}%`, height: 12, borderRadius: 6, background: "#E2E8F0" }} />
        ))}
      </Glass>
    </Appear>
    <Note at={t(p3(73))} tone="amber" icon={AlertTriangle} width={980} style={{ position: "absolute", left: 830, top: 460 }}>
      নিরাপত্তা চেক মূলধন বা লাভের গ্যারান্টি নয়। শুধু প্রমাণিত অবহেলা, খেয়ানত বা চুক্তিভঙ্গে প্রযোজ্য।
    </Note>
    <Appear at={t(p3(83))} style={{ position: "absolute", left: 110, top: 820, width: 1700 }}>
      <Say from={p3(83)} to={p3(90)} hi={[p3(87), p3(88)]} size={40} align="left" />
    </Appear>
  </>
);

const DocDots: React.FC<{ n: number; at: number }> = ({ n, at }) => (
  <div style={{ display: "flex", gap: 10 }}>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Pop key={i} at={at} delay={i * 3}>
        <div style={{ width: 54, height: 66, borderRadius: 10, background: i < n ? (i < 4 ? "#16A34A" : "#F59E0B") : "#E2E8F0", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <FileText size={30} color="white" />
        </div>
      </Pop>
    ))}
  </div>
);

const RDocs: React.FC = () => (
  <>
    <Wash tone="green" />
    <ExampleTag at={t(p3(91))} />
    <div style={{ position: "absolute", left: 140, right: 140, top: 180, display: "flex", justifyContent: "space-between" }}>
      <Appear at={t(p3(91))}>
        <Glass style={{ width: 760, padding: "34px 40px", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Rahim size={110} />
            <div>
              <Txt size={34}>রহিম সাহেব</Txt>
              <Money size={52}>মোট ৳৫০,০০০</Money>
            </div>
          </div>
          <Say from={p3(91)} to={p3(106)} hi={[p3(104), p3(105)]} size={34} align="left" />
          <DocDots n={4} at={t(p3(103))} />
        </Glass>
      </Appear>
      <Appear at={t(p3(107))}>
        <Glass active={0.6} style={{ width: 760, padding: "34px 40px", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Pill size={30}>৳৩০,০০০</Pill>
            <Txt size={44}>+</Txt>
            <Pill size={30}>৳৩০,০০০</Pill>
            <Pop at={t(p3(120))}>
              <Money size={52}>= ৳৬০,০০০</Money>
            </Pop>
          </div>
          <Say from={p3(107)} to={p3(130)} hi={[p3(122), p3(130)]} size={34} align="left" />
          <DocDots n={6} at={t(p3(129))} />
        </Glass>
      </Appear>
    </div>
  </>
);

const RuleCard: React.FC<{ a: number; b: number; icon: LucideIcon; tint?: [string, string]; title: string; w?: number }> = ({ a, b, icon, tint = GREEN, title, w = 540 }) => (
  <Appear at={t(a)}>
    <Glass style={{ width: w, minHeight: 300, padding: "28px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <IconTile icon={icon} tint={tint} size={72} />
        <Txt size={32} color="#15803D">{title}</Txt>
      </div>
      <Say from={a} to={b} size={32} align="left" />
    </Glass>
  </Appear>
);

const Rules1: React.FC = () => (
  <>
    <Wash tone="teal" />
    <Head a={p3(131)} b={p3(135)} hi={[p3(134), p3(135)]} size={56} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 320, display: "flex", justifyContent: "center", gap: 30 }}>
      <RuleCard a={p3(136)} b={p3(148)} icon={Clock} title="লাভ কখন তোলা যায়" />
      <RuleCard a={p3(149)} b={p3(164)} icon={DoorOpen} tint={C.amber} title="মাঝপথে বের হওয়া" />
      <RuleCard a={p3(165)} b={p3(171)} icon={PackageX} tint={C.sky} title="নষ্ট পণ্য" />
    </div>
  </>
);

const Rules2: React.FC = () => (
  <>
    <Wash tone="green" />
    <Appear at={t(p3(172))} style={{ position: "absolute", left: 110, top: 130 }}>
      <Glass style={{ width: 1700, padding: "30px 40px", display: "flex", gap: 30 }}>
        <IconTile icon={Scale} tint={C.indigo} size={100} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Txt size={32} color="#15803D">লোকসান হলে</Txt>
          <Say from={p3(172)} to={p3(193)} hi={[p3(181), p3(182), p3(183)]} size={34} align="left" />
          <Appear at={t(p3(194))}>
            <Say from={p3(194)} to={p3(205)} hi={[p3(204), p3(205)]} size={34} align="left" />
          </Appear>
        </div>
      </Glass>
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 40 }}>
      <RuleCard a={p3(206)} b={p3(211)} icon={Wallet} tint={C.amber} title="সর্বনিম্ন উত্তোলন" w={760} />
      <RuleCard a={p3(212)} b={p3(221)} icon={Headphones} tint={C.sky} title="অভিযোগ বা প্রশ্ন" w={760} />
    </div>
  </>
);

// ---------- part 4: tips ----------

const TipsIntro: React.FC = () => (
  <>
    <Wash tone="green" />
    <Appear at={t(p4(0))} style={{ position: "absolute", left: 0, right: 0, top: 160, display: "flex", justifyContent: "center" }}>
      <Glass style={{ width: 760, height: 520, padding: 50, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, background: "linear-gradient(160deg,#F0FDF4,#FFFFFF)" }}>
        <IconTile icon={BookOpen} tint={GREEN} size={140} />
        <Txt size={52} weight={800}>স্মার্ট বিনিয়োগের ৮টি টিপস</Txt>
      </Glass>
    </Appear>
    <Appear at={t(p4(0))} style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center" }}>
      <Say from={p4(0)} to={p4(13)} hi={[p4(5), p4(12)]} size={40} />
    </Appear>
  </>
);

type TipProps = { n: string; a: number; b: number; c: number; d: number; tag?: string; art: React.ReactNode; tone?: "green" | "teal" | "amber" | "rose" | "blue" };
const Tip: React.FC<TipProps> = ({ n, a, b, c, d, tag, art, tone = "green" }) => (
  <>
    <Wash tone={tone} />
    <Appear at={t(a)} style={{ position: "absolute", left: 110, top: 130, display: "flex", alignItems: "center", gap: 26 }}>
      <div style={{ width: 120, height: 120, borderRadius: 34, background: "linear-gradient(160deg,#4ADE80,#15803D)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 34px rgba(21,128,61,0.3)" }}>
        <Txt size={70} weight={800} color="white">{n}</Txt>
      </div>
      <div style={{ width: 1500 }}>
        <Say from={a} to={b} size={56} align="left" />
      </div>
    </Appear>
    <Appear at={t(c)} style={{ position: "absolute", left: 110, top: 330, width: 900 }}>
      <Say from={c} to={d} size={36} align="left" />
    </Appear>
    <div style={{ position: "absolute", left: 1080, top: 300, width: 740, height: 560, display: "flex", alignItems: "center", justifyContent: "center" }}>{art}</div>
    {tag ? (
      <Appear at={t(b)} style={{ position: "absolute", left: 110, bottom: 120 }}>
        <GradPill size={34}>{tag}</GradPill>
      </Appear>
    ) : null}
  </>
);

const Art1: React.FC = () => {
  const g = useProgress(t(p4(28)), t(p4(55)));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
      {[0.5, 0.8, 1.1].map((s, i) => (
        <div key={i} style={{ transform: `scale(${0.4 + Math.min(1, g * 1.4 - i * 0.3) * s})`, opacity: Math.max(0.2, Math.min(1, g * 2 - i * 0.4)) }}>
          <IconTile icon={Sprout} tint={GREEN} size={150} />
        </div>
      ))}
    </div>
  );
};

const Art2: React.FC = () => {
  const k = useProgress(t(p4(92)), t(p4(107)));
  const parts = [20, 15, 15];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 660 }}>
      <div style={{ display: "flex", height: 90, borderRadius: 24, overflow: "hidden", boxShadow: "0 12px 28px rgba(0,0,0,0.1)" }}>
        {parts.map((p, i) => (
          <div key={i} style={{ width: `${interpolate(k, [0, 1], [i === 0 ? 100 : 0, (p / 50) * 100])}%`, background: ["#16A34A", "#0D9488", "#65A30D"][i], display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <Txt size={34} color="white">{k > 0.5 ? `৳${"০১২৩৪৫৬৭৮৯"[Math.floor(p / 10)]}${"০১২৩৪৫৬৭৮৯"[p % 10]},০০০` : i === 0 ? "৳৫০,০০০" : ""}</Txt>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-around" }}>
        {["প্রজেক্ট ক", "প্রজেক্ট খ", "প্রজেক্ট গ"].map((s) => (
          <Txt key={s} size={30} color="#475569">{s}</Txt>
        ))}
      </div>
    </div>
  );
};

const Art3: React.FC = () => (
  <div style={{ display: "flex", gap: 22 }}>
    {[0, 1, 2].map((i) => (
      <Appear key={i} at={t(p4(119)) + i * 0.6}>
        <Glass style={{ width: 200, height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
          <Calendar size={70} color="#15803D" />
          <Txt size={30}>মাস {"১২৩"[i]}</Txt>
          <Pop at={t(p4(124)) + i * 0.6}>
            <CheckBadge size={56} />
          </Pop>
        </Glass>
      </Appear>
    ))}
  </div>
);

const Art4: React.FC = () => (
  <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {["সংসার খরচ", "জরুরি ফান্ড", "সন্তানের পড়াশোনা"].map((s, i) => (
        <Appear key={s} at={t(p4(176)) + i * 0.4}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 22px", borderRadius: 20, background: "#FFE4E6" }}>
            <Lock size={34} color="#BE123C" />
            <Txt size={30} color="#BE123C">{s}</Txt>
          </div>
        </Appear>
      ))}
    </div>
    <Appear at={t(p4(142))}>
      <Glass active={0.8} style={{ width: 280, height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <IconTile icon={PiggyBank} tint={GREEN} size={100} />
        <Txt size={32}>বাড়তি টাকা</Txt>
      </Glass>
    </Appear>
  </div>
);

const Art5: React.FC = () => {
  const y = interpolate(useProgress(t(p4(195)), t(p4(214))), [0, 1], [0, 300]);
  return (
    <div style={{ position: "relative" }}>
      <Glass style={{ width: 520, height: 540, padding: 40, background: "rgba(255,255,255,0.96)" }}>
        <Txt size={36} weight={800}>ডিজিটাল চুক্তিপত্র</Txt>
        {[1, 0.9, 0.95, 0.8, 0.92, 0.7, 0.85, 0.6, 0.9].map((x, i) => (
          <div key={i} style={{ marginTop: 22, width: `${x * 100}%`, height: 12, borderRadius: 6, background: "#E2E8F0" }} />
        ))}
      </Glass>
      <div style={{ position: "absolute", left: 300, top: 110 + y }}>
        <Search size={130} color="#15803D" strokeWidth={2.2} />
      </div>
      <Pop at={t(p4(213))} style={{ position: "absolute", left: 140, bottom: 30 }}>
        <GradPill icon={PenLine} size={30}>সই করুন</GradPill>
      </Pop>
    </div>
  );
};

const Art6: React.FC = () => (
  <div style={{ position: "relative" }}>
    <DashPhone w={320} />
    <Pop at={t(p4(234))} style={{ position: "absolute", right: -40, top: 40 }}>
      <IconTile icon={BarChart3} tint={C.teal} size={100} />
    </Pop>
  </div>
);

const Art7: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
    <Appear at={t(p4(261))}>
      <GradPill icon={CheckCircle2} size={34}>সেটেলমেন্ট</GradPill>
    </Appear>
    <div style={{ display: "flex", gap: 60 }}>
      <Appear at={t(p4(270))}>
        <Glass style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 16 }}>
          <Wallet size={50} color="#B45309" />
          <Txt size={32}>উত্তোলন</Txt>
        </Glass>
      </Appear>
      <Appear at={t(p4(275))}>
        <Glass style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 16 }}>
          <Sprout size={50} color="#15803D" />
          <Txt size={32}>নতুন প্রজেক্ট</Txt>
        </Glass>
      </Appear>
    </div>
  </div>
);

const Art8: React.FC = () => {
  const cut = useProgress(t(p4(309)), t(p4(312)));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <Appear at={t(p4(292))} style={{ position: "relative" }}>
        <div style={{ padding: "26px 34px", borderRadius: 28, background: "white", boxShadow: "0 14px 34px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", gap: 18, opacity: 1 - cut * 0.4 }}>
          <MessageSquareWarning size={50} color="#BE123C" />
          <Txt size={38} color="#BE123C">"মাসে নিশ্চিত ১০% লাভ!"</Txt>
        </div>
        <div style={{ position: "absolute", left: "5%", top: "48%", width: `${cut * 90}%`, height: 8, borderRadius: 4, background: "#DC2626", transform: "rotate(-6deg)" }} />
      </Appear>
      <Appear at={t(p4(313))}>
        <Pill icon={ShieldCheck} size={32}>বিনিয়োগ শুধু অফিসিয়াল প্ল্যাটফর্মে</Pill>
      </Appear>
    </div>
  );
};

const T1 = () => <Tip n="১" a={p4(14)} b={p4(18)} c={p4(19)} d={p4(55)} tag="আগে বুঝুন, তারপর বাড়ান" art={<Art1 />} />;
const T2 = () => <Tip n="২" a={p4(56)} b={p4(63)} c={p4(64)} d={p4(107)} tag="সব ডিম এক ঝুড়িতে নয়" art={<Art2 />} tone="teal" />;
const T3 = () => <Tip n="৩" a={p4(108)} b={p4(112)} c={p4(113)} d={p4(140)} tag="আলাদা সময়ে শুরু = আলাদা সময়ে টাকা হাতে" art={<Art3 />} />;
const T4 = () => <Tip n="৪" a={p4(141)} b={p4(146)} c={p4(147)} d={p4(187)} tag="ধার করা টাকা বা জরুরি টাকা নয়" art={<Art4 />} tone="amber" />;
const T5 = () => <Tip n="৫" a={p4(188)} b={p4(194)} c={p4(195)} d={p4(224)} tag="আগে পড়ুন, তারপর সই" art={<Art5 />} tone="teal" />;
const T6 = () => <Tip n="৬" a={p4(225)} b={p4(228)} c={p4(229)} d={p4(250)} art={<Art6 />} />;
const T7 = () => <Tip n="৭" a={p4(251)} b={p4(260)} c={p4(261)} d={p4(287)} art={<Art7 />} tone="teal" />;
const T8 = () => <Tip n="৮" a={p4(288)} b={p4(291)} c={p4(292)} d={p4(327)} tag="'নিশ্চিত লাভ' বললেই সাবধান" art={<Art8 />} tone="rose" />;

const SUMMARY_BADGES: { at: number; label: string; icon: LucideIcon }[] = [
  { at: p4(337), label: "নিট লাভের ৫০:৫০", icon: Coins },
  { at: p4(346), label: "ডিজিটাল চুক্তি ও সই", icon: FileSignature },
  { at: p4(351), label: "লাইভ হিসাব", icon: BarChart3 },
  { at: p4(353), label: "বৈধ কাগজপত্র", icon: FileCheck2 },
];

const Summary: React.FC = () => (
  <>
    <Wash tone="green" />
    <Head a={p4(328)} b={p4(336)} hi={[p4(335), p4(336)]} size={50} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", gap: 24 }}>
      {SUMMARY_BADGES.map((x) => (
        <Appear key={x.at} at={t(x.at)}>
          <Glass style={{ width: 400, height: 220, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
            <IconTile icon={x.icon} tint={GREEN} size={84} />
            <Txt size={32}>{x.label}</Txt>
          </Glass>
        </Appear>
      ))}
    </div>
    <Appear at={t(p4(358))} style={{ position: "absolute", left: 160, right: 160, top: 540, display: "flex", justifyContent: "center" }}>
      <Say from={p4(358)} to={p4(368)} hi={[p4(364), p4(365), p4(367), p4(368)]} size={38} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", justifyContent: "center", gap: 40 }}>
      <Note at={t(p4(369))} tone="rose" icon={Ban} width={760}>
        কোনো নির্দিষ্ট লাভের প্রতিশ্রুতি নেই, আছে স্বচ্ছ হিসাব
      </Note>
      <Note at={t(p4(377))} icon={ShieldCheck} width={760}>
        আগের চুক্তি: আগের নিয়মে · নতুন বিনিয়োগ: মুদারাবাহ নিয়মে
      </Note>
    </div>
  </>
);

const End: React.FC = () => (
  <>
    <Wash tone="teal" />
    <Appear at={t(p4(383))} style={{ position: "absolute", left: 0, right: 0, top: 140, display: "flex", justifyContent: "center" }}>
      <Say from={p4(383)} to={p4(396)} hi={[p4(386), p4(387), p4(390), p4(391)]} size={50} />
    </Appear>
    <Appear at={t(p4(397))} style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", alignItems: "center", gap: 60 }}>
      <LogoCard size={260} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Txt size={56} weight={800}>মুদারাবাহ ট্রেড লিমিটেড</Txt>
        <div style={{ position: "relative", padding: "24px 50px", borderRadius: 999, background: "linear-gradient(90deg,#16A34A,#0D9488)", boxShadow: "0 18px 40px rgba(22,163,74,0.35)", overflow: "hidden", alignSelf: "flex-start" }}>
          <Txt size={46} color="white" style={{ fontFamily: fonts.ui }}>www.mudarabahtradeltd.com</Txt>
          <Sweep from={t(p4(400))} to={t(p4(400)) + 1.2} />
        </div>
      </div>
    </Appear>
    <Appear at={t(p4(397))} style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
      <Say from={p4(397)} to={p4(403)} hi={[p4(400), p4(403)]} size={40} />
    </Appear>
  </>
);

// ---------- assembly ----------

type Sc = { key: string; at: number; C: React.FC; ch: [string, string] };
const SCENES: Sc[] = [
  { key: "intro", at: p1(0), C: Intro, ch: ["১", "শুরু"] },
  { key: "agenda", at: p1(19), C: Agenda, ch: ["১", "শুরু"] },
  { key: "change", at: p1(52), C: Change, ch: ["২", "কী বদলালো"] },
  { key: "old", at: p1(100), C: Old, ch: ["২", "কী বদলালো"] },
  { key: "why", at: p1(131), C: Why, ch: ["৩", "মুদারাবাহ কেন"] },
  { key: "why2", at: p1(158), C: Why2, ch: ["৩", "মুদারাবাহ কেন"] },
  { key: "auto", at: p1(180), C: Auto, ch: ["৪", "অটোমেশন"] },
  { key: "sign", at: p1(198), C: Sign, ch: ["৪", "অটোমেশন"] },
  { key: "live", at: p1(229), C: Live, ch: ["৪", "অটোমেশন"] },
  { key: "settle", at: p1(249), C: Settle, ch: ["৪", "অটোমেশন"] },
  { key: "steps", at: p2(0), C: Steps, ch: ["৫", "ধাপে ধাপে"] },
  { key: "exIntro", at: p2(132), C: ExIntro, ch: ["৬", "৳৫০,০০০ দিয়ে উদাহরণ"] },
  { key: "rahim", at: p2(155), C: RahimScene, ch: ["৬", "৳৫০,০০০ দিয়ে উদাহরণ"] },
  { key: "ledger", at: p2(181), C: Ledger, ch: ["৬", "৳৫০,০০০ দিয়ে উদাহরণ"] },
  { key: "split", at: p2(232), C: Split, ch: ["৬", "৳৫০,০০০ দিয়ে উদাহরণ"] },
  { key: "unsold", at: p2(265), C: Unsold, ch: ["৭", "পণ্য অবিক্রিত থাকলে"] },
  { key: "unsold2", at: p2(297), C: Unsold2, ch: ["৭", "পণ্য অবিক্রিত থাকলে"] },
  { key: "docs", at: p3(0), C: Docs, ch: ["৮", "আপনি যে ডকুমেন্ট পাবেন"] },
  { key: "cheque", at: p3(61), C: Cheque, ch: ["৮", "আপনি যে ডকুমেন্ট পাবেন"] },
  { key: "rdocs", at: p3(91), C: RDocs, ch: ["৮", "আপনি যে ডকুমেন্ট পাবেন"] },
  { key: "rules1", at: p3(131), C: Rules1, ch: ["৯", "অন্যান্য জরুরি নিয়ম"] },
  { key: "rules2", at: p3(172), C: Rules2, ch: ["৯", "অন্যান্য জরুরি নিয়ম"] },
  { key: "tips", at: p4(0), C: TipsIntro, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t1", at: p4(14), C: T1, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t2", at: p4(56), C: T2, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t3", at: p4(108), C: T3, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t4", at: p4(141), C: T4, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t5", at: p4(188), C: T5, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t6", at: p4(225), C: T6, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t7", at: p4(251), C: T7, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "t8", at: p4(288), C: T8, ch: ["১০", "বিনিয়োগকারীর জন্য পরামর্শ"] },
  { key: "summary", at: p4(328), C: Summary, ch: ["১১", "শেষ কথা"] },
  { key: "end", at: p4(383), C: End, ch: ["১১", "শেষ কথা"] },
];

const PRE = 0.4;
export const TOTAL_SECONDS_26 = audioDuration + tail;
const NO_CORNER = new Set(["intro", "end"]);
// A light sweep where a new chapter starts.
const CHAPTER_STARTS = SCENES.filter((s, i) => i > 0 && s.ch[0] !== SCENES[i - 1].ch[0]);

const cues: Cue[] = [
  ...SCENES.slice(1).map((s): Cue => [W[s.at] - 0.45, "whoosh"]),
  ...LEDGER.map((r): Cue => [W[r.at], "pop"]),
  ...DOCS.map((d): Cue => [W[d.a], "pop"]),
  ...STEPS.map((s): Cue => [W[s.a], "pop"]),
  [W[p1(212)], "ding"],
  [W[p1(253)], "ding"],
  [W[p2(261)], "ding"],
  [W[p2(319)], "ding"],
  [W[p4(311)], "stamp"],
];

export const Video26: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={greenPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: design.width, height: design.height, zoom: design.zoom }}>
          <Background />
          {SCENES.map((s, i) => {
            const start = W[s.at];
            const last = i === SCENES.length - 1;
            const to = last ? TOTAL_SECONDS_26 + 1 : W[SCENES[i + 1].at] - PRE + overlap;
            return (
              <SlideScene key={s.key} from={Math.max(0, start - PRE)} to={to} first={i === 0} last={last}>
                <s.C />
                <Chapter n={s.ch[0]} name={s.ch[1]} at={start - 0.3} />
                {NO_CORNER.has(s.key) ? null : (
                  <Appear at={start - 0.3} rise={0} style={{ position: "absolute", right: 60, top: 36 }}>
                    <Glass style={{ padding: "8px 14px", borderRadius: 22, background: "rgba(255,255,255,0.94)" }}>
                      <LogoMark width={140} />
                    </Glass>
                  </Appear>
                )}
              </SlideScene>
            );
          })}
          {CHAPTER_STARTS.map((s) => (
            <LightSweep key={s.key} at={W[s.at] - PRE + 0.15} />
          ))}
        </div>
        {[0, 1, 2, 3].map((p) =>
          HAVE_AUDIO[p] ? (
            <Sequence key={p} from={Math.round(START[p] * fps)} durationInFrames={Math.ceil(DUR[p] * fps) + 2}>
              <Audio src={staticFile(`voiceover-invest-${p + 1}.mp3`)} />
            </Sequence>
          ) : null,
        )}
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
