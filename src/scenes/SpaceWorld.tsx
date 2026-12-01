/* ---------- 第四章的画面：从平面到空间 ----------
 *
 * 这一段画面第五章还要接着用：第 51 拍必须和上一章末帧逐像素相同。
 * 所以两边走的是**同一段代码** —— 第五章只是把下面三个"把手"接过去：
 *
 *   w4        第四章那一整套（平面、点阵、地形、圆、球、半径、A/B/C）
 *             作为一块整体淡出；
 *   car*      车的屏幕位姿（第四章恒为路面上那一点）；
 *   d*        第四颗卫星的屏幕位姿（相对它投影位置的偏移 + 缩放）。
 *
 * 把手在第四章里都是常量，所以画面一个字都没变。
 */
import { useMemo } from "react";
import { C, F } from "../tokens";
import {
  add,
  dist3,
  mix,
  mul,
  sphereWire,
  splitRuns,
  threeSpheres,
  twoSpheres,
  v3,
  view,
  type Cam,
  type V3,
} from "../space3d";
import {
  CAR,
  CIRCLES,
  D4,
  D4_FROM,
  DOTS_ALPHA,
  FEET,
  GROUND_PTS,
  PLANE_DOTS,
  PLANE_QUAD,
  ROAD_PTS,
  SKYP,
  VIEW_FLAT,
  satAt,
} from "../spaceLayout";
import { CAR_POS, CAR_T, groundPath, roadAngle, roadPath } from "../road";
import { Car } from "../components/Car";
import { Satellite, SatLabel } from "../components/Satellite";

export type SpaceS = {
  pitch: number;
  yaw: number;
  zoom: number;
  plane: number;
  principle: number;
  legend: number;
  lA: number;
  lB: number;
  lC: number;
  sA: number;
  sB: number;
  sC: number;
  sD: number;
  cA: number;
  cB: number;
  cC: number;
  dIn: number;
  ring: number;
  pts: number;
  win: number;
  ray4: number;
  rays: number;
  schnitt: number;
  up: number;
  cap1: number;
  cap2: number;
  cap3: number;
  cap4: number;
  cap5: number;
  cap6: number;
  cap7: number;
  model: number;
  /* —— 第五章的把手 —— */
  w4: number;
  carX: number;
  carY: number;
  carRot: number;
  carScale: number;
  dX: number;
  dY: number;
  dScale: number;
  dLab: number;
  dRot: number;
  carOp: number;
  dOp: number;
};

export const SPACE_BASE: SpaceS = {
  pitch: VIEW_FLAT.pitch,
  yaw: VIEW_FLAT.yaw,
  zoom: VIEW_FLAT.zoom,
  plane: 0,
  principle: 1,
  legend: 1,
  lA: 0,
  lB: 0,
  lC: 0,
  sA: 0,
  sB: 0,
  sC: 0,
  sD: 0,
  cA: 1,
  cB: 1,
  cC: 1,
  dIn: 0,
  ring: 0,
  pts: 0,
  win: 0,
  ray4: 0,
  rays: 0,
  schnitt: 0,
  up: 0,
  cap1: 0,
  cap2: 0,
  cap3: 0,
  cap4: 0,
  cap5: 0,
  cap6: 0,
  cap7: 0,
  model: 0,
  w4: 1,
  carX: CAR_POS.x,
  carY: CAR_POS.y,
  carRot: roadAngle(CAR_T),
  carScale: 1.25,
  dX: 0,
  dY: 0,
  dScale: 1,
  dLab: 1,
  dRot: 0,
  carOp: 1,
  dOp: 1,
};

const CAPS = [
  "2D: Kreis",
  "3D: Kugeloberfläche",
  "2 Kugeln → ein Kreis",
  "3 Kugeln → zwei Punkte",
  "noch immer zwei Punkte",
  "4. Satellit → eine Position",
  "Ideales geometrisches Modell",
];

