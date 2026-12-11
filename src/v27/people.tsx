// Flat 2D busts for the "মিষ্টি আপুর কেক ব্যবসার ক্লাস" reels: তানিয়া, মিষ্টি আপু and a customer.
// The whole voice is one narrator, so the face that talks (mouth moving on the spoken words) and the
// name under it tell the viewer who is speaking. Drawn in SVG so they stay sharp at 4K.
import React from "react";
import { useCurrentFrame } from "remotion";
import { fonts } from "../theme";

export type Who = "tania" | "apu" | "sumaiya" | "rumana" | "nila";
export const NAME: Record<Who, string> = { tania: "তানিয়া", apu: "মিষ্টি আপু", sumaiya: "সুমাইয়া", rumana: "রুমানা আপা", nila: "নীলা" };

type Look = { bg: string; skin: string; hair: string; cloth: string; trim: string };
const LOOK: Record<Who, Look> = {
  tania: { bg: "#FCE7F3", skin: "#F1C3A0", hair: "#2A1A16", cloth: "#F472B6", trim: "#FBCFE8" },
  apu: { bg: "#FFE4E6", skin: "#E3AE88", hair: "#33201A", cloth: "#9D174D", trim: "#F59E0B" },
  sumaiya: { bg: "#FEF3C7", skin: "#F3C9A6", hair: "#3A2418", cloth: "#F59E0B", trim: "#FDE68A" },
  nila: { bg: "#FBEFD5", skin: "#EDBE98", hair: "#1E1412", cloth: "#1C1517", trim: "#D4AF37" },
  rumana: { bg: "#EDE9FE", skin: "#E9B894", hair: "#7C3AED", cloth: "#8B5CF6", trim: "#C4B5FD" },
};
const PHASE: Record<Who, number> = { tania: 0, apu: 41, sumaiya: 77, rumana: 23, nila: 59 };

