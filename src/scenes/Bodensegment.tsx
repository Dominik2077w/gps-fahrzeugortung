import { useCallback, useEffect, useRef, useState } from "react";
import { C, F } from "../tokens";
import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { CAPTIONS, DEVICES, L16, type Device } from "./scene16Layout";
import { DeviceIcon } from "./BodensegmentIcons";

/* ---------- 第三部分 · 地面系统：Bodensegment ----------
 *
 * 三种设施共用一套节拍：选中 → 翻牌 → 三条功能 → 参数 → 回到总览。
 * 每个设备有自己的选择权重（msel / hsel / usel），所以倒退时不会把上一台设备
 * 的卡面“变”成下一台：前一台在自己的权重里淡出，下一台在自己的权重里淡入。
 * 其余字段（flip、f1–f3、spec）只在当前详情里有效，回到总览时全部清零。
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type S = {
  msel: number;
  hsel: number;
  usel: number;
  flip: number;
  f1: number;
  f2: number;
  f3: number;
  spec: number;
  cap: number; // 0 总览 · 1 监测 · 2 主控 · 3 上传 · 4 收尾
};

const base: S = {
  msel: 0,
  hsel: 0,
  usel: 0,
  flip: 0,
  f1: 0,
  f2: 0,
  f3: 0,
  spec: 0,
  cap: 0,
};

const opening =
  "So viel zum Prinzip. Wie setzt man es in der Praxis um? Am Boden arbeiten drei Einrichtungen zusammen: die Monitorstationen, die Hauptkontrollstation und die Uplink-Antennen.";

const closing =
  "Die Monitorstationen messen. Die Hauptkontrollstation berechnet die Bahnen und Uhrenkorrekturen. Die Uplink-Antennen übertragen die aktualisierten Daten an die Satelliten.";

const clearDetail = { flip: 0, f1: 0, f2: 0, f3: 0, spec: 0 } as const;

const scene: Scene<S> = {
  id: "bodensegment",
  title: "Bodensegment",
  base,
  steps: [
    // —— 16.1 总览 ——
    {
      scene: 16,
      label: "总览：三列设施并排，数据从左向右流",
      speak: opening,
    },
    // —— 16.2 Monitorstation ——
    {
      scene: 16,
      label: "Monitorstation：选中，图标从总览位置移到左半区",
      speak: "Die Monitorstationen sind der erste Teil: Sie empfangen die Signale der Satelliten.",
      patch: { msel: 1, ...clearDetail, cap: 1 },
      dur: 900,
    },
    {
      scene: 16,
      label: "Monitorstation：沿竖轴翻到实物照片",
      speak: "In der Realität steht diese Technik in einem Radom, das die Antenne schützt.",
      patch: { flip: 1 },
      dur: 1000,
    },
    {
      scene: 16,
      label: "Monitorstation · 功能一：全球分布，多视角接收",
      speak: "Weltweit verteilte Stationen empfangen GPS-Signale aus verschiedenen Blickwinkeln.",
      patch: { f1: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Monitorstation · 功能二：天线坐标精确测量",
      speak: "Die Koordinaten jeder Empfangsantenne sind präzise vermessen.",
      patch: { f2: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Monitorstation · 功能三：测量数据持续送往主控",
      speak: "Die Stationen leiten ihre Messdaten laufend an die Hauptkontrollstation weiter.",
      patch: { f3: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Monitorstation：三行参数一起出现，底部出现来源入口",
      speak: "Die Zahlen sind öffentliche Vergleichswerte. Sie zeigen die Größenordnung, nicht den Preis des GPS-Systems.",
      patch: { spec: 1 },
      dur: 750,
    },
    {
      scene: 16,
      label: "回到总览，三列图标复位；准备讲主控中心",
      speak: "Die Messungen laufen an einem zentralen Ort zusammen.",
      patch: { msel: 0, ...clearDetail },
      dur: 800,
    },
    // —— 16.3 Hauptkontrollstation ——
    {
      scene: 16,
      label: "Hauptkontrollstation：选中，移到左半区",
      speak: "Die Hauptkontrollstation führt die Messungen zusammen und rechnet daraus ein Modell.",
      patch: { hsel: 1, ...clearDetail, cap: 2 },
      dur: 900,
    },
    {
      scene: 16,
      label: "Hauptkontrollstation：翻到控制室照片",
      speak: "Hier wird aus vielen Einzelmessungen ein Bild der Satelliten.",
      patch: { flip: 1 },
      dur: 1000,
    },
    {
      scene: 16,
      label: "Hauptkontrollstation · 功能一：汇总监测数据",
      speak: "Sie führt die Messdaten der Monitorstationen zusammen.",
      patch: { f1: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Hauptkontrollstation · 功能二：估计轨道与钟差",
      speak: "Sie schätzt die Satellitenbahnen und die Abweichungen der Satellitenuhren.",
      patch: { f2: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Hauptkontrollstation · 功能三：生成新的导航数据",
      speak: "Sie erstellt aktualisierte Navigationsdaten und gibt sie an die Uplink-Stationen weiter.",
      patch: { f3: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Hauptkontrollstation：三行参数一起出现",
      speak: "Auch hier sind die Zahlen Vergleichswerte: Rechentechnik, nicht das ganze Gebäude.",
      patch: { spec: 1 },
      dur: 750,
    },
    {
      scene: 16,
      label: "回到总览；准备讲上传天线",
      speak: "Jetzt fehlt noch der Weg zurück zum Satelliten.",
      patch: { hsel: 0, ...clearDetail },
      dur: 800,
    },
    // —— 16.4 Uplink-Antenne ——
    {
      scene: 16,
      label: "Uplink-Antenne：选中，移到左半区",
      speak: "Die Uplink-Antennen sind die Verbindung zurück zu den Satelliten.",
      patch: { usel: 1, ...clearDetail, cap: 3 },
      dur: 900,
    },
    {
      scene: 16,
      label: "Uplink-Antenne：翻到 Radom 照片",
      speak: "Die weiße Kuppel ist ein Radom: Es schützt die Antenne vor Wind und Wetter.",
      patch: { flip: 1 },
      dur: 1000,
    },
    {
      scene: 16,
      label: "Uplink-Antenne · 功能一：接收导航数据与指令",
      speak: "Die Uplink-Station erhält Navigationsdaten und Befehle von der Hauptkontrollstation.",
      patch: { f1: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Uplink-Antenne · 功能二：S 波段发送与遥测接收",
      speak: "Die Antenne sendet im S-Band und empfängt Telemetrie von den Satelliten.",
      patch: { f2: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Uplink-Antenne · 功能三：有链路时上传，卫星再广播",
      speak: "Bei Funkkontakt lädt sie die neuen Daten hoch. Der Satellit sendet sie anschließend im GPS-Signal aus.",
      patch: { f3: 1 },
      dur: 700,
    },
    {
      scene: 16,
      label: "Uplink-Antenne：三行参数一起出现",
      speak: "Die Sendeleistung im S-Band ist nicht dasselbe wie die elektrische Leistungsaufnahme.",
      patch: { spec: 1 },
      dur: 750,
    },
    {
      scene: 16,
      label: "收尾：回到三列总览；地面系统讲完",
      speak: closing,
      patch: { usel: 0, ...clearDetail, cap: 4 },
      dur: 900,
    },
  ],
};

/* ---------- 总览里的细箭头：数据往右走 ---------- */

