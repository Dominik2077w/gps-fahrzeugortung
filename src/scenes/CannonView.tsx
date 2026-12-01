import { useMemo, type ReactNode } from "react";
import { C, F } from "../tokens";
import { shot } from "./cannon";
import {
  CURVES,
  E11,
  LAUNCH_A,
  LAUNCH_PX,
  R0,
  R_EARTH,
  ROWS,
  SURF,
  TAN,
  UP,
  path,
  toScreen,
} from "./cannonLayout";

/* ---------- 第十一场的画面：地球、大炮、一列结论 ---------- */

export type NewtonS = {
  e: number; // 地球与山头
  orb: number; // 卫星进轨道
  spin: number; // 轨道转角（度）
  otrail: number; // 轨道上的尾迹
  muz: number; // 卫星回到炮口
  fall: number; // v = 0：直直落下
  v: number; // 归一化初速度
  traj: number; // 当前这条轨迹
  meter: number; // 速度表
  r0f: number; // 第一行
  excl: number; // 只留椭圆
  hl: number; // 椭圆高亮
  note: number; // 常驻小字
  zoomN: number; // 画面整体的缩放（最后收一下，让椭圆完整地待在字幕上方）
  ui: number; // 右侧那一列结论与速度表
  el: number; // 椭圆搬进坐标系（这里只用它把小字提前收掉）
  capN: number; // "Bei der richtigen Geschwindigkeit …"
  capE: number; // "Die Bahn ist eine Ellipse."
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 速度过了这个坎，那一行和那条轨迹就留下 */
const th = (v: number, k: number) => clamp01((v - k + 0.04) / 0.05);

/* 结论这一列放在右下：右上角要空着给"冲出去"的那条轨道穿过 */
const UI = { rowX: 1064, rowY: 556, rowH: 37, meterX: 1028, meterTop: 556, meterBot: 556 + 37 * 7 };

function Cap({ lines, o, top }: { lines: ReactNode[]; o: number; top: number }) {
  if (o < 0.004) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 122,
        top,
        opacity: o,
        transform: `translateY(${(1 - o) * 10}px)`,
        fontFamily: F.sans,
        fontSize: 40,
        fontWeight: 500,
        letterSpacing: "-0.02em",
        lineHeight: 1.14,
        color: C.ink,
        whiteSpace: "nowrap",
      }}
    >
      {lines.map((l, i) => (
        <div key={i}>{l}</div>
      ))}
    </div>
  );
}

