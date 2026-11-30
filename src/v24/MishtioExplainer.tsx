// Mishtio explainer (2026-11-30 voice, ~3 min): five problems of running a cake business on a
// Facebook page only, what Mishtio is, its features shown on REAL screen captures of mishtio.com,
// the demo shop and the demo dashboard (public/products/mishtio-site/), who it is for, the two
// plans, three steps to start, and the close. Every on-screen line is a range of spoken words.
// Style: pink glass (pinkPalette). The two throat clears in the voice are muted (timeline MUTE).
import React from "react";
import { Audio } from "@remotion/media";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Cake,
  CakeSlice,
  CalendarHeart,
  ChefHat,
  Code2,
  Globe,
  HelpCircle,
  Home,
  ImagePlus,
  Inbox,
  Languages,
  Lock,
  MessageCircle,
  MessageSquare,
  Server,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Target,
  Ticket,
  TrendingDown,
  UserX,
  Wallet,
} from "lucide-react";
import { AbsoluteFill, interpolate, staticFile, useVideoConfig } from "remotion";
import { Appear, Background, Float, Glass, IconTile, PaletteProvider, Pop, useActive, useProgress, useTime } from "../components/kit";
import { SfxTrack, type Cue } from "../components/SoundDesign";
import { design, pinkPalette } from "../theme";
import { Strike } from "../v2/ui";
import { Sweep } from "../v4/parts";
import { makeSay } from "../v11/sayf";
import { C, Wash } from "../v11/ui";
import { BERRY, CAKES, CHOC, Corner, MishtioCard, PINK, Photo, PinkBox } from "../mishtio/kit";
import { BrowserShot, PhoneShot, Spot } from "./frames";
import { LightSweep, SlideScene, T_OUT } from "./transition";
import { audioDuration, MUTE, SCENE_START, tail, W, WORDS, type SceneKey } from "./timeline";

// Throat clears hidden; prices shown as figures; the closing address shown as the URL.
const { t, Say } = makeSay(W, WORDS, {
  46: "",
  63: "",
  361: "৳৩৯৯",
  362: "",
  363: "",
  366: "৳২,৯৯০",
  367: "",
  368: "",
  369: "",
  370: "",
  414: "mishtio.com",
  415: "",
  416: "",
});
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const LEFT: React.CSSProperties = { position: "absolute", left: 110, top: 150, width: 720, display: "flex", flexDirection: "column", gap: 34 };

// An icon tile with a spoken line beside it.
const Row: React.FC<{ a: number; b: number; icon?: typeof Inbox; tint?: [string, string]; hi?: number[]; size?: number }> = ({ a, b, icon, tint = PINK, hi, size = 44 }) => (
  <Appear at={t(a)} style={{ display: "flex", alignItems: "center", gap: 22 }}>
    {icon ? <IconTile icon={icon} tint={tint} size={76} /> : null}
    <Say from={a} to={b} hi={hi} size={size} align="left" />
  </Appear>
);

// A big numbered problem header: "এক, একই প্রশ্ন বারবার।"
const Problem: React.FC<{ a: number; b: number; hi?: number[] }> = ({ a, b, hi }) => (
  <Appear at={t(a)}>
    <Say from={a} to={b} hi={hi} size={66} align="left" />
  </Appear>
);

// ---------- hook ----------

const Hook: React.FC = () => {
  const k = useProgress(t(5), t(13));
  return (
    <>
      <Wash tone="pink" />
      <div style={LEFT}>
        <Appear at={t(0)}>
          <Say from={0} to={4} hi={[1]} size={64} align="left" />
        </Appear>
        <Row a={5} b={13} hi={[10, 13]} icon={Inbox} tint={C.rose} />
        <Appear at={t(14)} style={{ marginTop: 30 }}>
          <Glass style={{ padding: "26px 34px", borderRadius: 34 }}>
            <Say from={14} to={25} hi={[17, 20, 25]} size={46} align="left" />
          </Glass>
        </Appear>
      </div>
      <Appear at={t(0)} style={{ position: "absolute", left: 1000, top: 150 }}>
        <Float amp={6}>
          <Photo src={CAKES.drip} w={480} h={600} />
        </Float>
      </Appear>
      {/* chat bubbles pile up next to the cake while "inbox" is said */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 1470 + (i % 2) * 70,
            top: 170 + i * 120,
            opacity: interpolate(k, [i * 0.16, i * 0.16 + 0.12], [0, 1], clamp),
            transform: `translateY(${interpolate(k, [i * 0.16, i * 0.16 + 0.12], [20, 0], clamp)}px)`,
          }}
        >
          <Glass style={{ padding: "16px 22px", borderRadius: 24, display: "flex", alignItems: "center", gap: 12 }}>
            <MessageCircle size={30} color="#E11D74" />
            <div style={{ width: 120 + (i % 3) * 30, height: 14, borderRadius: 7, background: "#FBCFE8" }} />
          </Glass>
        </div>
      ))}
    </>
  );
};

