import { useCallback, useEffect, useRef, useState } from "react";
import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { Car } from "../components/Car";
import { BOARD_POINTS, CAPTIONS, INSET_POINT, L18, PARTS, PHOTO, SOURCE_ENTRIES, SOURCE_NOTE, SPECS } from "./scene18Layout";

/* ---------- 第三部分 · 车辆端：Fahrzeug ----------
 *
 * 七拍：总览 → 移位 → 翻牌 → 参数 → 三个部件各一拍。
 * 三条引线只在当前部件那一拍出现，前一条随下一步淡出。
 * 引线端点是照片显示框里的归一化坐标，图片裁切/缩放变化时仍然对得上。
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type S = {
  sel: number;
  sub: number;
  flip: number;
  params: number;
  t1: number;
  t2: number;
  t3: number;
  l1: number;
  l2: number;
  l3: number;
  cap: number;
};

const base: S = {
  sel: 0,
  sub: 0,
  flip: 0,
  params: 0,
  t1: 0,
  t2: 0,
  t3: 0,
  l1: 0,
  l2: 0,
  l3: 0,
  cap: 0,
};

const opening = "Die Satelliten senden. Was passiert mit ihrem Signal im Auto? Wir schauen dafür in ein echtes Navigationsgerät.";

const transition =
  "Damit haben wir gesehen, wie Bodenstationen, Satelliten und das Fahrzeug bei der Ortung zusammenarbeiten.";

const scene: Scene<S> = {
  id: "fahrzeug",
  title: "Fahrzeug",
  base,
  steps: [
    // —— 18.1 总览 ——
    {
      scene: 18,
      label: "总览：舞台中央只有汽车图标",
      speak: opening,
    },
    // —— 18.2 移位 ——
    {
      scene: 18,
      label: "汽车移到左半区；名称到右上角，出现 GPS-Empfang und Ortung",
      speak: "Im Auto kommt das Signal an der GPS-Antenne an.",
      patch: { sel: 1, sub: 1, cap: 1 },
      dur: 900,
    },
    // —— 18.3 翻牌 ——
    {
      scene: 18,
      label: "翻到 CIC Basic 主板照片和 GPS 接口局部图",
      speak: "Das ist die Navigationseinheit CIC Basic — geöffnet und von hinten.",
      patch: { flip: 1, cap: 2 },
      dur: 1000,
    },
    // —— 18.4 参数 ——
    {
      scene: 18,
      label: "参数：硬件成本、功耗、寿命一起出现",
      speak:
        "Die drei Werte sind Schätzungen für einen vergleichbaren Ortungsaufbau, nicht für das ganze CIC: etwa 85 bis 100 Dollar, 0,12 bis 0,16 Watt und rund 15 Jahre.",
      patch: { params: 1, cap: 3 },
      dur: 750,
    },
    // —— 18.5 天线接口 ——
    {
      scene: 18,
      label: "部件一：GPS-Antenneneingang；引线连到局部图的蓝色接口",
      speak:
        "Die Fahrzeugantenne nimmt die Funksignale der Satelliten auf. Ein Koaxialkabel führt sie über den blauen Anschluss zum Empfänger.",
      patch: { t1: 1, l1: 1, cap: 4 },
      dur: 800,
    },
    // —— 18.6 GPS 接收模块 ——
    {
      scene: 18,
      label: "部件二：GPS-Empfängermodul；引线连到主板 3 号位置",
      speak:
        "Der Empfänger vergleicht die empfangenen Satellitencodes mit lokal erzeugten Codes. Aus den Laufzeitmessungen berechnet er die Fahrzeugposition.",
      patch: { t2: 1, l1: 0, l2: 1 },
      dur: 800,
    },
    // —— 18.7 横摆角速度传感器 ——
    {
      scene: 18,
      label: "部件三：Gierratensensor；引线连到主板 6 号位置",
      speak: transition,
      patch: { t3: 1, l2: 0, l3: 1, cap: 5 },
      dur: 800,
    },
  ],
};

/* ---------- 汽车主角图标：复用 Car，放大后仍是同一个轮廓 ---------- */

