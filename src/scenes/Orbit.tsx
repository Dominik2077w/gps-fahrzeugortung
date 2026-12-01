import { Fragment } from "react";
import { C, F } from "../tokens";
import { resolveSteps, type Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { easeIn, easeInOut, type Ease } from "../engine/tween";
import { view } from "../space3d";
import { CAR } from "../spaceLayout";
import { CAR_POS } from "../road";
import { spaceScene } from "./Space";
import { SpaceWorld, type SpaceS } from "./SpaceWorld";
import { Newton } from "./CannonView";
import { EllipseView } from "./EllipseView";
import { ObserveView } from "./ObserveView";
import { TrackingReplay } from "./TrackingReplay";
import { CAM_3D, CAM_FLAT } from "./scene13Layout";
import { MINI, MINI_GROUND_PATH, MINI_SLOPE_PATH, MINI_STATIONS } from "./scene13ReplayLayout";
import { E11, ZOOM_FINAL, satFor } from "./cannonLayout";
import type { ReplayStation } from "./tracking";
import {
  CAR10,
  CAR10_SCALE,
  D_OFF,
  D_PROJ,
  FLIGHT,
  G_ANGLE,
  SAT_HOME,
  SAT_SCALE,
  STN10,
  STN_DISH,
  STN_LETTERS,
  STN_SCALE,
  flightX,
  gY,
} from "./orbitLayout";

/* ---------- 第五章：卫星在动（场景 10 起） ----------
 * 第 51 拍必须和第四章末帧逐像素相同 —— 所以这一章的第一拍什么都不改，
 * 画面仍然由 SpaceWorld 画；从第 52 拍开始，才一样一样地把它接管过来。
 */

/** 第十场整幅画面的四座站；第十三场右侧用同一套站图标、小一号重排 */
const REPLAY_STATIONS: ReplayStation[] = STN10.map((p, i) => ({
  p,
  dish: STN_DISH[i],
  letter: STN_LETTERS[i],
}));

const linear: Ease = (t) => t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** 第四章末帧的完整状态：这一章的起点就是它 */
const FINAL4 = resolveSteps(spaceScene.base, spaceScene.steps).at(-1)! as SpaceS;

type S = SpaceS & {
  gnd: number; // 新的地面（斜线 + 半块深色）
  stn: number; // 第一座基站
  stnMore: number; // 第二到第四座基站
  tab: number; // 右上角的数据组：接收器 + 花括号 + 三列
  posHl: number; // 数据组里 Position 这一列的强调
  lines: number; // 四条连线：固定位置点 → 最新的测量点
  exStn: number; // 基站整块向下退场
  fly: number; // 卫星飞行的时间参数（线性推进）
  lag: number; // 最后一个点与卫星之间那道虚线
  dot: number; // 打点的显隐
  q: number; // 右侧那个问号
  capA: number;
  capB: number;
  capC: number;
  capD: number;
  sub: number;

  /* —— 第十一场：牛顿大炮 —— */
  g10: number; // 第十场的地面（撤掉它）
  e: number; // 地球与山头
  orb: number; // 卫星进轨道
  spin: number; // 轨道转角（度）
  otrail: number; // 轨道尾迹
  muz: number; // 卫星回到炮口
  fall: number; // v = 0：直直落下
  v: number; // 归一化初速度
  traj: number; // 当前这条轨迹
  meter: number; // 速度表
  r0f: number; // 第一行
  excl: number; // 只留椭圆
  hl: number; // 椭圆高亮
  note: number; // 常驻小字
  zoomN: number; // 牛顿那一层的整体缩放
  capN: number; // "Bei der richtigen Geschwindigkeit …"
  capE: number; // "Die Bahn ist eine Ellipse."
  ui: number; // 第十一场右侧那一列（到第十二场收掉）

  /* —— 第十二场：把椭圆搬进坐标系 —— */
  w12: number; // 第十二场那条参数化椭圆（11.6 就在同一个位置接管）
  el: number; // 从上一帧的位姿 → 标准位置
  m2: number; // a、b 换成另一组数字
  ax: number; // 坐标轴
  fo: number; // 焦点 + a/b/c
  fml: number; // 公式
  note2: number; // 小字：示意
  capB1: number;
  capB2: number;
  capB3: number;

  /* —— 第十三场：地心坐标系里的观测 —— */
  p13: number; // 俯仰
  y13: number; // 方位
  z13: number; // 缩放
  ox: number; // 原点在屏幕上的位置
  oy: number;
  ax13: number; // 坐标轴（从第十二场接手）
  ar: number; // y 轴臂长
  eg: number; // 地球
  stn13: number; // 基准点
  satO: number; // 卫星
  prog: number; // 沿弧走到哪儿
  fml13: number; // 那条长公式
  pred: number; // 往后延伸 + 补成整条椭圆
  comp: number; // 收缩成 f(t)
  capC1: number;
  capC2: number;
  capC3: number;
  capC4: number;
  capC5: number;
  capC6: number;
  /* —— 13.3：右侧缩小回放 → 左侧三维飞行 → 右侧退场，统一进度 —— */
  seq13: number;
};

const base: S = {
  ...FINAL4,
  gnd: 0,
  stn: 0,
  stnMore: 0,
  tab: 0,
  posHl: 0,
  lines: 0,
  exStn: 0,
  fly: 0,
  lag: 0,
  dot: 1,
  q: 0,
  capA: 0,
  capB: 0,
  capC: 0,
  capD: 0,
  sub: 0,
  g10: 1,
  e: 0,
  orb: 0,
  spin: 0,
  otrail: 0,
  muz: 0,
  fall: 0,
  v: 0,
  traj: 0,
  meter: 0,
  r0f: 0,
  excl: 0,
  hl: 0,
  note: 0,
  zoomN: 1,
  capN: 0,
  capE: 0,
  ui: 1,
  w12: 0,
  el: 0,
  m2: 0,
  ax: 0,
  fo: 0,
  fml: 0,
  note2: 0,
  capB1: 0,
  capB2: 0,
  capB3: 0,
  p13: CAM_FLAT.pitch,
  y13: CAM_FLAT.yaw,
  z13: CAM_FLAT.zoom,
  ox: CAM_FLAT.ox,
  oy: CAM_FLAT.oy,
  ax13: 0,
  ar: 0,
  eg: 0,
  stn13: 0,
  satO: 0,
  prog: 0,
  fml13: 0,
  pred: 0,
  comp: 0,
  capC1: 0,
  capC2: 0,
  capC3: 0,
  capC4: 0,
  capC5: 0,
  capC6: 0,
  seq13: 0,
};

const scene: Scene<S> = {
  id: "orbit",
  title: "Im Orbit",
  base,
  steps: [
    // —— 10.1 停住：上一章最后一帧，一个字都不动 ——
    {
      scene: 10,
      label: "停住：上一章最后一帧原样留着，只让它喘口气",
      speak: "Im Wald waren die Stationen fest.",
      dur: 700,
    },
    // —— 10.2 画面重排 ——
    {
      scene: 10,
      label: "地面被拉成一条斜线；A/B/C 收掉，车落在这条线上，D 升到右上角",
      speak: "Satelliten dagegen bewegen sich — und zwar sehr schnell.",
      patch: {
        w4: 0,
        gnd: 1,
        rays: 0,
        ray4: 0,
        cap7: 0,
        model: 0,
        carX: CAR10.x,
        carY: CAR10.y,
        carRot: G_ANGLE,
        carScale: CAR10_SCALE,
        dX: D_OFF.x,
        dY: D_OFF.y,
        dScale: SAT_SCALE,
        dLab: 0,
      },
      dur: 1800,
    },
    // —— 10.3 首座基站 + 右上角的数据组 ——
    {
      scene: 10,
      label: "第一座基站出现；右上角带回数据组：接收器、花括号、Position / Δt / d = c·Δt",
      speak:
        "Eine Bodenstation steht still, ihre Position ändert sich nie. Ihre Koordinaten kennen wir im Voraus ganz genau.",
      patch: { stn: 1, tab: 1, posHl: 1, capA: 1 },
      dur: 1100,
    },
    // —— 10.4 四座站、四条线 ——
    {
      scene: 10,
      label: "再出现三座基站；四条细线从各站的固定位置点汇到卫星",
      speak: "Von bekannten Bodenstationen aus können wir auch die Position des Satelliten bestimmen.",
      patch: { stnMore: 1, lines: 1 },
      dur: 1300,
    },
    // —— 10.5 打点 ——
    {
      scene: 10,
      label: "卫星加速飞过：固定时间间隔打点；四条线始终指向最新的测量点",
      speak: "Seine Position wird laufend gemessen — und er wird dabei immer schneller.",
      patch: { fly: 1, posHl: 0, capA: 0, capB: 1 },
      dur: 4200,
      ease: linear,
    },
    // —— 10.6 滞后 ——
    {
      scene: 10,
      label: "卫星停住；四条线留在最后一个点，橙色虚线量出它和卫星之间的距离",
      speak:
        "Aber gemeldet wird immer nur die bereits gemessene Position. Bis die Koordinaten ankommen, ist der Satellit schon weitergeflogen.",
      patch: { lag: 1, capB: 0, capC: 1, sub: 1 },
      dur: 900,
    },
    // —— 10.7 交给下一场 ——
    {
      scene: 10,
      label: "数据组、基站、连线、历史点一起收掉；卫星留在交接位置，右边浮出一个问号",
      speak: "Also brauchen wir eine bessere Lösung.",
      patch: { capC: 0, sub: 0, lag: 0, dot: 0, tab: 0, lines: 0, exStn: 1, q: 1, capD: 1 },
      dur: 1300,
    },

    // —— 11.1 地球出现：卫星飞进圆轨道，顺时针绕一圈 ——
    {
      scene: 11,
      label: "地球浮出来；卫星从左上飞进圆轨道，顺时针绕一圈、留下尾迹",
      speak:
        "Warum fällt ein Satellit eigentlich nicht herunter? Denken wir es uns wie Newton: Wir werfen einen Körper von einem hohen Berg, waagerecht.",
      patch: {
        g10: 0,
        carOp: 0,
        q: 0,
        capD: 0,
        e: 1,
        note: 1,
        orb: 1,
        spin: 360,
        otrail: 1,
        muz: 0,
        fall: 0,
        v: 0.2,
        meter: 1,
        traj: 0,
        dRot: 0,
      },
      dur: 2600,
    },
    // —— 11.2 归零 ——
    {
      scene: 11,
      label: "速度表归零；卫星回到炮口，轨道尾迹收掉",
      speak: "Jetzt nehmen wir die Geschwindigkeit weg.",
      patch: { v: 0, muz: 1, otrail: 0 },
      dur: 1200,
    },
    // —— 11.3 v = 0 ——
    {
      scene: 11,
      label: "v = 0：直直落下，砸在山上 —— 第一行",
      speak: "Bei kleiner Geschwindigkeit fällt er auf die Erde.",
      patch: { fall: 1, traj: 1, r0f: 1, v: 0 },
      dur: 1000,
      ease: easeIn,
    },
    // —— 11.4 加速（0 → 圆）——
    {
      scene: 11,
      label: "速度连续增大：短弧 → 落点更远 → 绕过半圈 → 闭合的圆",
      speak:
        "Mit etwas mehr Geschwindigkeit fliegt er weiter — und fällt doch wieder. Erst bei der richtigen Geschwindigkeit fällt er so weit, dass er die Erde nie trifft: Er umkreist sie.",
      patch: { v: 1, capN: 1 },
      dur: 5600,
    },
    // —— 11.5 继续加速（圆 → 椭圆 → 出去）——
    {
      scene: 11,
      label: "继续加速：圆 → 椭圆 → 越来越扁 → 轨道冲出画面",
      speak:
        "Das ist die erste kosmische Geschwindigkeit — für eine tiefe Bahn. Noch schneller wird die Bahn eine Ellipse, und bei noch mehr Geschwindigkeit fliegt der Körper davon.",
      patch: { v: 1.45 },
      dur: 5200,
    },
    // —— 11.6 留下椭圆 ——
    {
      scene: 11,
      label: "只剩椭圆：其余轨迹与文字退场，这一行亮起来",
      speak: "Die Bahn ist eine Ellipse.",
      patch: { excl: 1, hl: 0, w12: 1, capE: 1, zoomN: ZOOM_FINAL },
      dur: 1800,
    },

    // —— 12.1 搬进坐标系 ——
    {
      scene: 12,
      label: "椭圆转正、挪到原点；坐标轴出现；地球收成一个小点，钉在一个焦点上",
      speak: "Bleiben wir bei der Ellipse. Sie ist vor allem eines: eine Form aus der Mathematik.",
      patch: { el: 1, ax: 1, capE: 0, ui: 0, e: 0, hl: 0, note: 0, note2: 1, dOp: 0 },
      dur: 2000,
    },
    // —— 12.2 两个焦点 ——
    {
      scene: 12,
      label: "两个焦点；c、b、a 摆成直角三角形 —— 斜边正好是 a",
      speak:
        "Eine Ellipse hat zwei Brennpunkte — und die Erde steht in einem davon. Bei einer Kreisbahn fallen beide Brennpunkte zusammen.",
      patch: { fo: 1, capB1: 1 },
      dur: 1500,
    },
    // —— 12.3 一条公式 ——
    {
      scene: 12,
      label: "公式：一行就写完了整条轨道",
      speak: "Mit zwei Zahlen, a und b, ist die ganze Bahn beschrieben.",
      patch: { fml: 1, capB1: 0, capB2: 1 },
      dur: 1300,
    },
    // —— 12.4 换一组数字 ——
    {
      scene: 12,
      label: "a、b 变：椭圆变形、两个焦点跟着动；公式一个符号都没变",
      speak: "Ändern sich die Zahlen, ändert sich die Bahn — die Formel bleibt dieselbe.",
      patch: { m2: 1, capB2: 0, capB3: 1 },
      dur: 2800,
    },

    // —— 13.1 平面倒下去 ——
    {
      scene: 13,
      label: "平面向后倒下：X、Y 躺平，Z 轴立起来；地球出现在坐标原点",
      speak: "Im dreidimensionalen Koordinatensystem — der Ursprung liegt im Erdmittelpunkt.",
      patch: {
        p13: CAM_3D.pitch,
        y13: CAM_3D.yaw,
        z13: CAM_3D.zoom,
        ox: CAM_3D.ox,
        oy: CAM_3D.oy,
        ax13: 1,
        ar: 1,
        eg: 1,
        w12: 0,
        ax: 0,
        fo: 0,
        fml: 0,
        note2: 0,
        capB3: 0,
        capC1: 1,
      },
      dur: 2300,
    },
    // —— 13.2 很多基准点 ——
    {
      scene: 13,
      label: "地球表面陆续浮现几十个基准点（位置已知）",
      speak: "Bodenstationen mit bekannten Positionen beobachten die Satelliten über längere Zeit.",
      patch: { stn13: 1, capC1: 0, capC2: 1 },
      dur: 1700,
    },
    // —— 13.3 先看右侧怎么测，再看左侧怎么积累 ——
    {
      scene: 13,
      label: "右侧缩小回放四站追踪；回放结束后左侧卫星才沿弧飞过、留下观测点；最后右侧淡出",
      speak: "Über längere Zeit — viele Messungen.",
      patch: { seq13: 1, capC3: 1 },
      dur: 8200,
      ease: linear,
    },
    // —— 13.4 复杂的公式 ——
    {
      scene: 13,
      label: "右侧出现那条长公式：Bahnparameter 写全了就是这样",
      speak: "Aus vielen Messungen schätzt das Kontrollzentrum die Bahn. Diese Bahnparameter beschreiben eine Ellipse.",
      patch: { fml13: 1, capC3: 0, capC4: 1 },
      dur: 1500,
    },
    // —— 13.5 预测 ——
    {
      scene: 13,
      label: "轨道沿前进方向延伸出去（虚线点），随后补成整条椭圆",
      speak: "Mit der Formel lässt sich die Bahn auch in die Zukunft verlängern.",
      patch: { pred: 1, capC4: 0, capC5: 1 },
      dur: 2800,
    },
    // —— 13.6 压缩成 f(t) ——
    {
      scene: 13,
      label: "公式收缩成一个符号：位置 = f(t)",
      speak: "Und mit einem Zeitpunkt t bekommt man die Position zu dieser Zeit.",
      patch: { comp: 1, capC5: 0, capC6: 1 },
      dur: 1900,
    },
  ],
};

/* ---------- 右上角的数据组：黑森林那张表 ---------- */

const T = {
  iconX: 980,
  iconY: 152,
  braceX: 1016,
  left: 1040,
  colW: [96, 70, 104],
  colGap: 8,
  headerTop: 66,
  headerH: 26,
  rowH: 30,
};
const TABLE_W = T.colW[0] + T.colW[1] + T.colW[2] + T.colGap * 2;
const BRACE_Y0 = T.headerTop + T.headerH + 3;

/** 橙色接收器：和黑森林那一章同一个图形 */
function Receiver({ x, y, o }: { x: number; y: number; o: number }) {
  if (o < 0.004) return null;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <path d="M -11 -41 A 14 14 0 0 1 11 -41" fill="none" stroke={C.orange} strokeOpacity={0.45} strokeWidth={1.2} />
      <path d="M -18 -48 A 23 23 0 0 1 18 -48" fill="none" stroke={C.orange} strokeOpacity={0.22} strokeWidth={1.2} />
      <rect x={-16} y={-24} width={32} height={48} rx={7} fill="none" stroke={C.orange} strokeWidth={1.5} />
      <rect x={-10} y={-15} width={20} height={16} rx={2} fill={C.orange} opacity={0.18} />
      <line x1={0} y1={-24} x2={0} y2={-34} stroke={C.orange} strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={0} cy={-35.5} r={2.2} fill={C.orange} />
      <circle cx={0} cy={10} r={2.6} fill="none" stroke={C.orange} strokeOpacity={0.5} strokeWidth={1.1} />
    </g>
  );
}

