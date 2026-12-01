import { C, F } from "../tokens";
import { resolveSteps, type Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { view } from "../space3d";
import { CAM_3D } from "./scene13Layout";
import { ObserveView, arcT, orbScreen, type ObsS } from "./ObserveView";
import { BIG, CAM6, CELL_X, COLS, MINI, ROWS, ROW_VALUES } from "./positionLayout";
import { VierKugeln, type K15 } from "./VierKugeln";

/* ---------- 第六幕：Die Position（场景 14 起） ----------
 * 第一拍是**硬切**：不接上一帧，直接切到被放大的旧面板 —— 这是"回看"。
 * 所以这一幕不进 seamless 的逐像素接缝逻辑，而是靠 seamless 换掉淡入：
 * 切进来就是一整帧，没有过渡。
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 卫星从弧上的哪儿开始走（第十四场第三拍切进来时的位置） */
const SAT_P0 = 0.5;

type S = ObsS &
  K15 & {
  /* —— 第十四场第一、二拍：放大的旧面板 —— */
  pnl: number; // 面板本身
  split: number; // Position 那一格从中间裂成 Bahn 与 t
  /* —— 第三拍：回到地球那张图 —— */
  mini: number; // 右侧那块四格小面板
  orbDim: number; // 轨道那一层（第四拍换布局时收掉）
  satP: number; // 卫星沿弧走到哪儿
  glue: number; // 贴着卫星的那个点（f(t)）
  stale: number; // 停在原地的那条旧消息
  /* —— 第四拍：换布局 —— */
  pull: number; // 镜头后退（这一拍的前半段）
  tab: number; // 右侧那张表
  /* —— 第十五场：四颗球 —— */
  ready: number; // 四行依次点亮
  hl: number; // 高亮强度
  hlRow: number; // 高亮在哪一行（1–4，补间时会滑过去）
  hlA: number; // 高亮段的起始列（含）
  hlB: number; // 高亮段的结束列（含）
  fmlD: number; // d = c · Δt
  cap1: number;
  cap2: number;
  cap3: number;
  cap4: number;
  cap5: number;
  cap6: number;
  cap7: number;
  cap8: number;
  cap9: number;
  cap10: number;
  cap11: number;
  cap12: number;
  cap13: number;
};

/** 第一、二拍那块面板的竖线位置：u = 0 时是旧的三格，u = 1 时是新的四格 */
const edges = (u: number) => [350 - 150 * u, 500, 650 + 150 * u, 950 + 150 * u, 1250 + 150 * u];

const base: S = {
  /* 第十三场那张图的字段：前两拍全关，第三拍整份打开 */
  p13: CAM_3D.pitch,
  y13: CAM_3D.yaw,
  z13: CAM_3D.zoom,
  ox: CAM_3D.ox,
  oy: CAM_3D.oy,
  ax13: 0,
  ar: 1,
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

  pnl: 0,
  split: 0,
  mini: 0,
  orbDim: 1,
  satP: SAT_P0,
  glue: 0,
  stale: 0,
  sats: 0,
  pull: 0,
  tab: 0,
  rows: 0,
  ready: 0,
  hl: 0,
  hlRow: 1,
  hlA: 0,
  hlB: 0,
  fmlD: 0,
  s1: 0,
  s2: 0,
  ring: 0,
  s3: 0,
  s4: 0,
  orb1: 0,
  orb2: 0,
  tMark: 0,
  tMark2: 0,
  pts: 0,
  skyOut: 0,
  solid: 0,
  rad4: 0,
  rad1: 0,
  lines: 0,
  car: 0,
  cap1: 0,
  cap2: 0,
  cap3: 0,
  cap4: 0,
  cap5: 0,
  cap6: 0,
  cap7: 0,
  cap8: 0,
  cap9: 0,
  cap10: 0,
  cap11: 0,
  cap12: 0,
  cap13: 0,
};

const scene: Scene<S> = {
  id: "position",
  title: "Die Position",
  base,
  steps: [
    // —— 14.1 硬切：放大的旧面板 ——
    {
      scene: 14,
      label: "硬切：把第十场那块面板放大成一张记录 Position · Δt · d = c·Δt",
      speak: "Erinnern wir uns an die alte Nachricht: Position und Zeitdifferenz.",
      patch: { pnl: 1, cap1: 1 },
    },
    // —— 14.2 一列变两列 ——
    {
      scene: 14,
      label: "Position 那一格从中间裂开，变成 Bahn 与 t 两列；新列上扫过一道高亮",
      speak:
        "Die Position reicht nicht — sie ist schon veraltet, wenn sie ankommt. Aber die Bahnparameter plus die Sendezeit reichen.",
      patch: { split: 1, cap1: 0, cap2: 1 },
      dur: 1600,
    },
    // —— 14.3a 切回地球 ——
    {
      scene: 14,
      label: "硬切回地球与观测那张图：右边换成新的数据结构，卫星停在弧的起点",
      speak: "Der Empfänger rechnet die Position selbst aus.",
      patch: {
        pnl: 0,
        split: 0,
        cap2: 0,
        mini: 1,
        glue: 1,
        stale: 1,
        eg: 1,
        ax13: 1,
        stn13: 1,
        satO: 1,
        prog: 1,
        pred: 1,
      },
      dur: 1,
    },
    // —— 14.3b 不再落后 ——
    {
      scene: 14,
      label: "卫星沿轨道飞：旧的那种点停在原地、越落越远；贴着它的那个点一步不差",
      speak: "Sie ist nie zu spät.",
      patch: { satP: 0.97, stale: 0, cap3: 1 },
      dur: 3400,
    },
    // —— 14.4 换布局 ——
    {
      scene: 14,
      label: "镜头后退：地球移到左边；四颗卫星出现在上方；右侧立起四行数据",
      speak: "Vier Satelliten, vier Datenreihen — daraus wird die Position.",
      patch: {
        pull: 1,
        ax13: 0,
        stn13: 0,
        orbDim: 0,
        satO: 0,
        glue: 0,
        mini: 0,
        sats: 1,
        tab: 1,
        rows: 1,
        cap3: 0,
        cap4: 1,
      },
      dur: 2600,
    },

    // —— 15.1 四行就位 ——
    {
      scene: 15,
      label: "四行数据依次点亮：四个数据集就位，地球和四颗卫星都在",
      speak: "Vier Satelliten senden. Vier Bahnen, vier Sendezeiten, vier Laufzeiten.",
      patch: { ready: 1, cap4: 0, cap5: 1 },
      dur: 1500,
    },
    // —— 15.2 第一颗：轨道与时间 ——
    {
      scene: 15,
      label: "第一行的 Bahn + t 亮起；这颗卫星的轨道浮出来，轨道上那个点滑到发送时刻",
      speak: "Die Sendezeit sagt uns, wo der Satellit in dem Moment war.",
      patch: { hl: 1, hlRow: 1, hlA: 0, hlB: 1, orb1: 1, tMark: 1, cap5: 0, cap6: 1 },
      dur: 2800,
    },
    // —— 15.3 第一颗：距离 → 球 ——
    {
      scene: 15,
      label: "Δt + d 亮起；d = c·Δt；以这颗卫星为球心、d 为半径的球长出来",
      speak:
        "Aus der Laufzeit wird eine Entfernung: Der Empfänger liegt irgendwo auf einer Kugel um diesen Satelliten.",
      patch: { hlA: 2, hlB: 3, s1: 1, fmlD: 1, orb1: 0, rad1: 1, cap6: 0, cap7: 1 },
      dur: 2600,
    },
    // —— 15.4 第二颗 → 一个圆 ——
    {
      scene: 15,
      label: "第二颗压缩走一遍：轨道一闪、球长出来；两球交出那个圆",
      speak: "Zwei Kugeln schneiden sich in einem Kreis.",
      patch: { hlRow: 2, s2: 1, orb2: 1, tMark2: 1, ring: 1, rad1: 0, cap7: 0, cap8: 1 },
      dur: 3200,
    },
    // —— 15.5 收掉两个球 ——
    {
      scene: 15,
      label: "两个球淡出，只留那个圆",
      speak: "Dieser Kreis ist die Menge aller möglichen Positionen.",
      patch: { s1: 0, s2: 0, orb2: 0, tMark2: 0 },
      dur: 1400,
    },
    // —— 15.6 第三颗 → 两个点 ——
    {
      scene: 15,
      label: "第三颗的球面切过这个圆：只剩两个候选点，一个在地球上、一个在太空里",
      speak:
        "Eine dritte Kugel macht daraus zwei mögliche Punkte — einer davon liegt auf der Erde, der andere weit draußen im Raum.",
      patch: { hlRow: 3, s3: 1, pts: 1, cap8: 0, cap9: 1 },
      dur: 2600,
    },
    // —— 15.7 收掉第三个球 ——
    {
      scene: 15,
      label: "收掉第三个球：只剩两个点",
      speak: "Zwei Punkte reichen noch nicht.",
      patch: { s3: 0, cap9: 0, cap10: 1 },
      dur: 1200,
    },
    // —— 15.8 第四颗 → 一个点 ——
    {
      scene: 15,
      label: "第四颗的球面经过地球上那个点，却够不到太空里那个 —— 后者淡出",
      speak: "Die vierte Kugel geht durch den irdischen Punkt — aber nicht durch den anderen.",
      patch: { hlRow: 4, s4: 1, skyOut: 1, cap10: 0, cap11: 1 },
      dur: 2600,
    },
    // —— 15.9 确认 ——
    {
      scene: 15,
      label: "第四个球的半径线从球心连到那个点；点变实心",
      speak: "Damit bleibt eine Position.",
      patch: { rad4: 1, solid: 1, cap11: 0, cap12: 1 },
      dur: 1600,
    },
    // —— 15.10 收尾 ——
    {
      scene: 15,
      label: "球面退场；那个点上站起一辆车，四条线从四颗卫星连过来",
      speak: "Vier Messungen, ein Punkt — im idealen Modell.",
      patch: { s4: 0, rad4: 0, ring: 0, hl: 0, lines: 1, car: 1, cap12: 0, cap13: 1 },
      dur: 2600,
    },
  ],
};

/* ---------- 第十四场第一、二拍：那块被放大的旧面板 ---------- */

function BigPanel({ o, u }: { o: number; u: number }) {
  if (o < 0.004) return null;
  const b = edges(u);
  const top = BIG.top;
  const bot = BIG.top + BIG.h;
  const mid = top + BIG.h / 2 + 18; // 50px 等宽字的基线
  const half = (i: number) => (b[i] + b[i + 1]) / 2;

  const seen = clamp01((u - 0.28) / 0.32); // 新列上的字
  const gone = 1 - clamp01(u * 2.6); // 旧的那一格
  const sweep = clamp01((u - 0.6) / 0.4); // 高亮扫过
  const tint = clamp01((u - 0.9) / 0.1);

  return (
    <g opacity={o}>
      {/* 上下的细线 */}
      <line x1={b[0]} y1={top} x2={b[4]} y2={top} stroke={C.ink} strokeOpacity={0.17} strokeWidth={1.2} />
      <line x1={b[0]} y1={bot} x2={b[4]} y2={bot} stroke={C.ink} strokeOpacity={0.17} strokeWidth={1.2} />

      {/* 分格线：第一条是裂口 —— 位置固定，只从无到有；另两条跟着右边两格走 */}
      {[1, 2, 3].map((i) => (
        <line
          key={i}
          x1={b[i]}
          y1={top}
          x2={b[i]}
          y2={bot}
          stroke={C.ink}
          strokeOpacity={i === 1 ? 0.09 * clamp01(u * 3) : 0.09}
          strokeWidth={1}
        />
      ))}

      {/* 新列上那道高亮 */}
      {tint > 0.004 && (
        <rect x={b[1]} y={top} width={b[2] - b[1]} height={BIG.h} fill={C.blue} fillOpacity={0.05 * tint} />
      )}
      {sweep > 0.002 && sweep < 0.998 && (
        <rect
          x={lerp(b[1], b[2] - 110, sweep)}
          y={top}
          width={110}
          height={BIG.h}
          fill={C.blue}
          fillOpacity={0.1 * Math.sin(Math.PI * sweep)}
        />
      )}

      {/* 旧面板那三个字 */}
      {gone > 0.004 && (
        <g opacity={gone}>
          <text x={b[1]} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            Position
          </text>
          <text x={half(2)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            Δt
          </text>
          <text x={half(3)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            d = c·Δt
          </text>
        </g>
      )}

      {/* 裂开以后各占一格的四个字段 */}
      {seen > 0.004 && (
        <g opacity={seen}>
          <text x={half(0)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            Bahn
          </text>
          <text x={half(1)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fontStyle="italic" fill={C.ink}>
            t
          </text>
          <text
            x={half(1)}
            y={mid + 34}
            textAnchor="middle"
            fontFamily={F.mono}
            fontSize={13}
            fontStyle="italic"
            fill={C.ink3}
          >
            Sendezeit
          </text>
          <text x={half(2)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            Δt
          </text>
          <text x={half(3)} y={mid} textAnchor="middle" fontFamily={F.mono} fontSize={50} fill={C.ink}>
            d = c·Δt
          </text>
        </g>
      )}

      {/* 上面那行小字 */}
      <text
        x={b[0]}
        y={top - BIG.note}
        fontFamily={F.sans}
        fontSize={11}
        letterSpacing="0.13em"
        fill={C.ink3}
      >
        NACHRICHT
      </text>
    </g>
  );
}

/* ---------- 第三拍：右侧那块小面板（四格，和后来那张表同一套位置） ---------- */

function MiniPanel({ o }: { o: number }) {
  if (o < 0.004) return null;
  const top = MINI.top;
  const bot = MINI.top + MINI.h;
  const mid = top + MINI.h / 2 + 9;
  const c = CELL_X.map((x) => x + MINI.cell / 2);
  return (
    <g opacity={o}>
      <line x1={CELL_X[0]} y1={top} x2={MINI.right} y2={top} stroke={C.ink} strokeOpacity={0.17} strokeWidth={1.1} />
      <line x1={CELL_X[0]} y1={bot} x2={MINI.right} y2={bot} stroke={C.ink} strokeOpacity={0.17} strokeWidth={1.1} />
      {CELL_X.slice(1).map((x) => (
        <line key={x} x1={x} y1={top} x2={x} y2={bot} stroke={C.ink} strokeOpacity={0.09} strokeWidth={1} />
      ))}
      {COLS.map((name, i) => (
        <text
          key={name}
          x={c[i]}
          y={mid}
          textAnchor="middle"
          fontFamily={F.mono}
          fontSize={23}
          fontStyle={i === 1 ? "italic" : "normal"}
          fill={C.ink}
        >
          {name}
        </text>
      ))}
      <text
        x={c[1]}
        y={mid + 23}
        textAnchor="middle"
        fontFamily={F.mono}
        fontSize={11}
        fontStyle="italic"
        fill={C.ink3}
      >
        Sendezeit
      </text>
      <text x={CELL_X[0]} y={top - MINI.note} fontFamily={F.sans} fontSize={10} letterSpacing="0.13em" fill={C.ink3}>
        NACHRICHT
      </text>
    </g>
  );
}

/* ---------- 第四拍：右侧那张表（表头就是上面那块小面板） ---------- */

function Table({
  tab,
  rows,
  ready,
  hl,
  hlRow,
  hlA,
  hlB,
}: {
  tab: number;
  rows: number;
  ready: number;
  hl: number;
  hlRow: number;
  hlA: number;
  hlB: number;
}) {
  const top = ROWS.head;
  /* 高亮是一段格子（"这一刻用到的是哪几格"）：两端各自滑动，于是它会在表里平移、变宽 */
  const cx = (i: number) => CELL_X[0] + MINI.cell * i;
  const hlX = cx(hlA);
  const hlW = cx(hlB) + MINI.cell - cx(hlA);
  const hlY = top + ROWS.rule + ROWS.rh * (hlRow - 1);
  return (
    <>
      {hl > 0.004 && (
        <rect x={hlX + 2} y={hlY + 2} width={hlW - 4} height={ROWS.rh - 4} rx={5} fill={C.blue} fillOpacity={0.13 * hl} />
      )}
      {tab > 0.004 && (
        <g opacity={tab} transform={`translate(0 ${(1 - tab) * 6})`}>
          <line x1={CELL_X[0]} y1={top + ROWS.rule} x2={MINI.right} y2={top + ROWS.rule} stroke={C.ink} strokeOpacity={0.16} strokeWidth={1.1} />
          {COLS.map((name, i) => (
            <text key={name} x={CELL_X[i] + 6} y={top + ROWS.headText} fontFamily={F.sans} fontSize={11.5} letterSpacing="0.1em" fill={C.ink2}>
              {name}
            </text>
          ))}
          <text
            x={CELL_X[1] + 6}
            y={top + ROWS.note}
            fontFamily={F.mono}
            fontSize={9.5}
            fontStyle="italic"
            letterSpacing="0"
            fill={C.ink3}
          >
            Sendezeit
          </text>
        </g>
      )}
      {rows > 0.004 &&
        ROW_VALUES.map((r, k) => {
          const o = clamp01((rows - 0.5 - k * 0.07) / 0.26);
          if (o < 0.004) return null;
          const y = top + ROWS.rule + ROWS.rh * k + ROWS.rh / 2 + 5;
          /* 15.1：四行依次点亮 —— 每行闪一下，最后一行的闪完刚好这一拍结束 */
          const p = clamp01((ready - 0.1 - k * 0.19) / 0.13);
          const pu = p > 0.004 && p < 0.996 ? Math.sin(Math.PI * p) * 0.12 : 0;
          return (
            <g key={r.n} opacity={o} transform={`translate(0 ${(1 - o) * 8})`}>
              {pu > 0.004 && (
                <rect x={CELL_X[0] + 2} y={top + ROWS.rule + ROWS.rh * k + 2} width={MINI.right - CELL_X[0] - 4} height={ROWS.rh - 4} rx={5} fill={C.blue} fillOpacity={pu} />
              )}
              <text x={CELL_X[0] + 8} y={y} fontFamily={F.mono} fontSize={12} fill={C.ink3}>
                {r.n}
              </text>
              <text x={CELL_X[0] + 26} y={y} fontFamily={F.mono} fontSize={14} fill={C.ink2}>
                {r.bahn}
              </text>
              <text x={CELL_X[1] + 6} y={y} fontFamily={F.mono} fontSize={15} fill={C.ink}>
                {r.t}
              </text>
              <text x={CELL_X[2] + 6} y={y} fontFamily={F.mono} fontSize={15} fill={C.ink}>
                {r.dt}
              </text>
              <text x={CELL_X[3] + 6} y={y} fontFamily={F.mono} fontSize={15} fill={C.ink}>
                {r.d}
              </text>
            </g>
          );
        })}
    </>
  );
}

/* ---------- 画面 ---------- */

export function Position({ step, replay }: { step: number; replay: number }) {
  const s = useStage(scene, step, replay);

  /* 镜头后退放在这一拍的前半段：四行数据要在球和卫星都到位以后才出现。
     所以 ox/oy/z13 不交给补间量，而是由 pull 现算 —— pull 走完 53% 时镜头就到位了。 */
  const kp = clamp01(s.pull * 1.9);
  const ox = lerp(CAM_3D.ox, CAM6.ox, kp);
  const oy = lerp(CAM_3D.oy, CAM6.oy, kp);
  const z13 = lerp(CAM_3D.zoom, CAM6.zoom, kp);
  const camS = { ...s, ox, oy, z13 };

  /* 卫星此刻的位置、以及它出发时那个点（旧消息就冻在那儿） */
  const satNow = orbScreen(camS, arcT(s.satP));
  const satFrom = orbScreen(camS, arcT(SAT_P0));

  /* 四颗卫星：世界坐标固定，屏幕位置跟着相机走 */
  const vw = view({ target: { x: 0, y: 0, z: 0 }, cx: ox, cy: oy, yaw: s.y13, pitch: s.p13, zoom: z13 });
  const satK = 0.95 * (z13 / CAM6.zoom);

  const staleOp = clamp01((s.stale - 0.3) / 0.12);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* 1. 第十三场那张图：地球、轨道、基准点、坐标轴 */}
      <ObserveView s={camS} satP={s.satP} dim={s.orbDim} />

      {/* 2. 第十四场自己的东西 */}
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 旧消息：冻在卫星出发的那个点上，越落越远 */}
        {staleOp > 0.004 && (
          <g opacity={staleOp}>
            <line
              x1={satFrom.x.toFixed(1)}
              y1={satFrom.y.toFixed(1)}
              x2={satNow.x.toFixed(1)}
              y2={satNow.y.toFixed(1)}
              stroke={C.orange}
              strokeOpacity={0.55}
              strokeWidth={1.2}
              strokeDasharray="3 7"
              strokeLinecap="round"
            />
            <circle cx={satFrom.x.toFixed(1)} cy={satFrom.y.toFixed(1)} r={4.5} fill={C.orange} opacity={0.9} />
            <text
              x={(satFrom.x - 15).toFixed(1)}
              y={(satFrom.y + 26).toFixed(1)}
              textAnchor="end"
              fontFamily={F.mono}
              fontSize={11.5}
              fill={C.orange}
              opacity={0.85}
            >
              Position
            </text>
          </g>
        )}

        {/* 新的那种：由 f(t) 现算，钉在卫星上 */}
        {s.glue > 0.004 && (
          <g opacity={s.glue}>
            <circle cx={satNow.x.toFixed(1)} cy={satNow.y.toFixed(1)} r={26} fill="none" stroke={C.blue} strokeOpacity={0.42} strokeWidth={1.2} />
            <text
              x={(satNow.x - 15).toFixed(1)}
              y={(satNow.y - 14).toFixed(1)}
              textAnchor="end"
              fontFamily={F.mono}
              fontSize={12.5}
              fontStyle="italic"
              fill={C.blue}
              opacity={0.95}
            >
              f(t)
            </text>
          </g>
        )}

        {/* 第十五场：四颗球、交圆、两个解、车 */}
        <VierKugeln s={s} vw={vw} satK={satK} />

        {/* 面板与表 */}
        <BigPanel o={s.pnl} u={s.split} />
        <MiniPanel o={s.mini * (1 - clamp01((s.tab - 0.08) / 0.3))} />
        <Table
          tab={clamp01((s.tab - 0.2) / 0.45)}
          rows={s.rows}
          ready={s.ready}
          hl={s.hl}
          hlRow={s.hlRow}
          hlA={s.hlA}
          hlB={s.hlB}
        />
        {/* 距离那条公式：d = c · Δt */}
        {s.fmlD > 0.004 && (
          <g opacity={s.fmlD}>
            <text
              x={CELL_X[1] + 6}
              y={ROWS.head + ROWS.rule + ROWS.rh * 4 + 48}
              fontFamily={F.mono}
              fontSize={16}
              fill={C.ink}
            >
              d = c · Δt
            </text>
          </g>
        )}
      </svg>

      {/* 字幕：同一位置上的新旧两条不能同时可见（出去的先走完，进来的再进） */}
      {[
        { t: "Bisher: die Position.", o: s.cap1 },
        { t: "Jetzt: Bahn + Zeit.", o: s.cap2 },
        { t: "Die Position ist nie veraltet.", o: s.cap3 },
        { t: "Vier Datensätze.", o: s.cap4 },
        { t: "Vier Satelliten.", o: s.cap5 },
        { t: "Die Sendezeit wählt den Punkt.", o: s.cap6 },
        { t: "Du bist irgendwo auf dieser Kugel.", o: s.cap7 },
        { t: "2 Kugeln → ein Kreis", o: s.cap8 },
        { t: "3 Kugeln → zwei Punkte", o: s.cap9 },
        { t: "noch immer zwei Punkte", o: s.cap10 },
        { t: "4. Satellit → eine Position", o: s.cap11 },
        { t: "Vier Messungen, ein Punkt.", o: s.cap12 },
        { t: "Ideales Modell.", o: s.cap13 },
      ].map((c) => {
        const o = clamp01((c.o - 0.5) / 0.5);
        return o < 0.004 ? null : (
          <div
            key={c.t}
            style={{
              position: "absolute",
              left: 122,
              top: 690,
              opacity: o,
              transform: `translateY(${(1 - o) * 10}px)`,
              fontFamily: F.sans,
              fontSize: 40,
              fontWeight: 500,
              letterSpacing: "-0.02em",
              color: C.ink,
              whiteSpace: "nowrap",
            }}
          >
            {c.t}
          </div>
        );
      })}
    </div>
  );
}

export { scene as positionScene };