function FlowArrow({ x1, x2, label }: { x1: number; x2: number; label: string }) {
  return (
    <g>
      <line x1={x1} y1={L16.overview.arrowY} x2={x2 - 8} y2={L16.overview.arrowY} stroke={C.ink} strokeOpacity={0.18} strokeWidth={1.1} />
      <path
        d={`M ${x2 - 9} ${L16.overview.arrowY - 4} L ${x2} ${L16.overview.arrowY} L ${x2 - 9} ${L16.overview.arrowY + 4}`}
        fill="none"
        stroke={C.ink}
        strokeOpacity={0.24}
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text
        x={(x1 + x2) / 2}
        y={L16.overview.arrowY - 16}
        textAnchor="middle"
        fontFamily={F.sans}
        fontSize={9.5}
        letterSpacing="0.14em"
        fill={C.ink3}
      >
        {label.toUpperCase()}
      </text>
    </g>
  );
}

/* ---------- 来源弹窗 ---------- */

function SourceDialog({ device, onClose }: { device: Device; onClose: () => void }) {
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
        aria-labelledby="b16-sources-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 930,
          maxHeight: 710,
          overflow: "auto",
          background: C.bg,
          border: `1px solid ${C.hair}`,
          boxShadow: "0 22px 70px rgba(20,22,27,0.16)",
          padding: "38px 46px 34px",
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
          Bodensegment · {String(device.index).padStart(2, "0")} / 03
        </div>
        <h2
          id="b16-sources-title"
          style={{ margin: "8px 0 6px", fontFamily: F.sans, fontSize: 34, fontWeight: 500, letterSpacing: "-0.028em", color: C.ink }}
        >
          Quellen · {device.name}
        </h2>
        <p style={{ margin: "0 0 22px", maxWidth: 760, fontFamily: F.sans, fontSize: 14, lineHeight: 1.55, color: C.ink2 }}>
          Öffentliche Vergleichswerte, keine Beschaffungsdaten des GPS-Systems. Die Zeilen zeigen bewusst, worauf sich jede Zahl bezieht.
        </p>

        <div style={{ borderTop: `1px solid ${C.hair}` }}>
          {device.sources.map((src, i) => (
            <div
              key={src.topic}
              style={{
                display: "grid",
                gridTemplateColumns: "28px 150px 1fr",
                gap: 16,
                padding: "15px 0 14px",
                borderBottom: `1px solid ${C.hairSoft}`,
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 10.5, color: C.ink3, paddingTop: 2 }}>0{i + 1}</div>
              <div style={{ fontFamily: F.sans, fontSize: 13, fontWeight: 600, color: C.ink, paddingTop: 1 }}>{src.topic}</div>
              <div style={{ fontFamily: F.sans, fontSize: 13, lineHeight: 1.5, color: C.ink2 }}>
                {src.detail}{" "}
                <a
                  href={src.href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: C.blue, textDecoration: "underline", textUnderlineOffset: 2 }}
                >
                  {src.link}
                </a>
              </div>
            </div>
          ))}
        </div>

        {device.sourceNote && (
          <div
            style={{
              marginTop: 18,
              padding: "11px 14px",
              borderLeft: `2px solid ${C.orange}`,
              background: "rgba(222,85,17,0.045)",
              fontFamily: F.sans,
              fontSize: 12.5,
              lineHeight: 1.55,
              color: C.ink2,
            }}
          >
            <strong style={{ color: C.ink, fontWeight: 600 }}>Hinweis.</strong> {device.sourceNote}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 24, marginTop: 22 }}>
          <div style={{ fontFamily: F.sans, fontSize: 11.5, lineHeight: 1.5, color: C.ink3 }}>
            Bild: {device.photo.caption} · {device.photo.credit}
            {device.photo.license ? ` · ${device.photo.license}` : ""}
          </div>
          <a
            href={device.photo.creditHref}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            style={{
              flex: "0 0 auto",
              fontFamily: F.sans,
              fontSize: 12,
              color: C.blue,
              textDecoration: "underline",
              textUnderlineOffset: 2,
            }}
          >
            Bildquelle öffnen
          </a>
        </div>
      </div>
    </div>
  );
}