// ---------- problems ----------

const Bubble: React.FC<{ a: number; b: number; right?: boolean }> = ({ a, b, right }) => (
  <Pop at={t(a)} style={{ alignSelf: right ? "flex-end" : "flex-start" }}>
    <div style={{ padding: "18px 28px", borderRadius: 28, background: right ? "linear-gradient(90deg, #E11D74, #F472B6)" : "rgba(255,255,255,0.95)", boxShadow: "0 12px 30px rgba(131,24,67,0.12)" }}>
      <Say from={a} to={b} size={44} style={right ? { filter: "brightness(0) invert(1)" } : undefined} />
    </div>
  </Pop>
);

const P1: React.FC = () => (
  <>
    <Wash tone="rose" />
    <div style={LEFT}>
      <Problem a={26} b={29} hi={[28, 29]} />
      <Row a={37} b={45} hi={[39, 45]} icon={UserX} tint={C.rose} />
    </div>
    <Appear at={t(29)} style={{ position: "absolute", left: 1110, top: 220 }}>
      <Glass style={{ width: 640, height: 560, borderRadius: 48, padding: "40px 40px", display: "flex", flexDirection: "column", gap: 30 }}>
        <Bubble a={30} b={31} />
        <Bubble a={32} b={33} />
        <Bubble a={34} b={36} />
        <Appear at={t(37)} style={{ alignSelf: "flex-end", display: "flex", gap: 10, padding: "16px 24px", borderRadius: 24, background: "rgba(255,255,255,0.7)" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 16, height: 16, borderRadius: 99, background: "#F9A8D4", opacity: 0.5 + 0.5 * Math.abs(Math.sin(i)) }} />
          ))}
        </Appear>
      </Glass>
    </Appear>
  </>
);

const Spot3: React.FC<{ a: number; b: number; icon: typeof Inbox; tint: [string, string]; x: number }> = ({ a, b, icon, tint, x }) => (
  <Appear at={t(a)} style={{ position: "absolute", left: x, top: 260 }}>
    <Float phase={x / 300} amp={5}>
      <Glass style={{ width: 290, height: 300, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, borderRadius: 40 }}>
        <IconTile icon={icon} tint={tint} size={104} />
        <Say from={a} to={b} size={44} />
      </Glass>
    </Float>
  </Appear>
);

const P2: React.FC = () => (
  <>
    <Wash tone="amber" />
    <div style={{ ...LEFT, width: 1700 }}>
      <Problem a={47} b={49} hi={[48, 49]} />
    </div>
    <Spot3 a={50} b={51} icon={BookOpen} tint={C.amber} x={190} />
    <Spot3 a={52} b={53} icon={Inbox} tint={C.blue} x={620} />
    <Spot3 a={54} b={55} icon={Brain} tint={C.violet} x={1050} />
    <Appear at={t(56)} style={{ position: "absolute", left: 190, top: 680, display: "flex", alignItems: "center", gap: 24 }}>
      <IconTile icon={CalendarHeart} tint={C.rose} size={86} />
      <Say from={56} to={62} hi={[60, 61, 62]} size={50} align="left" />
    </Appear>
    <Appear at={t(56)} style={{ position: "absolute", left: 1460, top: 300 }}>
      <Photo src={CAKES.bday} w={300} h={380} />
    </Appear>
  </>
);

