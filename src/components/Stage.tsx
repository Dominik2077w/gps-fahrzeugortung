import { useEffect, useState, type ReactNode } from "react";
import { C, H, W } from "../tokens";

/** 1600×900 的逻辑舞台，等比缩放并居中，保证投影上构图与设计稿一致。 */
export function Stage({ children }: { children: ReactNode }) {
  const [k, setK] = useState(1);
  useEffect(() => {
    const fit = () => setK(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: C.bg,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: W,
          height: H,
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) scale(${k})`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </div>
    </div>
  );
}