/* ---------- 画面 ---------- */

export function Bodensegment({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const closeSources = useCallback(() => setSourcesOpen(false), []);

  useEffect(() => {
    setSourcesOpen(false);
  }, [step]);

  const weights = [s.msel, s.hsel, s.usel];
  const active = weights[1] > weights[0] && weights[1] >= weights[2] ? 1 : weights[2] > weights[0] && weights[2] > weights[1] ? 2 : 0;
  const sel = weights[active];
  const detailAny = Math.max(...weights);
  const device = DEVICES[active];

  const capIndex = Math.min(CAPTIONS.length - 1, Math.max(0, Math.floor(s.cap)));
  const capFrac = clamp01(s.cap - capIndex);
  const capNext = Math.min(CAPTIONS.length - 1, capIndex + 1);

  const card = L16.card;
  const start = { x: L16.overview.cols[active], y: L16.overview.iconY };
  const flySize = lerp(L16.overview.iconSize, 254, sel);
  const flyX = lerp(start.x, card.cx, sel) - flySize / 2;
  const flyY = lerp(start.y, card.cy, sel) - flySize / 2;
  const flyOp = 1 - clamp01((sel - 0.72) / 0.18);
  const frameOp = clamp01(sel / 0.25);
  const frontOp = clamp01((sel - 0.69) / 0.2);
  const panelOp = clamp01((sel - 0.12) / 0.42);
  const nameOp = sel > 0.002 ? 1 : 0;

  const nameX = lerp(start.x, L16.name.x, sel);
  const nameY = lerp(L16.overview.nameY, L16.name.y, sel);
  const nameSize = lerp(22, L16.name.size, sel);

  return (
    <section aria-labelledby="b16-title" style={{ position: "absolute", inset: 0 }}>
      <style>{`
        .b16-src-button:hover { color: ${C.ink} !important; border-color: ${C.ink2} !important; }
        .b16-src-button:focus-visible, .b16-close:focus-visible { outline: 2px solid ${C.blue}; outline-offset: 3px; }
        .b16-credit-link:hover { color: ${C.ink} !important; }
        .b16-source-link:hover { color: ${C.ink} !important; }
      `}</style>

      {/* 标题 */}
      <div style={{ position: "absolute", left: L16.header.x, top: L16.header.labelY, fontFamily: F.sans }}>
        <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase", color: C.ink3 }}>
          Technische Umsetzung
        </div>
        <h1
          id="b16-title"
          style={{ margin: "8px 0 0", fontSize: 64, lineHeight: 1.04, fontWeight: 500, letterSpacing: "-0.035em", color: C.ink }}
        >
          Bodensegment
        </h1>
      </div>
      <div
        style={{
          position: "absolute",
          left: L16.header.x,
          top: L16.header.ruleY,
          width: 1478 - L16.header.x,
          height: 1,
          background: C.hair,
        }}
      />

      {/* 总览：三列、名称与数据流 */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {DEVICES.map((d, i) => {
          const own = weights[i];
          // 选中的那一项立刻交给“飞行图标/名称”接手：两者在总览位置上完全重合，
          // 所以这里不需要淡出，也不会出现两个相同的名字。
          const op = own > 0.002 ? 0 : 1 - detailAny;
          return (
            <div
              key={d.key}
              style={{ position: "absolute", left: L16.overview.cols[i] - 160, top: L16.overview.iconY - 95, width: 320, opacity: op }}
            >
              <div style={{ display: "flex", justifyContent: "center", height: 190 }}>
                <DeviceIcon id={d.key} size={L16.overview.iconSize} />
              </div>
              <div
                style={{
                  marginTop: 30,
                  textAlign: "center",
                  fontFamily: F.sans,
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: "-0.02em",
                  color: C.ink,
                  whiteSpace: "nowrap",
                }}
              >
                {d.name}
              </div>
              <div
                style={{
                  marginTop: 8,
                  textAlign: "center",
                  fontFamily: F.sans,
                  fontSize: 9.5,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: C.ink3,
                }}
              >
                {d.role}
              </div>
            </div>
          );
        })}

        <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0, opacity: 1 - detailAny }}>
          <FlowArrow x1={L16.overview.cols[0] + 112} x2={L16.overview.cols[1] - 112} label="Messdaten" />
          <FlowArrow x1={L16.overview.cols[1] + 112} x2={L16.overview.cols[2] - 112} label="Navigationsdaten" />
        </svg>
      </div>

      {/* 从总览位置飞进左半区的图标。落位后由卡片正面接手，避免两个图标重叠。 */}
      {sel > 0.002 && flyOp > 0.004 && (
        <div
          style={{ position: "absolute", left: flyX, top: flyY, width: flySize, height: flySize, opacity: flyOp, pointerEvents: "none" }}
        >
          <DeviceIcon id={device.key} size={flySize} />
        </div>
      )}

      {/* 名称：同一块文字从图标下方移到右半区顶部 */}
      {nameOp > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: nameX,
            top: nameY,
            transform: `translateX(${-50 * (1 - sel)}%)`,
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
          {device.name}
        </div>
      )}

      {/* 详情卡片：正面图标，背面实物照片 */}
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
            pointerEvents: sel > 0.94 && s.flip > 0.5 ? "auto" : "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformStyle: "preserve-3d",
              transform: `rotateY(${s.flip * 180}deg)`,
              transition: "none",
            }}
          >
            {/* 正面 */}
            <div
              aria-hidden={s.flip > 0.5}
              aria-label={`${device.name}: schematische Darstellung`}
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
                {String(device.index).padStart(2, "0")} / 03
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
                <DeviceIcon id={device.key} size={254} />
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
                {device.role}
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
                src={device.photo.src}
                alt={device.photo.alt}
                draggable={false}
                style={{
                  display: "block",
                  width: "100%",
                  height: card.h - 82,
                  objectFit: "cover",
                  objectPosition: device.photo.position,
                  filter: "saturate(0.9) contrast(0.98)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: 82,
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
                  {device.photo.caption}
                </div>
                <div style={{ marginTop: 4, fontSize: 10.2, lineHeight: 1.4, color: C.ink3 }}>
                  <a
                    className="b16-credit-link"
                    href={device.photo.creditHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    tabIndex={sel > 0.94 && s.flip > 0.5 ? 0 : -1}
                    style={{ color: C.ink2, textDecoration: "underline", textUnderlineOffset: 2 }}
                  >
                    Foto: {device.photo.credit}
                  </a>
                  {device.photo.license && (
                    <>
                      {" · "}
                      <a
                        className="b16-credit-link"
                        href={device.photo.licenseHref}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        tabIndex={sel > 0.94 && s.flip > 0.5 ? 0 : -1}
                        style={{ color: C.ink2, textDecoration: "underline", textUnderlineOffset: 2 }}
                      >
                        {device.photo.license}
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 右栏：名称上的角色、三条功能、三行参数。总览时整组不进入 DOM。 */}
      {sel > 0.002 && (
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              left: L16.panel.x,
              top: 88,
              opacity: panelOp,
              fontFamily: F.sans,
              fontSize: 9.5,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: C.ink3,
            }}
          >
            {String(device.index).padStart(2, "0")} · {device.role}
          </div>

          <div style={{ position: "absolute", left: L16.panel.x, top: L16.facts.top, width: L16.panel.w, opacity: panelOp }}>
            {device.facts.map((fact, i) => {
              const v = i === 0 ? s.f1 : i === 1 ? s.f2 : s.f3;
              const op = clamp01(v * 1.25);
              return (
                <div
                  key={fact}
                  style={{
                    height: L16.facts.step,
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 17,
                    opacity: op,
                    transform: `translateY(${(1 - clamp01(v)) * 11}px)`,
                  }}
                >
                  <div
                    style={{ flex: "0 0 24px", paddingTop: 6, fontFamily: F.mono, fontSize: 10.5, letterSpacing: "0.08em", color: C.ink3 }}
                  >
                    0{i + 1}
                  </div>
                  <div
                    style={{
                      fontFamily: F.sans,
                      fontSize: 22,
                      lineHeight: 1.38,
                      letterSpacing: "-0.012em",
                      color: C.ink,
                      maxWidth: 575,
                    }}
                  >
                    {fact}
                  </div>
                </div>
              );
            })}
          </div>

          {s.spec > 0.004 && (
            <div
              style={{
                position: "absolute",
                left: L16.panel.x,
                top: L16.specs.top,
                width: L16.panel.w,
                opacity: clamp01((s.spec - 0.08) / 0.55),
                transform: `translateY(${(1 - clamp01(s.spec)) * 8}px)`,
              }}
            >
              <div style={{ height: 1, background: C.hair }} />
              {device.specs.map((spec) => (
                <div
                  key={spec.label}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "130px 1fr",
                    columnGap: 18,
                    minHeight: L16.specs.row,
                    padding: "11px 0 9px",
                    borderBottom: `1px solid ${C.hairSoft}`,
                    alignItems: "start",
                  }}
                >
                  <div
                    style={{
                      paddingTop: 3,
                      fontFamily: F.sans,
                      fontSize: 9.5,
                      fontWeight: 500,
                      letterSpacing: "0.13em",
                      lineHeight: 1.35,
                      textTransform: "uppercase",
                      color: C.ink3,
                    }}
                  >
                    {spec.label}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: F.sans,
                        fontSize: 18,
                        lineHeight: 1.2,
                        fontWeight: 500,
                        letterSpacing: "-0.012em",
                        color: C.ink,
                      }}
                    >
                      {spec.value}
                    </div>
                    <div style={{ marginTop: 3, fontFamily: F.sans, fontSize: 12, lineHeight: 1.35, color: C.ink2 }}>{spec.qualifier}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {s.spec > 0.004 && (
            <div
              style={{
                position: "absolute",
                left: L16.source.x,
                top: L16.source.y,
                opacity: clamp01((s.spec - 0.25) / 0.5),
                pointerEvents: s.spec > 0.6 ? "auto" : "none",
              }}
            >
              <button
                className="b16-src-button"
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
        </div>
      )}

      {/* 底部字幕：和全片同一位置，切换时只交叉淡入淡出 */}
      <div
        style={{
          position: "absolute",
          left: L16.caption.x,
          top: L16.caption.y,
          width: 700,
          height: 56,
          fontFamily: F.sans,
          fontSize: 40,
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

      {sourcesOpen && <SourceDialog device={device} onClose={closeSources} />}
    </section>
  );
}

export { scene as bodensegmentScene };
