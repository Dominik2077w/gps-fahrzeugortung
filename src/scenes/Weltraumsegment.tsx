import { useCallback, useEffect, useRef, useState } from "react";
import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { Satellite } from "../components/Satellite";
import { CAPTIONS, L17, SAT, SOURCE_ENTRIES, SOURCE_NOTE, type Photo } from "./scene17Layout";

/* ---------- 第三部分 · 空间段：GPS III SV01 „Vespucci“ ----------
 *
 * 十拍：总览 → 移位 → 翻牌 → 参数 → 五个部件 → 收尾。
 * 右侧每一行都占固定高度，参数和部件逐条出现时整列不跳。
 * 页面结构、翻牌方式和 Quellen 入口沿用 Bodensegment。
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type S = {
  sel: number;
  model: number;
  flip: number;
  params: number;
  c1: number;
  c2: number;
  c3: number;
  c4: number;
  c5: number;
  cap: number;
};

const base: S = {
  sel: 0,
  model: 0,
  flip: 0,
  params: 0,
  c1: 0,
  c2: 0,
  c3: 0,
  c4: 0,
  c5: 0,
  cap: 0,
};

const opening =
  "Am Boden wurden die Navigationsdaten berechnet und hochgeladen. Jetzt schauen wir uns an, was ein Satellit daraus macht. Unser Beispiel ist der erste GPS-III-Satellit, „Vespucci“.";

const closing = "Jetzt sind Zeitinformation und Bahndaten im Signal. Was braucht das Auto, um daraus seine eigene Position zu berechnen?";

const scene: Scene<S> = {
  id: "weltraumsegment",
  title: "Weltraumsegment",
  base,
  steps: [
    // —— 17.1 总览 ——
    {
      scene: 17,
      label: "总览：画面中央只有一颗卫星",
      speak: opening,
    },
    // —— 17.2 移位 ——
    {
      scene: 17,
      label: "卫星图标移到左半区；名称移到右栏顶部，出现型号",
      speak: "Vespucci ist der erste Satellit der GPS-III-Generation.",
      patch: { sel: 1, model: 1, cap: 1 },
      dur: 900,
    },
    // —— 17.3 翻牌 ——
    {
      scene: 17,
      label: "沿竖轴翻到 GPS III 系列的实拍照片",
      speak: "Das Foto zeigt einen Satelliten aus derselben GPS-III-Baureihe. Rechts im Bild sehen wir einen Solarzellenflügel.",
      patch: { flip: 1, cap: 2 },
      dur: 1000,
    },
    // —— 17.4 参数 ——
    {
      scene: 17,
      label: "参数：采购、发射、设计寿命三行一起出现",
      speak:
        "Die 270 Millionen US-Dollar sind ein Seriendurchschnitt für acht Satelliten; der Start kostete 89,4 Millionen. Die Designvorgabe liegt bei 15 Jahren.",
      patch: { params: 1, cap: 3 },
      dur: 750,
    },
    // —— 17.5–17.9 五个部件 ——
    {
      scene: 17,
      label: "部件一：S-Band-Antenne",
      speak:
        "Die S-Band-Antenne verbindet den Satelliten mit der Bodenkontrolle: Daten und Befehle kommen herein, Zustandsdaten gehen zurück.",
      patch: { c1: 1, cap: 4 },
      dur: 700,
    },
    {
      scene: 17,
      label: "部件二：Rubidium-Atomuhr",
      speak:
        "Die Resonanz von Rubidiumatomen stabilisiert einen Quarzoszillator. So hat das Navigationssignal eine präzise Zeitbasis. GPS III hat drei Rubidium-Atomuhren an Bord.",
      patch: { c2: 1 },
      dur: 700,
    },
    {
      scene: 17,
      label: "部件三：Navigationsprozessor (MDU)",
      speak:
        "Er erzeugt aus dem Uhrentakt den Messcode und kombiniert ihn mit der Navigationsnachricht. Der Empfänger kann damit die Signallaufzeit bestimmen und Bahndaten auslesen.",
      patch: { c3: 1 },
      dur: 700,
    },
    {
      scene: 17,
      label: "部件四：L-Band-Sendeantenne",
      speak:
        "Die L-Band-Antenne strahlt das GPS-Signal zur Erde — zu den Nutzern. Die S-Band-Antenne bleibt die Verbindung zur Bodenkontrolle.",
      patch: { c4: 1 },
      dur: 700,
    },
    {
      scene: 17,
      label: "部件五：Solarzellenflügel",
      speak: "Solarzellen wandeln Sonnenlicht in Strom um und versorgen damit die Bordelektronik.",
      patch: { c5: 1 },
      dur: 700,
    },
    // —— 17.10 收尾 ——
    {
      scene: 17,
      label: "保留完整详情，过渡到车载接收机",
      speak: closing,
      patch: { cap: 5 },
      dur: 700,
    },
  ],
};

/* ---------- 卫星主角图标：同一个 Satellite 图形，放大后保持细线 ---------- */