function Caption({ t, o }: { t: string; o: number }) {
  if (o < 0.004) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 122,
        top: 700,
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
      {t}
    </div>
  );
}

export function SpaceWorld({ s, pulse = 0 }: { s: SpaceS; pulse?: number }) {
  const cam: Cam = { target: CAR, cx: CAR_POS.x, cy: CAR_POS.y, yaw: s.yaw, pitch: s.pitch, zoom: s.zoom };
  const vw = view(cam);
  const flat = s.pitch === VIEW_FLAT.pitch && s.yaw === VIEW_FLAT.yaw && s.zoom === VIEW_FLAT.zoom;

  const dotPaths = useMemo(() => {
    const r = 1.25;
    return PLANE_DOTS.map((band) => {
      const out: string[] = [];
      for (const d of band) {
        const q = vw.to(d);
        out.push(`M${(q.x - r).toFixed(1)} ${(q.y - r).toFixed(1)}h${2 * r}v${2 * r}h${-2 * r}z`);
      }
      return out.join("");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.pitch, s.yaw, s.zoom]);

  /* 三个参考点：脚下不动，只往上抬；半径每帧按"到车的距离"重算 */
  const centers = [satAt(0, s.lA), satAt(1, s.lB), satAt(2, s.lC)];
  const radii = centers.map((c) => dist3(c, CAR));
  const satScreen = centers.map((c) => vw.to(c));

  /* 第四颗：投影位置 + 第五章给的偏移。第四章里偏移是 0。 */
  const dWorld = mix(D4_FROM, D4, s.dIn);
  const dRad = dist3(dWorld, CAR);
  const dProj = vw.to(dWorld);
  const dP = { x: dProj.x + s.dX, y: dProj.y + s.dY };

  /* 交线、交点也每帧现算 —— 球在抬的过程中它们跟着走，不会脱开 */
  const ringGeo = twoSpheres(centers[0], radii[0], centers[1], radii[1]);
  const triple = threeSpheres(centers[0], radii[0], centers[1], radii[1], centers[2], radii[2]);
  const skyPt = triple ? (dist3(triple[0], CAR) > dist3(triple[1], CAR) ? triple[0] : triple[1]) : SKYP;

  /* 车的屏幕位置由第五章接管；第四章恒为 CAR_POS（投影把目标点钉在那里） */
  const carP = { x: s.carX, y: s.carY };
  const skyP = vw.to(skyPt);

  /* 平面上的东西（汽车、还没升起来的卫星）要跟着平面一起倒下去。
     俯视时这块仿射变换正好是恒等，所以第一帧不变；镜头一倾，它们就躺平了。 */
  const yawR = (s.yaw * Math.PI) / 180;
  const pitchR = (s.pitch * Math.PI) / 180;
  const plat = {
    a: s.zoom * Math.cos(yawR),
    b: s.zoom * Math.sin(pitchR) * Math.sin(yawR),
    c: -s.zoom * Math.sin(yawR),
    d: s.zoom * Math.sin(pitchR) * Math.cos(yawR),
  };
  const mtx = (m: { a: number; b: number; c: number; d: number }) =>
    `matrix(${m.a.toFixed(5)} ${m.b.toFixed(5)} ${m.c.toFixed(5)} ${m.d.toFixed(5)} 0 0)`;
  /** 从"躺在平面上"平滑过渡到"立着朝向观众" */
  const flatToUpright = (t: number) =>
    mtx({
      a: plat.a + (1 - plat.a) * t,
      b: plat.b * (1 - t),
      c: plat.c * (1 - t),
      d: plat.d + (1 - plat.d) * t,
    });

  /* 交线进到球体内部的那一段：画在球面下面、颜色压暗，
     于是观众能看见这条线是**穿过**那个球的 */
  const sphereList = [
    { c: centers[0], r: radii[0], op: s.sA },
    { c: centers[1], r: radii[1], op: s.sB },
    { c: centers[2], r: radii[2], op: s.sC },
    { c: dWorld, r: dRad, op: s.sD },
  ].filter((o) => o.op > 0.02);
  const ringPts = ringGeo ? vw.ring(ringGeo.c, ringGeo.n, ringGeo.r, 220) : [];
  const ringFlags = ringPts.map((p) => sphereList.some((o) => dist3(p, o.c) < o.r * 0.99));
  const ringRuns = ringPts.length ? splitRuns(vw, ringPts, ringFlags) : [];
  const cutOp = Math.max(0, ...sphereList.map((o) => (ringPts.some((p) => dist3(p, o.c) < o.r * 0.99) ? o.op : 0)));
  const ringOut = 0.88 * s.ring;
  const ringIn = 0.88 * s.ring * (1 - 0.66 * cutOp);

  // 截线标注：从 A 的圆上取一点向外引
  const cutAng = (208 * Math.PI) / 180;
  const cutPt = add(FEET[0], mul(v3(Math.cos(cutAng), Math.sin(cutAng), 0), CIRCLES[0]));
  const cutS = vw.to(cutPt);
  const cutC = vw.to(FEET[0]);
  const lead = 1 / (Math.hypot(cutS.x - cutC.x, cutS.y - cutC.y) || 1);
  const cutEnd = { x: cutS.x + (cutS.x - cutC.x) * lead * 48, y: cutS.y + (cutS.y - cutC.y) * lead * 48 };

  const sphereOf = (c: V3, r: number) => {
    const wires = sphereWire(vw, c, r, [-0.72, -0.36, 0, 0.36, 0.72]);
    return (
      <>
        {wires.map((w, j) => (
          <polyline
            key={j}
            points={w.pts}
            fill="none"
            stroke={C.blue}
            strokeOpacity={w.on ? 0.19 : 0.075}
            strokeWidth={1}
            strokeLinejoin="round"
          />
        ))}
        <circle cx={vw.to(c).x} cy={vw.to(c).y} r={r * s.zoom} fill={C.blue} fillOpacity={0.055} stroke={C.blue} strokeOpacity={0.31} strokeWidth={1.55} />
      </>
    );
  };

  return (
    <>
      <svg width={1600} height={900} viewBox="0 0 1600 900" style={{ position: "absolute", inset: 0 }}>
        {/* 这套东西在第五幕会整块收掉 */}
        <g opacity={s.w4}>
          {/* 平面本身：一整块，四边都在画外 */}
          <polygon points={vw.poly(PLANE_QUAD)} fill={C.ink} fillOpacity={0.026 * s.plane} />
          {dotPaths.map((d, i) => (
            <path key={i} d={d} fill={C.ink} opacity={DOTS_ALPHA[i] * s.plane} />
          ))}

          {/* 场景 7 那块地形、那条路 —— 现在它们躺在这个平面上。
              恒等位姿时直接用场景 7 的原始路径，保证第一帧逐像素相同。 */}
          {flat ? (
            <>
              <path d={groundPath()} fill={C.ink} fillOpacity={0.045} />
              <path d={roadPath()} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.6} strokeLinecap="round" />
            </>
          ) : (
            <>
              <polygon points={vw.poly(GROUND_PTS)} fill={C.ink} fillOpacity={0.045} />
              <polyline points={vw.poly(ROAD_PTS)} fill="none" stroke={C.ink} strokeOpacity={0.22} strokeWidth={1.6} strokeLinecap="round" />
            </>
          )}

          {/* 平面上那三个圆：抬起来以后，它们就是球面的截线 */}
          {FEET.map((f, i) => {
            const o = [s.cA, s.cB, s.cC][i];
            if (o < 0.004) return null;
            if (flat) {
              return (
                <circle
                  key={`c${i}`}
                  cx={(800 + f.x).toFixed(1)}
                  cy={(450 + f.y).toFixed(1)}
                  r={Number(CIRCLES[i].toFixed(1))}
                  fill="none"
                  stroke={C.blue}
                  strokeOpacity={0.62 * o}
                  strokeWidth={1.7}
                  vectorEffect="non-scaling-stroke"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={0}
                />
              );
            }
            return (
              <polyline
                key={`c${i}`}
                points={vw.poly(vw.ring(f, v3(0, 0, 1), CIRCLES[i], 320), true)}
                fill="none"
                stroke={C.blue}
                strokeOpacity={0.62 * o}
                strokeWidth={1.7}
                strokeLinejoin="round"
              />
            );
          })}

          {/* 截线的说明 */}
          <g opacity={s.schnitt}>
            <line x1={cutS.x} y1={cutS.y} x2={cutEnd.x} y2={cutEnd.y} stroke={C.blue} strokeOpacity={0.5} strokeWidth={1.1} />
            <circle cx={cutEnd.x} cy={cutEnd.y} r={2.2} fill={C.blue} opacity={0.7} />
            <text
              x={cutEnd.x + 10}
              y={cutEnd.y + 4}
              fontFamily={F.sans}
              fontSize={15}
              fontWeight={500}
              fill={C.blue}
              style={{ paintOrder: "stroke", stroke: C.bg, strokeWidth: 6, strokeLinejoin: "round" }}
            >
              Schnitt
            </text>
          </g>
        </g>

        {/* 球面：一次最多两个，所以内部可以画清楚 */}
        <g opacity={s.w4}>
          {[s.sA, s.sB, s.sC].map((k, i) =>
            k < 0.004 ? null : (
              <g key={`s${i}`} opacity={k}>
                {sphereOf(centers[i], radii[i])}
              </g>
            ),
          )}
          {s.sD > 0.004 && <g opacity={s.sD}>{sphereOf(dWorld, dRad)}</g>}
          {/* 第四个球的半径：从球心量到车上。球收掉以后这条线还在 */}
          {s.ray4 > 0.004 && (
            <line x1={dP.x} y1={dP.y} x2={carP.x} y2={carP.y} stroke={C.blue} strokeOpacity={0.42 * s.ray4} strokeWidth={1.35} />
          )}

          {/* 交线进到球体内部的那一段：压在球面之下、颜色变淡，
              于是能看见这条线是**穿过**那个球的 */}
          {s.ring > 0.004 &&
            ringRuns
              .filter((r) => r.on)
              .map((r, i) => (
                <polyline key={`in${i}`} points={r.pts} fill="none" stroke={C.orange} strokeOpacity={ringIn} strokeWidth={2} strokeLinejoin="round" />
              ))}

          {/* 交线露在球体外的那两段：画在最上面 */}
          {s.ring > 0.004 &&
            ringRuns
              .filter((r) => !r.on)
              .map((r, i) => (
                <polyline key={`out${i}`} points={r.pts} fill="none" stroke={C.orange} strokeOpacity={ringOut} strokeWidth={2.6} strokeLinejoin="round" />
              ))}

          {/* 四条半径：从四颗卫星同时收向车 */}
          {s.rays > 0.004 && (
            <g>
              {/* 另外三段半径同时收向车；第四段（D 的）在上一拍已经量好了 */}
              {[0, 1, 2].map((i) => {
                const p = satScreen[i];
                const e = mix(v3(p.x, p.y, 0), v3(carP.x, carP.y, 0), s.rays);
                return <line key={i} x1={p.x} y1={p.y} x2={e.x} y2={e.y} stroke={C.blue} strokeOpacity={0.42} strokeWidth={1.35} />;
              })}
            </g>
          )}
        </g>

        {/* 前三颗卫星：第五幕会整组收掉，只留第四颗 */}
        <g opacity={s.w4}>
          {satScreen.map((p, i) => (
            <g key={`sat${i}`}>
              <Satellite p={p} o={1} m={flatToUpright(s.up)} />
              <SatLabel p={p} letter={["A", "B", "C"][i]} dy={24} />
            </g>
          ))}
        </g>

        {/* 第四颗：整个第五章要靠它讲"卫星在动" */}
        <g opacity={s.dIn * s.dOp}>
          <Satellite
            p={dP}
            o={Math.min(1, s.dIn)}
            k={s.dScale}
            m={s.dRot === 0 ? undefined : `rotate(${s.dRot.toFixed(1)})`}
          />
          <SatLabel p={dP} letter="D" dy={24} o={s.dIn * s.dLab} />
        </g>

        {/* 车 */}
        <g opacity={s.carOp} transform={`translate(${carP.x.toFixed(1)} ${carP.y.toFixed(1)}) ${flatToUpright(s.up)} rotate(${s.carRot.toFixed(2)}) scale(${s.carScale})`}>
          <Car />
        </g>

        {/* 两个候选解：一个是车，一个在天上 */}
        <g opacity={s.w4}>
          <g opacity={s.pts}>
            <line
              x1={carP.x}
              y1={carP.y}
              x2={skyP.x}
              y2={skyP.y}
              stroke={C.orange}
              strokeOpacity={0.42 * (1 - s.win)}
              strokeWidth={1.2}
              strokeDasharray="3 7"
            />
            <g opacity={1 - s.win}>
              <circle cx={skyP.x} cy={skyP.y} r={22} fill="none" stroke={C.orange} strokeOpacity={0.28} strokeWidth={1.2} />
              <circle cx={skyP.x} cy={skyP.y} r={9} fill="none" stroke={C.orange} strokeWidth={2.4} />
              <text
                x={skyP.x + 16}
                y={skyP.y + 6}
                fontFamily={F.sans}
                fontSize={17}
                fontWeight={500}
                fill={C.orange}
                style={{ paintOrder: "stroke", stroke: C.bg, strokeWidth: 6, strokeLinejoin: "round" }}
              >
                ?
              </text>
            </g>
            <g>
              {s.win > 0.004 && (
                <circle
                  cx={carP.x}
                  cy={carP.y}
                  r={9 + pulse * 34}
                  fill="none"
                  stroke={C.orange}
                  strokeWidth={1.2}
                  opacity={(1 - pulse) * 0.6 * s.win}
                />
              )}
              <circle cx={carP.x} cy={carP.y} r={19} fill="none" stroke={C.orange} strokeOpacity={0.26 + 0.2 * s.win} strokeWidth={1.2} />
              <circle cx={carP.x} cy={carP.y} r={9 + 1.5 * s.win} fill={s.win > 0.5 ? C.orange : "none"} stroke={C.orange} strokeWidth={2.4} />
            </g>
          </g>
        </g>
      </svg>

      {/* 第 38 拍那两行字：镜头一动就退场 */}
      <div
        style={{
          position: "absolute",
          left: 122,
          top: 700,
          opacity: s.principle,
          fontFamily: F.sans,
          fontSize: 40,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: C.ink,
          whiteSpace: "nowrap",
        }}
      >
        Gleiches Prinzip
      </div>
      <div
        style={{
          position: "absolute",
          left: 124,
          top: 760,
          opacity: s.legend * 0.9,
          fontFamily: F.sans,
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: C.ink3,
          whiteSpace: "nowrap",
          lineHeight: 1.9,
        }}
      >
        <div>Stationen → Satelliten</div>
        <div>Person → Fahrzeug</div>
      </div>

      {/* 字幕 */}
      {CAPS.map((t, i) => (
        <Caption key={t} t={t} o={[s.cap1, s.cap2, s.cap3, s.cap4, s.cap5, s.cap6, s.cap7][i]} />
      ))}

      <div
        style={{
          position: "absolute",
          left: 124,
          top: 760,
          opacity: s.model,
          fontFamily: F.sans,
          fontSize: 11,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: C.ink3,
          whiteSpace: "nowrap",
        }}
      >
        Ideales Modell · die Uhr des Empfängers ist hier nicht berücksichtigt
      </div>
    </>
  );
}