function CarGlyph({ size = 380 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 60) / 140}
      viewBox="-70 -55 140 60"
      fill="none"
      aria-hidden="true"
      focusable={false}
      style={{ display: "block", overflow: "visible" }}
    >
      <Car />
    </svg>
  );
}

type Pt = { x: number; y: number };

/**
 * 一条引线：只有当前部件的线是亮的；编号圆片在部件文字出现后一直留在图上，
 * 于是最后一张完整画面仍能用 10 / 3 / 6 核对三个落点。
 */
function Callout({
  lineOp,
  labelOp,
  active,
  from,
  to,
  label,
}: {
  lineOp: number;
  labelOp: number;
  active: boolean;
  from: Pt;
  to: Pt;
  label: string;
}) {
  if (lineOp < 0.004 && labelOp < 0.004) return null;
  const ring = 9.5;
  const badge = { x: to.x + 22, y: to.y };
  return (
    <g fill="none">
      {lineOp > 0.004 && (
        <g opacity={lineOp}>
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={C.blue} strokeOpacity={0.82} strokeWidth={1.2} />
          <circle cx={from.x} cy={from.y} r={2.4} fill={C.blue} stroke="none" opacity={0.7} />
          <circle cx={to.x} cy={to.y} r={ring} stroke={C.blue} strokeOpacity={0.38} strokeWidth={1.1} />
          <circle cx={to.x} cy={to.y} r={3.6} fill={C.blue} stroke="none" />
        </g>
      )}
      {labelOp > 0.004 && (
        <g opacity={labelOp}>
          <circle
            cx={badge.x}
            cy={badge.y}
            r={11}
            fill={active ? C.blue : C.bg}
            stroke={C.blue}
            strokeOpacity={active ? 1 : 0.55}
            strokeWidth={1}
          />
          <text
            x={badge.x}
            y={badge.y + 3.7}
            textAnchor="middle"
            fontFamily={F.mono}
            fontSize={10}
            fill={active ? C.bg : C.blue}
            stroke="none"
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

/* ---------- 来源弹窗 ---------- */

function SourceDialog({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      data-deck-control
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 40,
        background: "rgba(20,22,27,0.26)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="f18-sources-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 960,
          maxHeight: 730,
          overflow: "auto",
          background: C.bg,
          border: `1px solid ${C.hair}`,
          boxShadow: "0 22px 70px rgba(20,22,27,0.16)",
          padding: "34px 44px 30px",
          position: "relative",
          outline: "none",
        }}
      >
        <button
          type="button"
          aria-label="Quellen schließen"
          onClick={onClose}
          style={{
            position: "absolute",
            right: 22,
            top: 18,
            width: 34,
            height: 34,
            border: `1px solid ${C.hair}`,
            background: "transparent",
            color: C.ink2,
            fontFamily: F.sans,
            fontSize: 22,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          ×
        </button>

        <div style={{ fontFamily: F.sans, fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: C.ink3 }}>
          Technische Umsetzung · Fahrzeug
        </div>
        <h2
          id="f18-sources-title"
          style={{ margin: "8px 0 6px", fontFamily: F.sans, fontSize: 34, fontWeight: 500, letterSpacing: "-0.028em", color: C.ink }}
        >
          Quellen · Fahrzeug
        </h2>
        <p style={{ margin: "0 0 20px", maxWidth: 790, fontFamily: F.sans, fontSize: 14, lineHeight: 1.55, color: C.ink2 }}>
          Öffentliche Einzelpreise und Datenblätter. Die Werte beschreiben einen vergleichbaren Ortungsaufbau, nicht die gesamte
          CIC-Einheit.
        </p>

        <div style={{ borderTop: `1px solid ${C.hair}` }}>
          {SOURCE_ENTRIES.map((src, i) => (
            <div
              key={src.topic}
              style={{
                display: "grid",
                gridTemplateColumns: "28px 160px 1fr",
                gap: 16,
                padding: "13px 0 12px",
                borderBottom: `1px solid ${C.hairSoft}`,
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink3, paddingTop: 2 }}>0{i + 1}</div>
              <div style={{ fontFamily: F.sans, fontSize: 13, fontWeight: 600, color: C.ink, paddingTop: 1 }}>{src.topic}</div>
              <div style={{ fontFamily: F.sans, fontSize: 13, lineHeight: 1.5, color: C.ink2 }}>
                {src.detail}{" "}
                {src.links.map((link, k) => (
                  <span key={link.href}>
                    {k > 0 && <span style={{ color: C.ink3 }}> · </span>}
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="f18-source-link"
                      style={{ color: C.blue, textDecoration: "underline", textUnderlineOffset: 2 }}
                    >
                      {link.label}
                    </a>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            padding: "10px 14px",
            borderLeft: `2px solid ${C.orange}`,
            background: "rgba(222,85,17,0.045)",
            fontFamily: F.sans,
            fontSize: 12.5,
            lineHeight: 1.55,
            color: C.ink2,
          }}
        >
          <strong style={{ color: C.ink, fontWeight: 600 }}>Hinweis.</strong> {SOURCE_NOTE}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24, marginTop: 18 }}>
          <div style={{ fontFamily: F.sans, fontSize: 11.5, lineHeight: 1.5, color: C.ink3 }}>
            Bild: {PHOTO.caption} · {PHOTO.credit}
          </div>
          <div style={{ display: "flex", gap: 18, flex: "0 0 auto" }}>
            <a
              href={PHOTO.creditHref}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="f18-source-link"
              style={{ fontFamily: F.sans, fontSize: 12, color: C.blue, textDecoration: "underline", textUnderlineOffset: 2 }}
            >
              BMW Service Training, S. 66
            </a>
            <a
              href={PHOTO.rearHref}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="f18-source-link"
              style={{ fontFamily: F.sans, fontSize: 12, color: C.blue, textDecoration: "underline", textUnderlineOffset: 2 }}
            >
              CIC, S. 60
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 画面 ---------- */

export function Fahrzeug({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const closeSources = useCallback(() => setSourcesOpen(false), []);

  useEffect(() => {
    setSourcesOpen(false);
  }, [step]);

  const card = L18.card;
  const start = { x: L18.overview.x, y: L18.overview.y };
  const flySize = L18.overview.iconSize;
  const flyH = (flySize * 60) / 140;
  const flyT = clamp01(s.sel / 0.84);
  const flyX = lerp(start.x, card.cx, flyT) - flySize / 2;
  const flyY = lerp(start.y, card.cy, flyT) - flyH / 2;
  const flyOp = 1 - clamp01((s.sel - 0.72) / 0.18);
  const frameOp = clamp01(s.sel / 0.25);
  const frontOp = clamp01((s.sel - 0.69) / 0.2);
  const nameOp = s.sel > 0.002 ? 1 : 0;
  const subOp = clamp01((s.sub - 0.08) / 0.52);
  const paramsOp = clamp01((s.params - 0.04) / 0.5);
  const sourceOp = clamp01((s.params - 0.25) / 0.5);

  const nameX = lerp(start.x, L18.right.x, s.sel);
  const nameY = lerp(L18.overview.labelY, L18.right.nameY, s.sel);
  const nameSize = lerp(26, 40, s.sel);

  const capIndex = Math.min(CAPTIONS.length - 1, Math.max(0, Math.floor(s.cap)));
  const capFrac = clamp01(s.cap - capIndex);
  const capNext = Math.min(CAPTIONS.length - 1, capIndex + 1);

  const boardW = card.w;
  const boardH = card.mainH;
  const gpsPoint = { x: card.x + BOARD_POINTS.gpsModule.x * boardW, y: card.y + BOARD_POINTS.gpsModule.y * boardH };
  const gyroPoint = { x: card.x + BOARD_POINTS.gyro.x * boardW, y: card.y + BOARD_POINTS.gyro.y * boardH };
  const insetContent = {
    x: card.x + L18.inset.x + L18.inset.border,
    y: card.y + L18.inset.y + L18.inset.border,
    w: L18.inset.w - L18.inset.border * 2,
    h: L18.inset.h - L18.inset.border * 2,
  };
  const connPoint = {
    x: insetContent.x + INSET_POINT.x * insetContent.w,
    y: insetContent.y + INSET_POINT.y * insetContent.h,
  };
  const lineStart = (i: number) => ({ x: 786, y: L18.parts.top + i * L18.parts.step + 12 });

  return (
    <section aria-labelledby="f18-title" style={{ position: "absolute", inset: 0 }}>
      <style>{`
        .f18-src-button:hover { color: ${C.ink} !important; border-color: ${C.ink2} !important; }
        .f18-src-button:focus-visible { outline: 2px solid ${C.blue}; outline-offset: 3px; }
        .f18-credit-link:hover, .f18-source-link:hover { color: ${C.ink} !important; }
      `}</style>

      {/* 标题 */}
      <div style={{ position: "absolute", left: L18.header.x, top: L18.header.labelY, fontFamily: F.sans }}>
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: C.ink3 }}>
          Technische Umsetzung
        </div>
        <h1
          id="f18-title"
          style={{ margin: "8px 0 0", fontSize: 64, lineHeight: 1.04, fontWeight: 500, letterSpacing: "-0.035em", color: C.ink }}
        >
          Fahrzeug
        </h1>
      </div>
      <div
        style={{
          position: "absolute",
          left: L18.header.x,
          top: L18.header.ruleY,
          width: 1478 - L18.header.x,
          height: 1,
          background: C.hair,
        }}
      />

      {/* 总览：舞台中央只有汽车 */}
      <div
        style={{
          position: "absolute",
          left: L18.overview.x - 190,
          top: L18.overview.y - (L18.overview.iconSize * 60) / 280,
          width: 380,
          opacity: s.sel > 0.002 ? 0 : 1,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", height: (L18.overview.iconSize * 60) / 140 }}>
          <CarGlyph size={L18.overview.iconSize} />
        </div>
        <div
          style={{
            marginTop: 25,
            textAlign: "center",
            fontFamily: F.sans,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: C.ink,
            whiteSpace: "nowrap",
          }}
        >
          Fahrzeug
        </div>
      </div>

      {/* 飞向左半区的汽车图标 */}
      {s.sel > 0.002 && flyOp > 0.004 && (
        <div style={{ position: "absolute", left: flyX, top: flyY, width: flySize, height: flyH, opacity: flyOp, pointerEvents: "none" }}>
          <CarGlyph size={flySize} />
        </div>
      )}

      {/* 名称：从汽车下方移到右栏顶部 */}
      {nameOp > 0.004 && (
        <h2
          style={{
            position: "absolute",
            left: nameX,
            top: nameY,
            transform: `translateX(${-50 * (1 - s.sel)}%)`,
            margin: 0,
            opacity: nameOp,
            fontFamily: F.sans,
            fontSize: nameSize,
            fontWeight: 500,
            letterSpacing: "-0.028em",
            lineHeight: 1.08,
            color: C.ink,
            whiteSpace: "nowrap",
          }}
        >
          Fahrzeug
        </h2>
      )}

      {/* 标题下方的小标题 */}
      {subOp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: L18.right.x,
            top: L18.right.subY,
            opacity: subOp,
            fontFamily: F.sans,
            fontSize: 17,
            letterSpacing: "-0.012em",
            color: C.ink2,
          }}
        >
          GPS-Empfang und Ortung
        </div>
      )}

      {/* 左侧详情卡片：正面汽车，背面 CIC 主板 + 背面接口局部 */}
      {frameOp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: card.x,
            top: card.y,
            width: card.w,
            height: card.h,
            opacity: frameOp,
            perspective: 1500,
            pointerEvents: s.sel > 0.94 && s.flip > 0.5 ? "auto" : "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transform: `rotateY(${s.flip * 180}deg)`,
            }}
          >
            {/* 正面 */}
            <div
              aria-hidden={s.flip > 0.5}
              aria-label="Fahrzeug: schematische Darstellung"
              role="img"
              style={{
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                background: "rgba(255,255,255,0.34)",
                border: `1px solid ${C.hair}`,
                overflow: "hidden",
                opacity: frontOp,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 16,
                  top: 13,
                  fontFamily: F.mono,
                  fontSize: 9.5,
                  letterSpacing: "0.08em",
                  color: C.ink3,
                }}
              >
                FAHRZEUG
              </div>
              <div
                style={{
                  position: "absolute",
                  right: 16,
                  top: 13,
                  fontFamily: F.sans,
                  fontSize: 9.5,
                  letterSpacing: "0.13em",
                  textTransform: "uppercase",
                  color: C.ink3,
                }}
              >
                Schema
              </div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <CarGlyph size={380} />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 16,
                  bottom: 13,
                  fontFamily: F.sans,
                  fontSize: 10.5,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: C.ink3,
                }}
              >
                GPS
              </div>
            </div>

            {/* 背面 */}
            <div
              aria-hidden={s.flip <= 0.5}
              style={{
                position: "absolute",
                inset: 0,
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                background: C.bg,
                border: `1px solid ${C.hair}`,
                overflow: "hidden",
              }}
            >
              <img
                src={PHOTO.board.src}
                alt={PHOTO.board.alt}
                draggable={false}
                style={{
                  display: "block",
                  width: "100%",
                  height: boardH,
                  objectFit: "cover",
                  objectPosition: "50% 50%",
                  filter: "saturate(0.92) contrast(0.98)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: L18.inset.x,
                  top: L18.inset.y,
                  width: L18.inset.w,
                  height: L18.inset.h,
                  border: `${L18.inset.border}px solid #FFFFFF`,
                  boxSizing: "border-box",
                  background: C.bg,
                  boxShadow: "0 3px 12px rgba(20,22,27,0.16)",
                  overflow: "hidden",
                }}
              >
                <img
                  src={PHOTO.rear.src}
                  alt={PHOTO.rear.alt}
                  draggable={false}
                  style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 50%" }}
                />
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: L18.card.captionH,
                  padding: "10px 16px 9px",
                  borderTop: `1px solid ${C.hairSoft}`,
                  background: C.bg,
                  fontFamily: F.sans,
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    lineHeight: 1.3,
                    color: C.ink,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {PHOTO.caption}
                </div>
                <div style={{ marginTop: 4, fontSize: 10.2, lineHeight: 1.4, color: C.ink3 }}>
                  <a
                    className="f18-credit-link"
                    href={PHOTO.creditHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    tabIndex={s.sel > 0.94 && s.flip > 0.5 ? 0 : -1}
                    style={{ color: C.ink2, textDecoration: "underline", textUnderlineOffset: 2 }}
                  >
                    Foto: {PHOTO.credit}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 引线：当前部件的一根在前，前一根随 l 字段淡出 */}
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
        <Callout lineOp={s.l1} labelOp={s.t1} active={s.l1 > 0.5} from={lineStart(0)} to={connPoint} label="10" />
        <Callout lineOp={s.l2} labelOp={s.t2} active={s.l2 > 0.5} from={lineStart(1)} to={gpsPoint} label="3" />
        <Callout lineOp={s.l3} labelOp={s.t3} active={s.l3 > 0.5} from={lineStart(2)} to={gyroPoint} label="6" />
      </svg>

      {/* 参数 */}
      {paramsOp > 0.004 && (
        <div style={{ position: "absolute", left: L18.right.x, top: L18.paramsLabelY, width: L18.right.w, opacity: paramsOp }}>
          <div style={{ fontFamily: F.sans, fontSize: 10.5, letterSpacing: "0.08em", color: C.ink3 }}>
            Ortungshardware · Vergleichsaufbau
          </div>
        </div>
      )}
      {paramsOp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: L18.right.x,
            top: L18.params.top,
            width: L18.right.w,
            opacity: paramsOp,
            transform: `translateY(${(1 - clamp01(s.params)) * 7}px)`,
          }}
        >
          {SPECS.map((spec) => (
            <div
              key={spec.label}
              style={{
                display: "grid",
                gridTemplateColumns: `${L18.params.labelW}px 1fr`,
                columnGap: 18,
                minHeight: L18.params.row,
                padding: "8px 0 7px",
                borderBottom: `1px solid ${C.hairSoft}`,
                alignItems: "start",
              }}
            >
              <div
                style={{
                  paddingTop: 3,
                  fontFamily: F.sans,
                  fontSize: 9.2,
                  fontWeight: 500,
                  letterSpacing: "0.11em",
                  lineHeight: 1.35,
                  textTransform: "uppercase",
                  color: C.ink3,
                }}
              >
                {spec.label}
              </div>
              <div style={{ minWidth: 0 }}>
                <div
                  style={{ fontFamily: F.sans, fontSize: 18, lineHeight: 1.2, fontWeight: 500, letterSpacing: "-0.012em", color: C.ink }}
                >
                  {spec.value}
                </div>
                <div style={{ marginTop: 3, fontFamily: F.sans, fontSize: 11.5, lineHeight: 1.35, color: C.ink2 }}>{spec.qualifier}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 三个部件：固定行高，逐条出现 */}
      {s.sel > 0.002 && (
        <>
          <div
            style={{
              position: "absolute",
              left: L18.right.x,
              top: L18.parts.labelY,
              opacity: clamp01(s.t1 * 1.4),
              fontFamily: F.sans,
              fontSize: 9.2,
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: C.ink3,
            }}
          >
            Bauteile im Signalweg
          </div>
          {PARTS.map((part, i) => {
            const v = i === 0 ? s.t1 : i === 1 ? s.t2 : s.t3;
            const op = clamp01(v * 1.2);
            if (op < 0.004) return null;
            return (
              <div
                key={part.name}
                style={{
                  position: "absolute",
                  left: L18.right.x,
                  top: L18.parts.top + i * L18.parts.step,
                  width: L18.right.w,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: op,
                  transform: `translateY(${(1 - clamp01(v)) * 8}px)`,
                }}
              >
                <div style={{ flex: "0 0 24px", paddingTop: 4, fontFamily: F.mono, fontSize: 10, letterSpacing: "0.08em", color: C.ink3 }}>
                  0{i + 1}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{ fontFamily: F.sans, fontSize: 16, lineHeight: 1.25, fontWeight: 600, letterSpacing: "-0.008em", color: C.ink }}
                  >
                    {part.name}
                  </div>
                  <div style={{ marginTop: 4, maxWidth: 610, fontFamily: F.sans, fontSize: 14, lineHeight: 1.36, color: C.ink2 }}>
                    {part.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* Quellen */}
      {s.params > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: L18.source.x,
            top: L18.source.y,
            opacity: sourceOp,
            pointerEvents: s.params > 0.6 ? "auto" : "none",
          }}
        >
          <button
            className="f18-src-button"
            type="button"
            aria-haspopup="dialog"
            onClick={() => setSourcesOpen(true)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "3px 0 5px",
              background: "transparent",
              border: "none",
              borderBottom: `1px solid ${C.hair}`,
              color: C.ink3,
              cursor: "pointer",
              fontFamily: F.sans,
              fontSize: 12,
              letterSpacing: "0.08em",
            }}
          >
            Quellen
            <span aria-hidden="true" style={{ fontFamily: F.mono, fontSize: 10, color: C.ink3 }}>
              ↗
            </span>
          </button>
        </div>
      )}

      {/* 底部字幕 */}
      <div
        style={{
          position: "absolute",
          left: L18.caption.x,
          top: L18.caption.y,
          width: L18.caption.w,
          height: 50,
          fontFamily: F.sans,
          fontSize: 36,
          lineHeight: 1.15,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: C.ink,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 1 - capFrac,
            transform: `translateY(${-8 * capFrac}px)`,
            whiteSpace: "nowrap",
          }}
        >
          {CAPTIONS[capIndex]}
        </div>
        {capFrac > 0.001 && capNext !== capIndex && (
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              opacity: capFrac,
              transform: `translateY(${(1 - capFrac) * 8}px)`,
              whiteSpace: "nowrap",
            }}
          >
            {CAPTIONS[capNext]}
          </div>
        )}
      </div>

      {sourcesOpen && <SourceDialog onClose={closeSources} />}
    </section>
  );
}

export { scene as fahrzeugScene };