/** 花括号：行数增加时向下长 */
function Brace({ x, y0, h, o }: { x: number; y0: number; h: number; o: number }) {
  const y1 = y0 + h;
  const m = y0 + h / 2;
  const c = Math.min(16, h * 0.24);
  return (
    <path
      d={`M ${x + 10} ${y0} C ${x + 2} ${y0}, ${x + 2} ${y0 + c * 0.6}, ${x + 2} ${y0 + c}
          L ${x + 2} ${m - c * 0.7}
          C ${x + 2} ${m - c * 0.25}, ${x - 2} ${m}, ${x - 8} ${m}
          C ${x - 2} ${m}, ${x + 2} ${m + c * 0.25}, ${x + 2} ${m + c * 0.7}
          L ${x + 2} ${y1 - c}
          C ${x + 2} ${y1 - c * 0.6}, ${x + 2} ${y1}, ${x + 10} ${y1}`}
      fill="none"
      stroke={C.ink}
      strokeOpacity={0.46 * o}
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  );
}

/** 右上角：接收器 → 花括号 → Position / Δt / d = c · Δt 三列 */
function OrbitTable({
  tab,
  posHl,
  more,
}: {
  tab: number;
  posHl: number;
  more: (i: number) => number;
}) {
  if (tab < 0.004) return null;
  const headers = [
    { t: "Position", caps: true, pos: true },
    { t: "Δt", caps: true, pos: false },
    { t: "d = c · Δt", caps: false, pos: false },
  ];
  const rows = [
    { k: "A", idx: "₁", o: 1 },
    { k: "B", idx: "₂", o: more(0) },
    { k: "C", idx: "₃", o: more(1) },
    { k: "D", idx: "₄", o: more(2) },
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: T.left,
        top: T.headerTop,
        width: TABLE_W,
        display: "grid",
        gridTemplateColumns: `${T.colW[0]}px ${T.colW[1]}px ${T.colW[2]}px`,
        columnGap: T.colGap,
        alignItems: "center",
        fontFamily: F.mono,
        opacity: tab,
        pointerEvents: "none",
      }}
    >
      {headers.map((h) => (
        <div
          key={h.t}
          style={{
            position: "relative",
            height: T.headerH,
            display: "flex",
            alignItems: "center",
            fontFamily: F.sans,
            fontSize: 10.5,
            letterSpacing: h.caps ? "0.1em" : "0.02em",
            textTransform: h.caps ? "uppercase" : "none",
            color: C.ink2,
            whiteSpace: "nowrap",
          }}
        >
          {h.t}
          {h.pos && posHl > 0.004 && (
            <span
              style={{
                position: "absolute",
                left: 0,
                bottom: 4,
                width: 54,
                height: 1.5,
                borderRadius: 1,
                background: C.blue,
                opacity: 0.55 * posHl,
              }}
            />
          )}
        </div>
      ))}
      {rows.map((r) => (
        <Fragment key={r.k}>
          <div style={{ height: T.rowH, display: "flex", alignItems: "center", opacity: r.o }}>
            <span
              style={{
                fontFamily: F.mono,
                fontSize: 16,
                color: C.blue,
                padding: "3px 10px",
                marginLeft: -10,
                borderRadius: 5,
                background: `rgba(43,78,216,${0.13 * posHl})`,
              }}
            >
              {r.k}
            </span>
          </div>
          <div
            style={{
              height: T.rowH,
              display: "flex",
              alignItems: "center",
              opacity: r.o,
              fontFamily: F.mono,
              fontSize: 16,
              color: C.ink,
            }}
          >
            Δt{r.idx}
          </div>
          <div
            style={{
              height: T.rowH,
              display: "flex",
              alignItems: "center",
              opacity: r.o,
              fontFamily: F.mono,
              fontSize: 16,
              color: C.ink,
            }}
          >
            d{r.idx}
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/* ---------- 画面 ---------- */

export function Orbit({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);

  /* 卫星此刻的屏幕位置。
     第十场：搬家那一段（dX/dY）+ 飞行那一段（由 fly 算，不另设补间，
     否则卫星会匀速走、点却按 posU 加速，两者对不上）。
     第十一场起：交给炮台那边算 —— 它的起点正好是第十场停下的那个点。 */
  const onEarth = s.e > 0.001;
  const sat11raw = satFor(s);
  /* 卫星跟着牛顿那一层一起缩放（绕地心） */
  const sat11 = {
    pos: {
      x: E11.x + (sat11raw.pos.x - E11.x) * s.zoomN,
      y: E11.y + (sat11raw.pos.y - E11.y) * s.zoomN,
    },
    rot: sat11raw.rot,
    scale: sat11raw.scale * s.zoomN,
  };
  const satDX = onEarth ? sat11.pos.x - D_PROJ.x : s.dX + (flightX(s.fly) - SAT_HOME.x);
  const satDY = onEarth ? sat11.pos.y - D_PROJ.y : s.dY;
  const satScale = onEarth ? sat11.scale : s.dScale;
  const satRot = onEarth ? sat11.rot : 0;

  /* 地面：等第四章那套东西淡得差不多了，再从车的两边把它画出来。
     一条斜线连同它下面的暗面，都是从车那儿长出去的。 */
  const gOp = clamp01((s.gnd - 0.5) / 0.5) * s.g10;
  const XL = -120;
  const XR = 1720;
  const gl = { xl: XL, yl: gY(XL), xr: XR, yr: gY(XR) };

  /* 四座站：第一座在第 53 拍，另外三座在第 54 拍沿同一条线补上 */
  const more = (i: number) => clamp01((s.stnMore - i * 0.22) / 0.45);
  const baseOps = [s.stn, more(0), more(1), more(2)];
  const exit = 1 - s.exStn;
  const stationOps = baseOps.map((o) => o * exit);
  const shownRows = 1 + more(0) + more(1) + more(2);
  const braceH = T.rowH * shownRows - 6;

  /* 打点、最后一个测量点和四条线的目标都在 TrackingReplay / replayFrame 里；
     第十三场右侧的缩小回放也用同一份逻辑。 */

  /* 13.3 的统一进度：先右侧回放，再左侧三维飞行，最后右侧退场。
     0.00–0.06 右侧淡入；0.07–0.47 右侧飞完并停住；
     0.50–0.90 左侧卫星沿弧飞过；0.92–1.00 右侧整组淡出。 */
  const seq = s.seq13;
  const miniOp = clamp01(seq / 0.06) * (1 - clamp01((seq - 0.92) / 0.08));
  const miniFly = clamp01((seq - 0.07) / 0.4);
  const miniLag = clamp01((seq - 0.455) / 0.015);
  const leftT = clamp01((seq - 0.51) / 0.39);
  const leftProg = easeInOut(leftT);
  const leftSatO = clamp01((seq - 0.5) / 0.02);
  /* 13.2 的说明先退、13.3 的说明再进；13.4 起交还给原来的 capC3 补间 */
  const capC2Now = s.capC2 * (1 - clamp01(seq / 0.04));
  const capC3Now = seq < 0.999 ? clamp01((seq - 0.04) / 0.04) : s.capC3;
  const obsS = { ...s, prog: leftProg, satO: leftSatO, capC2: capC2Now, capC3: capC3Now };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* 1. 新的地面 —— 在第四章那套东西底下 */}
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {gOp > 0.004 && (
          <polygon
            points={`${gl.xl} ${gl.yl.toFixed(1)} ${gl.xr} ${gl.yr.toFixed(1)} ${gl.xr} 980 ${gl.xl} 980`}
            fill={C.ink}
            fillOpacity={0.05 * gOp}
          />
        )}
        {gOp > 0.004 && (
          <g stroke={C.ink} strokeOpacity={0.22 * gOp} strokeWidth={1.6} strokeLinecap="round">
            {[
              { x: gl.xl, y: gl.yl },
              { x: gl.xr, y: gl.yr },
            ].map((e, i) => (
              <line
                key={i}
                x1={CAR10.x.toFixed(1)}
                y1={CAR10.y.toFixed(1)}
                x2={e.x}
                y2={e.y.toFixed(1)}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - gOp}
              />
            ))}
          </g>
        )}

        {/* 连线和打点：和第十三场右侧的缩小回放共用 TrackingReplay */}
        <TrackingReplay
          fly={s.fly}
          route={FLIGHT}
          stations={REPLAY_STATIONS}
          stationK={STN_SCALE}
          stationOps={stationOps}
          stationExit={s.exStn * 320}
          linesOp={s.lines}
          dotsOp={s.dot}
          lag={s.lag}
          showStations={false}
        />
      </svg>

      {/* 2. 第十一场：地球、山头、轨迹、一列结论 */}
      <Newton s={s} />

      {/* 3. 第十二场：坐标纸与椭圆 */}
      <EllipseView s={s} />

      {/* 4. 第十三场：地心坐标系里的观测 */}
      <ObserveView s={obsS} />

      {/* 4b. 13.3：右侧缩小回放 —— 斜坡、四站、卫星、打点和连线，和第十场同一套 */}
      {miniOp > 0.004 && (
        <svg
          width={1600}
          height={900}
          viewBox="0 0 1600 900"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <g opacity={miniOp}>
            <path d={MINI_GROUND_PATH} fill={C.ink} fillOpacity={0.05} />
            <path d={MINI_SLOPE_PATH} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.6} strokeLinecap="round" />
            <TrackingReplay
              fly={miniFly}
              route={MINI.route}
              stations={MINI_STATIONS}
              stationK={MINI.stationK}
              linesOp={1}
              dotsOp={1}
              lag={miniLag}
              dotScale={0.9}
              showSatellite
              satK={MINI.satK}
            />
          </g>
        </svg>
      )}

      {/* 5. 第四章的世界：前半段原样，第 52 拍起被慢慢收掉；车与卫星始终是同一份 */}
      <SpaceWorld s={{ ...s, dX: satDX, dY: satDY, dScale: satScale, dRot: satRot }} />

      {/* 6. 第十场自己的东西 */}
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 四座基站：第一座先来，另外三座沿同一条斜线补上；最后一起沉下去 */}
        <TrackingReplay
          fly={s.fly}
          route={FLIGHT}
          stations={REPLAY_STATIONS}
          stationK={STN_SCALE}
          stationOps={stationOps}
          stationExit={s.exStn * 320}
          showLines={false}
          showDots={false}
          lag={0}
        />

        {/* 交给下一场：那怎么办？ */}
        {s.q > 0.004 && (
          <text
            x={1196}
            y={596}
            opacity={0.15 * s.q}
            fontFamily={F.sans}
            fontSize={250}
            fontWeight={300}
            fill={C.ink}
          >
            ?
          </text>
        )}
      </svg>

      {/* 右上角的数据组：接收器 → 花括号 → Position / Δt / d = c · Δt */}
      <OrbitTable tab={s.tab} posHl={s.posHl} more={more} />
      {s.tab > 0.004 && (
        <svg
          width={1600}
          height={900}
          viewBox="0 0 1600 900"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <g opacity={s.tab}>
            <Receiver x={T.iconX} y={T.iconY} o={1} />
            <Brace x={T.braceX} y0={BRACE_Y0} h={braceH} o={1} />
          </g>
        </svg>
      )}

      {/* 字幕：同一时间只留一句，交接时先淡到一半再换字，避免两句叠在一起 */}
      {(() => {
        const caps = [
          { t: "Für die Ortung brauchen wir die Position der Referenzpunkte.", o: s.capA },
          { t: "Der Satellit fliegt.", o: s.capB },
          { t: "Die Position ist immer zu spät.", o: s.capC },
          { t: "Gibt es eine bessere Lösung?", o: s.capD },
        ];
        const cap = caps.reduce((a, b) => (b.o > a.o ? b : a), caps[0]);
        if (cap.o < 0.004) return null;
        return (
          <div
            key={cap.t}
            style={{
              position: "absolute",
              left: 122,
              top: 700,
              opacity: cap.o,
              transform: `translateY(${(1 - cap.o) * 10}px)`,
              fontFamily: F.sans,
              fontSize: 40,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: C.ink,
              whiteSpace: "nowrap",
            }}
          >
            {cap.t}
          </div>
        );
      })()}
      {s.sub > 0.004 && (
        <div
          style={{
            position: "absolute",
            left: 124,
            top: 758,
            opacity: s.sub * 0.9,
            transform: `translateY(${(1 - s.sub) * 8}px)`,
            fontFamily: F.sans,
            fontSize: 14,
            color: C.ink2,
            whiteSpace: "nowrap",
          }}
        >
          Absolute Positionsmeldungen kommen nicht mit.
        </div>
      )}
    </div>
  );
}

export { scene as orbitScene };