// `talk` 0..1 opens the mouth; eyes blink on their own every ~3.6 s.
export const Avatar: React.FC<{ who: Who; size: number; talk?: number; mood?: "calm" | "worried" | "happy"; style?: React.CSSProperties }> = ({
  who,
  size,
  talk = 0,
  mood = "calm",
  style,
}) => {
  const frame = useCurrentFrame();
  const L = LOOK[who];
  const cyc = (frame + PHASE[who]) % 108;
  const blink = cyc < 4 ? 0.12 : 1;
  const mouthRy = 1.6 + talk * 4.2;
  const id = `clip-${who}`;
  const brow = mood === "worried" ? 3 : 0;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ display: "block", ...style }}>
      <defs>
        <clipPath id={id}>
          <circle cx="60" cy="60" r="58" />
        </clipPath>
      </defs>
      <circle cx="60" cy="60" r="58" fill={L.bg} />
      <g clipPath={`url(#${id})`}>
        {/* hair behind the head */}
        {who === "nila" ? <path d="M33 52 Q32 22 60 20 Q88 22 87 52 L92 100 Q76 104 60 102 Q44 104 28 100 Z" fill={L.hair} /> : null}
        {who === "sumaiya" ? <path d="M33 52 Q32 22 60 20 Q88 22 87 52 L90 92 Q76 98 60 96 Q44 98 30 92 Z" fill={L.hair} /> : null}
        {who === "tania" ? <path d="M36 54 Q34 24 60 22 Q86 24 84 54 L84 80 Q60 86 36 80 Z" fill={L.hair} /> : null}
        {who === "apu" ? <circle cx="60" cy="24" r="12" fill={L.hair} /> : null}
        {/* Rumana's scarf: drawn behind and around the face */}
        {who === "rumana" ? <path d="M30 62 Q28 24 60 22 Q92 24 90 62 L94 100 Q60 110 26 100 Z" fill={L.hair} /> : null}
        {/* body */}
        <rect x="52" y="76" width="16" height="16" fill={L.skin} />
        <ellipse cx="60" cy="122" rx="46" ry="36" fill={L.cloth} />
        {who === "apu" ? <path d="M20 108 Q52 84 92 118" stroke={L.trim} strokeWidth="5" fill="none" /> : null}
        {who === "tania" ? <path d="M34 104 Q60 92 86 104" stroke={L.trim} strokeWidth="6" fill="none" opacity="0.9" /> : null}
        {/* face */}
        <ellipse cx="60" cy="58" rx="22" ry="25" fill={L.skin} />
        {/* front hair */}
        {who === "apu" ? <path d="M38 54 Q38 32 60 32 Q82 32 82 54 Q74 40 60 41 Q46 40 38 54 Z" fill={L.hair} /> : null}
        {who === "tania" ? <path d="M38 52 Q40 32 60 32 Q80 32 82 52 Q70 38 58 42 Q46 44 38 52 Z" fill={L.hair} /> : null}
        {who === "nila" ? <path d="M37 54 Q38 30 60 30 Q84 30 83 54 Q72 36 56 40 Q44 42 37 54 Z" fill={L.hair} /> : null}
        {who === "nila" ? <path d="M30 108 Q60 96 90 108" stroke={L.trim} strokeWidth="3" fill="none" /> : null}
        {who === "nila" ? <circle cx="37.5" cy="66" r="3.2" fill={L.trim} /> : null}
        {who === "nila" ? <circle cx="82.5" cy="66" r="3.2" fill={L.trim} /> : null}
        {who === "sumaiya" ? <path d="M37 54 Q38 30 60 30 Q84 30 83 54 Q76 38 62 40 Q48 40 37 54 Z" fill={L.hair} /> : null}
        {who === "rumana" ? <path d="M36 60 Q36 30 60 30 Q84 30 84 60 Q80 38 60 37 Q40 38 36 60 Z" fill={L.hair} /> : null}
        {who === "rumana" ? <path d="M36 42 Q60 26 84 42" stroke={L.trim} strokeWidth="3" fill="none" /> : null}
        {/* light orna over Tania's head */}
        {who === "tania" ? <path d="M30 60 Q30 18 60 16 Q90 18 90 60 Q86 30 60 28 Q34 30 30 60 Z" fill={L.trim} opacity="0.85" /> : null}
        {/* eyes */}
        <ellipse cx="51.5" cy="58" rx="2.6" ry={2.8 * blink} fill="#2A1A16" />
        <ellipse cx="68.5" cy="58" rx="2.6" ry={2.8 * blink} fill="#2A1A16" />
        <path d={`M46 ${51 - brow} Q51.5 ${48 + brow} 57 51`} stroke="#2A1A16" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d={`M63 51 Q68.5 ${48 + brow} 74 ${51 - brow}`} stroke="#2A1A16" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {who === "apu" ? (
          <g stroke="#3B1A10" strokeWidth="1.6" fill="none">
            <circle cx="51.5" cy="58" r="6.2" />
            <circle cx="68.5" cy="58" r="6.2" />
            <path d="M57.7 58 L62.3 58" />
          </g>
        ) : null}
        {/* cheeks + mouth */}
        <circle cx="46" cy="67" r="3.6" fill="#F472B6" opacity="0.28" />
        <circle cx="74" cy="67" r="3.6" fill="#F472B6" opacity="0.28" />
        {mood === "happy" && talk < 0.1 ? (
          <path d="M53 70 Q60 77 67 70" stroke="#9F1239" strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : (
          <ellipse cx="60" cy="71" rx={4.6 - talk} ry={mouthRy} fill="#9F1239" />
        )}
      </g>
      <circle cx="60" cy="60" r="57" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
    </svg>
  );
};

export const NameTag: React.FC<{ who: Who }> = ({ who }) => (
  <div
    style={{
      padding: "4px 16px",
      borderRadius: 999,
      background: who === "apu" ? "linear-gradient(90deg, #E11D74, #F472B6)" : "rgba(255,255,255,0.95)",
      color: who === "apu" ? "white" : "#7A2E4F",
      boxShadow: "0 6px 16px rgba(131,24,67,0.12)",
      fontFamily: fonts.body,
      fontWeight: 600,
      fontSize: 24,
      whiteSpace: "nowrap",
    }}
  >
    {NAME[who]}
  </div>
);