const P3: React.FC = () => {
  const { frame, f } = useTime();
  const y = interpolate(frame, [f(t(64)), f(t(78))], [0, 900], clamp);
  const fade = useProgress(t(67), t(69));
  const pics = [CAKES.lilac, CAKES.forest, CAKES.straw, CAKES.candles, CAKES.sparkle, CAKES.drip, CAKES.cup, CAKES.slice];
  return (
    <>
      <Wash tone="violet" />
      <div style={LEFT}>
        <Problem a={64} b={68} hi={[67, 68]} />
        <Row a={69} b={78} hi={[72, 73]} icon={HelpCircle} tint={C.violet} />
      </div>
      <Appear at={t(64)} style={{ position: "absolute", left: 1120, top: 110 }}>
        <Glass style={{ width: 560, height: 850, padding: 16, borderRadius: 48, overflow: "hidden" }}>
          <div style={{ position: "relative", height: "100%", overflow: "hidden", borderRadius: 34 }}>
            <div style={{ position: "absolute", left: 0, top: -y, width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
              {pics.map((p, i) => (
                <div key={i} style={{ opacity: i < 2 ? 1 - 0.75 * fade : 1, filter: i < 2 ? `grayscale(${fade})` : undefined }}>
                  <Photo src={p} w={490} h={300} />
                </div>
              ))}
            </div>
          </div>
        </Glass>
      </Appear>
    </>
  );
};

const P4: React.FC = () => {
  const k = useProgress(t(85), t(88));
  const pts = [0.85, 0.8, 0.7, 0.72, 0.5, 0.42, 0.25].map((v, i, a) => {
    const shown = interpolate(k, [0, 1], [0, a.length - 1]);
    return { x: i * 95, y: 330 - 300 * v, on: i <= shown + 0.001 };
  });
  return (
    <>
      <Wash tone="rose" />
      <div style={LEFT}>
        <Problem a={79} b={84} hi={[82, 83, 84]} />
        <Row a={85} b={88} hi={[86, 88]} icon={TrendingDown} tint={C.rose} />
        <Row a={89} b={95} hi={[90, 92, 94, 95]} icon={Lock} tint={C.amber} />
      </div>
      <Appear at={t(85)} style={{ position: "absolute", left: 1080, top: 190 }}>
        <Glass style={{ width: 720, height: 460, borderRadius: 40, padding: 50 }}>
          <svg width={620} height={360}>
            <polyline
              points={pts.filter((p) => p.on).map((p) => `${p.x + 20},${p.y + 10}`).join(" ")}
              fill="none"
              stroke="#E11D74"
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {pts.filter((p) => p.on).map((p, i) => (
              <circle key={i} cx={p.x + 20} cy={p.y + 10} r={10} fill="#F472B6" />
            ))}
          </svg>
        </Glass>
      </Appear>
      <Pop at={t(90)} style={{ position: "absolute", left: 1640, top: 600 }}>
        <IconTile icon={Lock} tint={C.rose} size={130} />
      </Pop>
    </>
  );
};

const P5: React.FC = () => (
  <>
    <Wash tone="blue" />
    <div style={{ ...LEFT, width: 1600 }}>
      <Problem a={96} b={102} hi={[97, 98]} />
    </div>
    {[
      { a: 103, b: 107, icon: HelpCircle, tint: C.blue, x: 180, y: 380 },
      { a: 108, b: 110, icon: CalendarHeart, tint: C.pink, x: 760, y: 520 },
      { a: 111, b: 113, icon: Brain, tint: C.violet, x: 1250, y: 360 },
    ].map(({ a, b, icon, tint, x, y }) => (
      <Appear key={a} at={t(a)} style={{ position: "absolute", left: x, top: y }}>
        <Float phase={x / 200} amp={6}>
          <Glass style={{ padding: "30px 38px", borderRadius: 36, display: "flex", alignItems: "center", gap: 22, transform: `rotate(${(x % 3) - 1.5}deg)` }}>
            <IconTile icon={icon} tint={tint} size={80} />
            <Say from={a} to={b} size={46} align="left" />
          </Glass>
        </Float>
      </Appear>
    ))}
  </>
);

// ---------- what Mishtio is ----------

const What: React.FC = () => (
  <>
    <Wash tone="pink" />
    <Appear at={t(114)} style={{ position: "absolute", left: 110, top: 120 }}>
      <MishtioCard w={150} />
    </Appear>
    <div style={{ ...LEFT, top: 340, width: 700 }}>
      <Appear at={t(114)}>
        <Say from={114} to={123} hi={[114, 116, 117, 119]} size={50} align="left" />
      </Appear>
      <Appear at={t(124)}>
        <Say from={124} to={134} hi={[129, 130, 132]} size={44} align="left" />
      </Appear>
      <Appear at={t(135)} style={{ display: "flex", gap: 18, alignItems: "center" }}>
        {[Code2, UserX, Server].map((I, i) => (
          <Strike key={i} at={t([135, 136, 138][i])}>
            <IconTile icon={I} tint={C.indigo} size={70} />
          </Strike>
        ))}
        <Say from={135} to={140} size={36} align="left" />
      </Appear>
    </div>
    <Appear at={t(124)} style={{ position: "absolute", left: 880, top: 160 }}>
      <BrowserShot src="hero" width={960} height={640} from={t(130)} to={t(140)} y0={0} y1={0} />
    </Appear>
  </>
);

// ---------- features on real captures ----------

const ShopScene: React.FC = () => (
  <>
    <Wash tone="pink" />
    <div style={{ ...LEFT, width: 640 }}>
      <Appear at={t(141)}>
        <Say from={141} to={144} hi={[142, 144]} size={60} align="left" />
      </Appear>
      <Row a={145} b={151} hi={[146, 148]} icon={Store} tint={PINK} size={40} />
      <Appear at={t(152)} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Say from={152} to={156} hi={[154]} size={40} align="left" />
        <div style={{ display: "flex", gap: 14 }}>
          {[157, 158, 159].map((i) => (
            <Pop key={i} at={t(i)}>
              <div style={{ padding: "12px 24px", borderRadius: 999, background: "rgba(255,255,255,0.95)", boxShadow: "0 8px 20px rgba(131,24,67,0.10)" }}>
                <Say from={i} to={i} size={36} />
              </div>
            </Pop>
          ))}
        </div>
      </Appear>
      <Row a={160} b={168} hi={[160, 163, 164]} icon={Ticket} tint={C.amber} size={40} />
    </div>
    <Appear at={t(145)} style={{ position: "absolute", left: 800, top: 150 }}>
      <BrowserShot src="shop-d" width={820} height={540} url="demo-shop.mishtio.com" from={t(146)} to={t(158)} y0={0} y1={0} />
    </Appear>
    <Appear at={t(152)} style={{ position: "absolute", left: 1440, top: 300 }}>
      <PhoneShot src="shop-m" width={330} from={t(153)} to={t(168)} y0={0} y1={1300} />
    </Appear>
  </>
);

const OrderScene: React.FC = () => {
  const spot = useActive(t(181), t(198));
  return (
    <>
      <Wash tone="violet" />
      <div style={{ ...LEFT, width: 700 }}>
        <Appear at={t(169)}>
          <Say from={169} to={173} hi={[169, 172, 173]} size={58} align="left" />
        </Appear>
        <Row a={174} b={184} hi={[181, 183]} icon={CakeSlice} tint={C.violet} size={40} />
        <Row a={185} b={191} hi={[185, 189]} icon={Sparkles} tint={PINK} size={40} />
        <Row a={192} b={197} hi={[195, 197]} icon={ChefHat} tint={C.green} size={40} />
      </div>
      <Appear at={t(174)} style={{ position: "absolute", left: 1450, top: 170 }}>
        <PhoneShot src="cake-weight" width={360}>
          <Spot x={6} y={100} w={328} h={72} on={spot} />
        </PhoneShot>
      </Appear>
      <Appear at={t(185)} style={{ position: "absolute", left: 830, top: 420 }}>
        <BrowserShot src="dash-options" width={660} height={430} url="mishtio.com/shops/demo-shop/options" zoom={1.55} x={0} from={t(186)} to={t(197)} y0={180} y1={300} />
      </Appear>
    </>
  );
};

const STEPS = [202, 203, 204, 206, 207, 208];
const StatusScene: React.FC = () => (
  <>
    <Wash tone="green" />
    <Appear at={t(198)} style={{ position: "absolute", left: 110, top: 120 }}>
      <Say from={198} to={201} hi={[199, 201]} size={64} align="left" />
    </Appear>
    <div style={{ position: "absolute", left: 110, top: 250, display: "flex", alignItems: "center", gap: 12 }}>
      {STEPS.map((i, n) => (
        <React.Fragment key={i}>
          <Pop at={t(i)}>
            <div style={{ padding: "14px 22px", borderRadius: 999, background: n === STEPS.length - 1 ? "linear-gradient(90deg, #16A34A, #0D9488)" : "rgba(255,255,255,0.96)", boxShadow: "0 10px 24px rgba(131,24,67,0.10)" }}>
              <Say from={i} to={i === 204 ? 205 : i} size={36} style={n === STEPS.length - 1 ? { filter: "brightness(0) invert(1)" } : undefined} />
            </div>
          </Pop>
          {n < STEPS.length - 1 ? (
            <Pop at={t(STEPS[n + 1])}>
              <ArrowRight size={30} color="#E11D74" />
            </Pop>
          ) : null}
        </React.Fragment>
      ))}
    </div>
    <Appear at={t(209)} style={{ position: "absolute", left: 110, top: 400, width: 560, display: "flex", flexDirection: "column", gap: 30 }}>
      <Say from={209} to={215} hi={[212, 214, 215]} size={44} align="left" />
      <Appear at={t(216)}>
        <Say from={216} to={222} hi={[216]} size={40} align="left" />
      </Appear>
    </Appear>
    <Appear at={t(203)} style={{ position: "absolute", left: 740, top: 370 }}>
      <BrowserShot src="dash-orders" width={1080} height={600} url="mishtio.com/shops/demo-shop/orders" from={t(209)} to={t(222)} y0={0} y1={80} />
    </Appear>
  </>
);

const PayScene: React.FC = () => (
  <>
    <Wash tone="teal" />
    <div style={{ ...LEFT, width: 760 }}>
      <Appear at={t(223)}>
        <Say from={223} to={226} hi={[223, 224]} size={60} align="left" />
      </Appear>
      <Row a={227} b={235} hi={[232, 234]} icon={Wallet} tint={C.pink} size={42} />
      <Row a={236} b={241} hi={[240, 241]} icon={ShieldCheck} tint={C.green} size={42} />
      <Row a={242} b={247} hi={[244, 245]} icon={Home} tint={C.teal} size={42} />
    </div>
    <div style={{ position: "absolute", left: 960, top: 300, display: "flex", flexDirection: "column", gap: 40 }}>
      {[232, 234].map((i, n) => (
        <Pop key={i} at={t(i)}>
          <Glass style={{ width: 380, padding: "34px 40px", borderRadius: 36, display: "flex", alignItems: "center", gap: 24 }}>
            <IconTile icon={Wallet} tint={n === 0 ? C.pink : C.orange} size={86} />
            <Say from={i} to={i} size={56} />
          </Glass>
        </Pop>
      ))}
    </div>
    <Appear at={t(227)} style={{ position: "absolute", left: 1450, top: 160 }}>
      <PhoneShot src="checkout" width={350} from={t(228)} to={t(247)} y0={40} y1={950} />
    </Appear>
  </>
);

const SellScene: React.FC = () => (
  <>
    <Wash tone="amber" />
    <div style={{ ...LEFT, width: 700 }}>
      <Appear at={t(248)}>
        <Say from={248} to={250} hi={[249, 250]} size={60} align="left" />
      </Appear>
      <Row a={251} b={255} hi={[251, 253]} icon={Ticket} tint={C.amber} size={44} />
      <Row a={256} b={268} hi={[258, 260, 261, 265, 266]} icon={Sparkles} tint={PINK} size={40} />
    </div>
    <Appear at={t(251)} style={{ position: "absolute", left: 880, top: 140 }}>
      <BrowserShot src="dash-coupons" width={940} height={460} url="mishtio.com/shops/demo-shop/coupons" zoom={1.1} x={0} y0={40} />
    </Appear>
    <div style={{ position: "absolute", left: 960, top: 660, display: "flex", alignItems: "center", gap: 26 }}>
      <Appear at={t(256)}>
        <Photo src={CAKES.bday} w={220} h={220} />
      </Appear>
      <Pop at={t(257)}>
        <div style={{ fontFamily: "Inter, sans-serif", fontSize: 60, fontWeight: 800, color: "#E11D74" }}>+</div>
      </Pop>
      <Pop at={t(258)}>
        <Glass style={{ width: 220, height: 220, borderRadius: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sparkles size={110} color="#F59E0B" />
        </Glass>
      </Pop>
      <Pop at={t(260)}>
        <Photo src={CAKES.cup} w={220} h={220} />
      </Pop>
    </div>
  </>
);

const Stars: React.FC<{ at: number }> = ({ at }) => (
  <div style={{ display: "flex", gap: 6 }}>
    {[0, 1, 2, 3, 4].map((i) => (
      <Pop key={i} at={at} delay={i * 3}>
        <Star size={34} color="#F59E0B" fill="#FBBF24" />
      </Pop>
    ))}
  </div>
);

const TrustScene: React.FC = () => (
  <>
    <Wash tone="pink" />
    <div style={{ ...LEFT, width: 720 }}>
      <Appear at={t(269)}>
        <Say from={269} to={270} hi={[270]} size={70} align="left" />
      </Appear>
      <Row a={271} b={276} hi={[272, 274]} icon={Star} tint={C.amber} size={44} />
      <Row a={277} b={282} hi={[281]} icon={ShieldCheck} tint={C.green} size={44} />
    </div>
    {[0, 1, 2].map((i) => (
      <Appear key={i} at={t(271) + i * 0.5} style={{ position: "absolute", left: 1000 + (i % 2) * 120, top: 170 + i * 250 }}>
        <Float phase={i} amp={5}>
          <Glass style={{ width: 640, padding: "28px 34px", borderRadius: 34, display: "flex", gap: 24, alignItems: "center" }}>
            <Photo src={[CAKES.straw, CAKES.lilac, CAKES.forest][i]} w={120} h={120} />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Stars at={t(274) + i * 0.4} />
              <div style={{ width: 360, height: 14, borderRadius: 7, background: "#FBCFE8" }} />
              <div style={{ width: 260, height: 14, borderRadius: 7, background: "#FCE7F3" }} />
            </div>
          </Glass>
        </Float>
      </Appear>
    ))}
  </>
);

const AdsScene: React.FC = () => {
  const swap = useProgress(t(300) - 0.3, t(300) + 0.4);
  return (
    <>
      <Wash tone="blue" />
      <div style={{ ...LEFT, width: 700 }}>
        <Appear at={t(283)}>
          <Say from={283} to={285} hi={[283, 285]} size={62} align="left" />
        </Appear>
        <Row a={286} b={293} hi={[286, 287, 289, 290]} icon={Target} tint={C.blue} size={40} />
        <Row a={294} b={299} hi={[296, 297]} icon={Sparkles} tint={C.violet} size={40} />
        <Row a={300} b={307} hi={[302, 305, 306]} icon={BarChart3} tint={C.green} size={40} />
      </div>
      <Appear at={t(286)} style={{ position: "absolute", left: 860, top: 170, opacity: 1 - swap }}>
        <BrowserShot src="dash-pixel" width={980} height={600} url="mishtio.com/shops/demo-shop/marketing" zoom={1.05} x={0} y0={40} />
      </Appear>
      <div style={{ position: "absolute", left: 860, top: 170, opacity: swap, transform: `translateY(${(1 - swap) * 30}px)` }}>
        <BrowserShot src="dash-report" width={980} height={600} url="mishtio.com/shops/demo-shop/reports/sales" zoom={1.05} x={0} from={t(301)} to={t(307)} y0={40} y1={300} />
      </div>
    </>
  );
};

const EasyScene: React.FC = () => {
  const lang = useProgress(t(313), t(314) + 0.3);
  return (
    <>
      <Wash tone="violet" />
      <div style={{ ...LEFT, width: 620 }}>
        <Appear at={t(308)}>
          <Say from={308} to={309} hi={[309]} size={68} align="left" />
        </Appear>
        <Row a={310} b={314} hi={[312, 314]} icon={Languages} tint={C.violet} size={42} />
        <Row a={315} b={319} hi={[316, 318]} icon={Smartphone} tint={PINK} size={42} />
      </div>
      <Appear at={t(310)} style={{ position: "absolute", left: 760, top: 200 }}>
        <div style={{ position: "relative", width: 900, height: 560 }}>
          <div style={{ position: "absolute", inset: 0, opacity: 1 - lang }}>
            <BrowserShot src="dash-home" width={900} height={560} url="mishtio.com/shops/demo-shop" />
          </div>
          <div style={{ position: "absolute", inset: 0, opacity: lang }}>
            <BrowserShot src="dash-en" width={900} height={560} url="mishtio.com/shops/demo-shop" />
          </div>
        </div>
      </Appear>
      <Appear at={t(316)} style={{ position: "absolute", left: 1500, top: 300 }}>
        <PhoneShot src="dash-m" width={320} from={t(317)} to={t(319) + 0.6} y0={0} y1={600} />
      </Appear>
    </>
  );
};

// ---------- who, price, start, close ----------

const WhoScene: React.FC = () => (
  <>
    <Wash tone="pink" />
    {[
      { a: 320, b: 324, icon: Home, tint: C.amber },
      { a: 325, b: 328, icon: Store, tint: C.pink },
      { a: 329, b: 336, icon: MessageSquare, tint: C.blue },
    ].map(({ a, b, icon, tint }, i) => (
      <Appear key={a} at={t(a)} style={{ position: "absolute", left: 130 + i * 570, top: 130 }}>
        <Glass active={0} style={{ width: 520, height: 330, borderRadius: 40, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, padding: 30 }}>
          <IconTile icon={icon} tint={tint} size={100} />
          <Say from={a} to={b} size={40} />
        </Glass>
      </Appear>
    ))}
    <Appear at={t(337)} style={{ position: "absolute", left: 0, right: 0, top: 500, display: "flex", justifyContent: "center" }}>
      <Say from={337} to={345} hi={[337, 338, 339]} size={48} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 50 }}>
      <Appear at={t(346)}>
        <Glass style={{ padding: "30px 40px", borderRadius: 36, display: "flex", alignItems: "center", gap: 22 }}>
          <IconTile icon={MessageSquare} tint={C.blue} size={84} />
          <Say from={346} to={349} hi={[349]} size={42} />
        </Glass>
      </Appear>
      <Pop at={t(350)}>
        <ArrowRight size={64} color="#E11D74" />
      </Pop>
      <Appear at={t(350)}>
        <Glass style={{ padding: "30px 40px", borderRadius: 36, display: "flex", alignItems: "center", gap: 22 }}>
          <IconTile icon={Store} tint={PINK} size={84} />
          <Say from={350} to={354} hi={[350, 353]} size={42} />
        </Glass>
      </Appear>
    </div>
  </>
);

const PriceScene: React.FC = () => (
  <>
    <Wash tone="amber" />
    <Appear at={t(355)} style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", justifyContent: "center" }}>
      <Say from={355} to={359} hi={[356, 359]} size={60} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", gap: 70 }}>
      {[
        { a: 360, b: 363, tint: PINK },
        { a: 365, b: 370, tint: BERRY },
      ].map(({ a, b, tint }, i) => (
        <Appear key={a} at={t(a)}>
          <Glass active={i === 1 ? 0.7 : 0} style={{ width: 520, height: 330, borderRadius: 44, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
            <IconTile icon={i === 0 ? CalendarHeart : Sparkles} tint={tint} size={90} />
            <Say from={a} to={b} hi={[a + 1, a + 2]} size={62} />
          </Glass>
        </Appear>
      ))}
    </div>
    <Appear at={t(364)} style={{ position: "absolute", left: 932, top: 420 }}>
      <Say from={364} to={364} size={38} />
    </Appear>
    <Appear at={t(371)} style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
      <IconTile icon={Globe} tint={C.blue} size={70} />
      <IconTile icon={MessageCircle} tint={C.teal} size={70} />
      <Say from={371} to={380} hi={[372, 373]} size={40} />
    </Appear>
  </>
);

const StartScene: React.FC = () => (
  <>
    <Wash tone="green" />
    <Appear at={t(381)} style={{ position: "absolute", left: 0, right: 0, top: 140, display: "flex", justifyContent: "center" }}>
      <Say from={381} to={384} hi={[383, 384]} size={66} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", gap: 40 }}>
      {[
        { a: 385, b: 387, icon: Store, tint: PINK },
        { a: 388, b: 392, icon: ImagePlus, tint: C.amber },
        { a: 393, b: 395, icon: Share2, tint: C.blue },
      ].map(({ a, b, icon, tint }, i) => (
        <Appear key={a} at={t(a)}>
          <Glass style={{ width: 500, height: 380, borderRadius: 44, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26, padding: 30 }}>
            <div style={{ fontFamily: "Inter, sans-serif", fontSize: 30, fontWeight: 800, color: "#E11D74", letterSpacing: 2 }}>{["১", "২", "৩"][i]}</div>
            <IconTile icon={icon} tint={tint} size={104} />
            <Say from={a} to={b} size={44} />
          </Glass>
        </Appear>
      ))}
    </div>
  </>
);

const EndScene: React.FC = () => (
  <>
    <Wash tone="pink" />
    <Appear at={t(396)} style={{ position: "absolute", left: 0, right: 0, top: 130, display: "flex", justifyContent: "center" }}>
      <Say from={396} to={404} hi={[401, 402]} size={52} />
    </Appear>
    <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", gap: 60 }}>
      {[
        [405, 406],
        [407, 408],
        [409, 410],
      ].map(([a, b]) => (
        <Pop key={a} at={t(a)}>
          <Glass style={{ padding: "26px 46px", borderRadius: 999 }}>
            <Say from={a} to={b} hi={[b]} size={64} />
          </Glass>
        </Pop>
      ))}
    </div>
    <Appear at={t(411)} style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", alignItems: "center", gap: 60 }}>
      <MishtioCard w={220} />
      <PinkBox style={{ padding: "30px 64px" }}>
        <Say from={411} to={416} size={60} style={{ filter: "brightness(0) invert(1)" }} />
        <Sweep from={t(414)} to={t(414) + 1.2} />
      </PinkBox>
    </Appear>
  </>
);

// ---------- assembly ----------

const SCENES: Record<SceneKey, React.FC> = {
  hook: Hook,
  p1: P1,
  p2: P2,
  p3: P3,
  p4: P4,
  p5: P5,
  what: What,
  shop: ShopScene,
  order: OrderScene,
  status: StatusScene,
  pay: PayScene,
  sell: SellScene,
  trust: TrustScene,
  ads: AdsScene,
  easy: EasyScene,
  who: WhoScene,
  price: PriceScene,
  start: StartScene,
  end: EndScene,
};
const ORDER = Object.keys(SCENE_START) as SceneKey[];
const PRE = 0.4;
export const TOTAL_SECONDS_24 = audioDuration + tail;
const NO_CORNER = new Set<SceneKey>(["what", "end"]);
// Chapter changes get a light sweep: problems → Mishtio → features → who → close.
const CHAPTERS: SceneKey[] = ["p1", "what", "shop", "who", "end"];

const cues: Cue[] = [
  ...Object.values(SCENE_START).slice(1).map((i): Cue => [W[i] - 0.45, "whoosh"]),
  ...[30, 32, 34, 50, 52, 54, 157, 158, 159, 202, 203, 204, 206, 207, 232, 234, 258, 260, 385, 388, 393].map((i): Cue => [W[i], "pop"]),
  ...[114, 208, 361, 366, 411].map((i): Cue => [W[i], "ding"]),
];

// Mute the two throat clears (fade 60 ms either side).
const voiceVolume = (frame: number) => {
  const s = frame / 30;
  for (const [a, b] of MUTE) {
    if (s > a - 0.06 && s < b + 0.06) return interpolate(s, [a - 0.06, a, b, b + 0.06], [1, 0, 0, 1], clamp);
  }
  return 1;
};

export const Video24: React.FC = () => {
  const { fps } = useVideoConfig();
  const overlap = T_OUT / fps;
  return (
    <PaletteProvider value={pinkPalette}>
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, top: 0, width: design.width, height: design.height, zoom: design.zoom }}>
          <Background />
          {ORDER.map((key, i) => {
            const Comp = SCENES[key];
            const start = W[SCENE_START[key]];
            const last = i === ORDER.length - 1;
            const to = last ? TOTAL_SECONDS_24 + 1 : W[SCENE_START[ORDER[i + 1]]] - PRE + overlap;
            return (
              <SlideScene key={key} from={Math.max(0, start - PRE)} to={to} first={i === 0} last={last}>
                <Comp />
                {NO_CORNER.has(key) ? null : <Corner at={start - 0.3} />}
              </SlideScene>
            );
          })}
          {CHAPTERS.map((k) => (
            <LightSweep key={k} at={W[SCENE_START[k]] - PRE + 0.15} />
          ))}
        </div>
        <Audio src={staticFile("voiceover-mishtio-explainer.mp3")} volume={voiceVolume} />
        <SfxTrack cues={cues} />
      </AbsoluteFill>
    </PaletteProvider>
  );
};
