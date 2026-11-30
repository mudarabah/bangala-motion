// Device frames for real Mishtio screen captures (public/products/mishtio-site/*.jpg):
// a glass browser window and a glass phone. Both can pan a tall capture between two times,
// which reads like a screen recording of someone scrolling.
import React from "react";
import { Img, staticFile } from "remotion";
import { Glass, useProgress, usePalette } from "../components/kit";

export const shot = (name: string) => staticFile(`products/mishtio-site/${name}.jpg`);

type Pan = { from?: number; to?: number; y0?: number; y1?: number };

// `y0`/`y1` are how far the capture is scrolled, in pixels of the frame's own width scale.
const usePan = ({ from = 0, to = 0, y0 = 0, y1 = 0 }: Pan) => {
  const k = useProgress(from, to);
  return y0 + (y1 - y0) * k;
};

export const BrowserShot: React.FC<
  Pan & { src: string; width: number; height: number; url?: string; zoom?: number; x?: number; style?: React.CSSProperties; children?: React.ReactNode }
> = ({ src, width, height, url = "mishtio.com", zoom = 1, x = 0, style, children, ...pan }) => {
  const pal = usePalette();
  const y = usePan(pan);
  const bar = 46;
  return (
    <Glass style={{ width, height, padding: 0, overflow: "hidden", borderRadius: 26, ...style }}>
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 9, padding: "0 18px", borderBottom: `1px solid ${pal.lineSoft}`, background: "rgba(255,255,255,0.86)" }}>
        {["#F87171", "#FBBF24", "#34D399"].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 99, background: c }} />
        ))}
        <div style={{ marginLeft: 14, flex: 1, height: 26, borderRadius: 13, background: pal.tintSoft, boxShadow: `inset 0 0 0 1px ${pal.lineSoft}`, display: "flex", alignItems: "center", paddingLeft: 14, fontFamily: "Inter, sans-serif", fontSize: 14, color: pal.inkMuted }}>
          {url}
        </div>
      </div>
      <div style={{ position: "relative", height: height - bar, overflow: "hidden", background: "white" }}>
        <Img src={shot(src)} style={{ position: "absolute", left: -x, top: -y, width: width * zoom, display: "block" }} />
        {children}
      </div>
    </Glass>
  );
};

export const PhoneShot: React.FC<Pan & { src: string; width: number; height?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({
  src,
  width,
  height = width * 2.05,
  style,
  children,
  ...pan
}) => {
  const y = usePan(pan);
  return (
    <Glass style={{ width, height, padding: 10, borderRadius: width * 0.14, background: "rgba(255,255,255,0.92)", ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: width * 0.11, overflow: "hidden", background: "white" }}>
        <Img src={shot(src)} style={{ position: "absolute", left: 0, top: -y, width: "100%", display: "block" }} />
        <div style={{ position: "absolute", left: "50%", top: 8, width: width * 0.28, height: 20, marginLeft: -width * 0.14, borderRadius: 99, background: "#1F1A1C" }} />
        {children}
      </div>
    </Glass>
  );
};

// A soft pink ring that pulls the eye to one spot of a capture.
export const Spot: React.FC<{ x: number; y: number; w: number; h: number; on: number }> = ({ x, y, w, h, on }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 16,
      border: "4px solid #E11D74",
      boxShadow: "0 0 0 8px rgba(244,114,182,0.25)",
      opacity: on,
      transform: `scale(${0.94 + 0.06 * on})`,
    }}
  />
);