export function Newton({ s }: { s: NewtonS }) {
  const k = Math.max(0, s.v);
  const cur = useMemo(() => shot(k, SURF, UP, TAN), [k]);

  const n = 1 - s.excl;
  const reveal = k < 0.002 ? s.fall : 1;

  /* 山：贴着地表的一座宽三角，山顶就是炮口 */
  const tDir = { x: TAN.x, y: -TAN.y };
  const onSurface = (aDeg: number) => ({
    x: E11.x + R_EARTH * Math.cos((aDeg * Math.PI) / 180),
    y: E11.y + R_EARTH * Math.sin((aDeg * Math.PI) / 180),
  });
  const b1 = onSurface(LAUNCH_A - 20);
  const b2 = onSurface(LAUNCH_A + 20);
  const mound = { apex: LAUNCH_PX, b1, b2 };
  const moundFill = `M ${LAUNCH_PX.x.toFixed(1)} ${LAUNCH_PX.y.toFixed(1)} L ${b1.x.toFixed(1)} ${b1.y.toFixed(1)} A ${R_EARTH} ${R_EARTH} 0 0 1 ${b2.x.toFixed(1)} ${b2.y.toFixed(1)} Z`;

  const hitNow = cur.hit ? toScreen(cur.hit) : null;
  const meterH = (UI.meterBot - UI.meterTop) * clamp01(k / 1.5);

  return (
    <>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${E11.x} ${E11.y}) scale(${s.zoomN}) translate(${-E11.x} ${-E11.y})`}>
        {/* 地球 */}
        <g opacity={s.e}>
          <circle cx={E11.x} cy={E11.y} r={R_EARTH} fill={C.ink} fillOpacity={0.05} stroke={C.ink} strokeOpacity={0.24} strokeWidth={1.7} />
          {/* 山：和地球同色的一块地面，只勾两条脊线 */}
          <path d={moundFill} fill={C.ink} fillOpacity={0.05} stroke="none" />
          <path
            d={`M ${mound.b1.x.toFixed(1)} ${mound.b1.y.toFixed(1)} L ${mound.apex.x.toFixed(1)} ${mound.apex.y.toFixed(1)} L ${mound.b2.x.toFixed(1)} ${mound.b2.y.toFixed(1)}`}
            fill="none"
            stroke={C.ink}
            strokeOpacity={0.3}
            strokeWidth={1.4}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line
            x1={LAUNCH_PX.x - tDir.x * 5}
            y1={LAUNCH_PX.y - tDir.y * 5}
            x2={LAUNCH_PX.x + tDir.x * 6}
            y2={LAUNCH_PX.y + tDir.y * 6}
            stroke={C.ink}
            strokeOpacity={0.6}
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        </g>

        {/* 卫星刚进轨道时留下的尾迹 */}
        {s.otrail > 0.004 && (
          <circle
            cx={E11.x}
            cy={E11.y}
            r={R0}
            fill="none"
            stroke={C.blue}
            strokeOpacity={0.4 * s.otrail}
            strokeWidth={1.7}
            transform={`rotate(270 ${E11.x} ${E11.y})`}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - clamp01(s.spin / 360)}
            strokeLinecap="round"
          />
        )}

        {/* 每一档速度留下的那条轨迹 + 落点 */}
        {CURVES.map((c, i) => {
          const o = th(k, ROWS[i].k) * n * (k > 0.004 ? 1 : 0);
          if (o < 0.004) return null;
          const hit = c.hit ? toScreen(c.hit) : null;
          return (
            <g key={i} opacity={o}>
              <polyline points={path(c.pts)} fill="none" stroke={C.blue} strokeOpacity={0.34} strokeWidth={1.5} strokeLinejoin="round" />
              {hit && <circle cx={hit.x.toFixed(1)} cy={hit.y.toFixed(1)} r={3.4} fill={C.blue} opacity={0.6} />}
            </g>
          );
        })}

        {/* 当前这一条：亮一些；v = 0 时跟着落体慢慢画出来 */}
        {s.traj > 0.004 && (
          <g opacity={s.traj * n}>
            <polyline
              points={path(cur.pts)}
              fill="none"
              stroke={C.blue}
              strokeOpacity={0.9}
              strokeWidth={2.1}
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - reveal}
            />
            {hitNow &&
              reveal > 0.98 &&
              [0, 1, 2, 3, 4, 5].map((i) => {
                const a = (i * 60 + 15) * (Math.PI / 180);
                return (
                  <line
                    key={i}
                    x1={hitNow.x + Math.cos(a) * 13}
                    y1={hitNow.y + Math.sin(a) * 13}
                    x2={hitNow.x + Math.cos(a) * 20}
                    y2={hitNow.y + Math.sin(a) * 20}
                    stroke={C.orange}
                    strokeOpacity={0.75}
                    strokeWidth={1.7}
                    strokeLinecap="round"
                  />
                );
              })}
          </g>
        )}

        {/* 11.6：只留这条椭圆 */}
        {s.hl > 0.004 && (
          <polyline points={path(CURVES[4].pts)} fill="none" stroke={C.blue} strokeOpacity={0.92 * s.hl} strokeWidth={2.6} strokeLinejoin="round" />
        )}

        </g>

        {/* 速度表 */}
        <g opacity={s.meter * n * s.ui}>
          <line x1={UI.meterX} y1={UI.meterTop} x2={UI.meterX} y2={UI.meterBot} stroke={C.ink} strokeOpacity={0.12} strokeWidth={3} />
          <line
            x1={UI.meterX}
            y1={UI.meterBot}
            x2={UI.meterX}
            y2={(UI.meterBot - meterH).toFixed(1)}
            stroke={C.blue}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {[UI.meterTop, UI.meterBot].map((y) => (
            <line key={y} x1={UI.meterX - 5} y1={y} x2={UI.meterX + 5} y2={y} stroke={C.ink} strokeOpacity={0.16} strokeWidth={1} />
          ))}
          <text x={UI.meterX} y={UI.meterBot + 26} textAnchor="middle" fontFamily={F.mono} fontSize={12.5} fontStyle="italic" fill={C.ink3}>
            v
          </text>
        </g>

        {/* 一列结论：速度过一档，多一行 */}
        {ROWS.map((r, i) => {
          const o = (i === 0 ? s.r0f : th(k, r.k)) * (i === 4 ? 1 : n) * s.ui;
          if (o < 0.004) return null;
          const hot = i === 4 && s.hl > 0.004;
          return (
            <g key={r.t} opacity={o}>
              <line x1={UI.rowX} y1={UI.rowY + UI.rowH * i} x2={UI.rowX + 9} y2={UI.rowY + UI.rowH * i} stroke={C.blue} strokeOpacity={0.35} strokeWidth={1.4} />
              <text x={UI.rowX + 20} y={UI.rowY + UI.rowH * i + 4.5} fontFamily={F.mono} fontSize={13.5} fill={hot ? C.blue : C.ink2}>
                {r.t}
              </text>
            </g>
          );
        })}

        {/* 常驻的前提 */}
        <text x={1478} y={846} opacity={s.note * 0.9 * Math.min(1, Math.max(0, 1 - s.el * 3.2))} textAnchor="end" fontFamily={F.sans} fontSize={11} letterSpacing="0.13em" fill={C.ink3}>
          GEDANKENEXPERIMENT · OHNE ATMOSPHÄRE
        </text>
      </svg>

      <Cap
        lines={["Bei der richtigen Geschwindigkeit", "trifft er die Erde nie."]}
        o={s.capN * (1 - th(k, 1.06) * 0.999)}
        top={664}
      />
      {/* "weg" 不放字：轨道自己冲出画面，"Fluchtbahn" 那一行已经说了这件事 */}
      <Cap lines={["Die Bahn ist eine Ellipse."]} o={s.capE} top={690} />
    </>
  );
}