function SatelliteGlyph({ size = 300, opacity = 1 }: { size?: number; opacity?: number }) {
  return (
    <svg
      width={size}
      height={(size * 180) / 280}
      viewBox="-140 -120 280 180"
      fill="none"
      aria-hidden="true"
      focusable={false}
      style={{ display: "block", overflow: "visible" }}
    >
      <Satellite p={{ x: 0, y: 0 }} o={opacity} k={5} thin detail />
    </svg>
  );
}

/* ---------- 来源弹窗 ---------- */

function SourceDialog({ photo, onClose }: { photo: Photo; onClose: () => void }) {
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
        aria-labelledby="w17-sources-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 960,
          maxHeight: 742,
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
          Weltraumsegment · GPS III
        </div>
        <h2
          id="w17-sources-title"
          style={{ margin: "8px 0 6px", fontFamily: F.sans, fontSize: 34, fontWeight: 500, letterSpacing: "-0.028em", color: C.ink }}
        >
          Quellen · GPS III SV01
        </h2>
        <p style={{ margin: "0 0 20px", maxWidth: 790, fontFamily: F.sans, fontSize: 14, lineHeight: 1.55, color: C.ink2 }}>
          Öffentliche Angaben zu Beschaffung, Start und Aufbau. Die Preise sind Serien- bzw. Missionskosten, keine Einzelrechnung für SV01.
        </p>

        <div style={{ borderTop: `1px solid ${C.hair}` }}>
          {SOURCE_ENTRIES.map((src, i) => (
            <div
              key={src.topic}
              style={{
                display: "grid",
                gridTemplateColumns: "28px 165px 1fr",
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
                      className="w17-source-link"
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
            Bild: {photo.caption}
          </div>
          <div style={{ display: "flex", gap: 18, flex: "0 0 auto" }}>
            <a
              href={photo.creditHref}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w17-source-link"
              style={{ fontFamily: F.sans, fontSize: 12, color: C.blue, textDecoration: "underline", textUnderlineOffset: 2 }}
            >
              {photo.credit}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 画面 ---------- */

export function Weltraumsegment({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const closeSources = useCallback(() => setSourcesOpen(false), []);

  useEffect(() => {
    setSourcesOpen(false);
  }, [step]);

  const card = L17.card;
  const start = { x: L17.overview.x, y: L17.overview.y };

  const flySize = L17.overview.iconSize;
  const flyH = (flySize * 180) / 280;
  // 位置先落位、显隐后交接：避免卡片正面和飞行图标在最后 20% 里重影。
  const flyT = clamp01(s.sel / 0.84);
  const flyX = lerp(start.x, card.cx, flyT) - flySize / 2;
  const flyY = lerp(start.y, card.cy, flyT) - flyH / 2;
  const flyOp = 1 - clamp01((s.sel - 0.72) / 0.18);
  const frameOp = clamp01(s.sel / 0.25);
  const frontOp = clamp01((s.sel - 0.69) / 0.2);
  const nameOp = s.sel > 0.002 ? 1 : 0;
  const modelOp = clamp01((s.model - 0.08) / 0.52);
  const paramsOp = clamp01((s.params - 0.04) / 0.5);
  const sourceOp = clamp01((s.params - 0.25) / 0.5);

  const nameX = lerp(start.x, L17.right.x, s.sel);
  const nameY = lerp(L17.overview.labelY, L17.right.nameY, s.sel);
  const nameSize = lerp(26, 40, s.sel);

  const capIndex = Math.min(CAPTIONS.length - 1, Math.max(0, Math.floor(s.cap)));
  const capFrac = clamp01(s.cap - capIndex);
  const capNext = Math.min(CAPTIONS.length - 1, capIndex + 1);

  return (
    <section aria-labelledby="w17-title" style={{ position: "absolute", inset: 0 }}>
      <style>{`
        .w17-src-button:hover { color: ${C.ink} !important; border-color: ${C.ink2} !important; }
        .w17-src-button:focus-visible { outline: 2px solid ${C.blue}; outline-offset: 3px; }
        .w17-credit-link:hover, .w17-source-link:hover { color: ${C.ink} !important; }
      `}</style>

      {/* 标题 */}
      <div style={{ position: "absolute", left: L17.header.x, top: L17.header.labelY, fontFamily: F.sans }}>
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: C.ink3 }}>
          Technische Umsetzung
        </div>
        <h1
          id="w17-title"
          style={{ margin: "8px 0 0", fontSize: 64, lineHeight: 1.04, fontWeight: 500, letterSpacing: "-0.035em", color: C.ink }}
        >
          Weltraumsegment
        </h1>
      </div>
      <div
        style={{
          position: "absolute",
          left: L17.header.x,
          top: L17.header.ruleY,
          width: 1478 - L17.header.x,
          height: 1,
          background: C.hair,
        }}
      />

      {/* 总览：舞台中央只有一颗卫星 */}
      <div
        style={{
          position: "absolute",
          left: L17.overview.x - 170,
          top: L17.overview.y - (L17.overview.iconSize * 180) / 560,
          width: 340,
          opacity: s.sel > 0.002 ? 0 : 1,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", height: (L17.overview.iconSize * 180) / 280 }}>
          <SatelliteGlyph size={L17.overview.iconSize} />
        </div>
        <div
          style={{
            marginTop: 21,
            textAlign: "center",
            fontFamily: F.sans,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: C.ink,
            whiteSpace: "nowrap",
          }}
        >
          {SAT.name}
        </div>
      </div>

      {/* 移向卡片的图标 */}
      {s.sel > 0.002 && flyOp > 0.004 && (
        <div style={{ position: "absolute", left: flyX, top: flyY, width: flySize, height: flyH, opacity: flyOp, pointerEvents: "none" }}>
          <SatelliteGlyph size={flySize} />
        </div>
      )}

      {/* 名称：从卫星下方移到右栏顶部 */}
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
          {SAT.name}
        </h2>
      )}

      {/* 型号和首飞信息 */}
      {modelOp > 0.004 && (
        <div style={{ position: "absolute", left: L17.right.x, top: L17.right.modelY, opacity: modelOp }}>
          <div style={{ fontFamily: F.sans, fontSize: 18, fontWeight: 500, letterSpacing: "-0.012em", color: C.ink }}>{SAT.model}</div>
          <div style={{ marginTop: 7, fontFamily: F.sans, fontSize: 10.5, letterSpacing: "0.08em", color: C.ink3 }}>{SAT.meta}</div>
        </div>
      )}

      {/* 左侧详情卡片：正面卫星图形，背面总装照片 */}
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
              aria-label={`${SAT.model}: schematische Darstellung`}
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
                GPS III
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
                <SatelliteGlyph size={340} />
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
                SV01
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
                src={SAT.photo.src}
                alt={SAT.photo.alt}
                draggable={false}
                style={{
                  display: "block",
                  width: "100%",
                  height: card.h - 86,
                  marginTop: 6,
                  objectFit: "contain",
                  filter: "saturate(0.92) contrast(0.98)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 80,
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
                  {SAT.photo.caption}
                </div>
                <div style={{ marginTop: 4, fontSize: 10.2, lineHeight: 1.4, color: C.ink3 }}>
                  <a
                    className="w17-credit-link"
                    href={SAT.photo.creditHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    tabIndex={s.sel > 0.94 && s.flip > 0.5 ? 0 : -1}
                    style={{ color: C.ink2, textDecoration: "underline", textUnderlineOffset: 2 }}
                  >
                    Bildquelle: {SAT.photo.credit}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 参数 */}
      {paramsOp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: L17.right.x,
            top: L17.params.top,
            width: L17.right.w,
            opacity: paramsOp,
            transform: `translateY(${(1 - clamp01(s.params)) * 7}px)`,
          }}
        >
          {SAT.specs.map((spec) => (
            <div
              key={spec.label}
              style={{
                display: "grid",
                gridTemplateColumns: `${L17.params.labelW}px 1fr`,
                columnGap: 18,
                minHeight: L17.params.row,
                padding: "9px 0 8px",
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
                  letterSpacing: "0.12em",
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

      {/* 部件：固定行高，逐条出现 */}
      {s.sel > 0.002 && (
        <>
          <div
            style={{
              position: "absolute",
              left: L17.right.x,
              top: L17.parts.labelY,
              opacity: clamp01(s.c1 * 1.4),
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
          {SAT.parts.map((part, i) => {
            const v = i === 0 ? s.c1 : i === 1 ? s.c2 : i === 2 ? s.c3 : i === 3 ? s.c4 : s.c5;
            const op = clamp01(v * 1.2);
            if (op < 0.004) return null;
            return (
              <div
                key={part.name}
                style={{
                  position: "absolute",
                  left: L17.right.x,
                  top: L17.parts.top + i * L17.parts.step,
                  width: L17.right.w,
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
                    style={{ fontFamily: F.sans, fontSize: 15, lineHeight: 1.25, fontWeight: 600, letterSpacing: "-0.008em", color: C.ink }}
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
            left: L17.source.x,
            top: L17.source.y,
            opacity: sourceOp,
            pointerEvents: s.params > 0.6 ? "auto" : "none",
          }}
        >
          <button
            className="w17-src-button"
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
          left: L17.caption.x,
          top: L17.caption.y,
          width: L17.caption.w,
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

      {sourcesOpen && <SourceDialog photo={SAT.photo} onClose={closeSources} />}
    </section>
  );
}

export { scene as weltraumsegmentScene };
