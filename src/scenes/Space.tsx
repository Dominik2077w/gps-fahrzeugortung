import type { Scene } from "../engine/steps";
import { useStage } from "../engine/useStage";
import { useOneShot } from "../engine/tween";
import { VIEW_3D } from "../spaceLayout";
import { SPACE_BASE, SpaceWorld, type SpaceS } from "./SpaceWorld";

/* ---------- 第四章：从平面到空间（场景 7 收尾 + 8–9） ----------
 * 画面本身在 SpaceWorld 里 —— 第五章要接着它往下讲（见那边的注释）。
 */

export const spaceScene: Scene<SpaceS> = {
  id: "space",
  title: "Im Raum",
  base: SPACE_BASE,
  steps: [
    // —— 接第 38 拍：同一张图，先站住 ——
    {
      scene: 7,
      label: "停在这一帧上：这就是下一段的起点",
      speak: "Gleiches Prinzip — nur ist es im Raum ein bisschen komplizierter.",
      dur: 600,
    },
    // —— 场景 8：圆变成球面 ——
    {
      scene: 8,
      label: "镜头倾斜：这张图本身就是一块平面，向后倒下去",
      speak: "Im Raum kommt die Höhe dazu.",
      patch: { ...VIEW_3D, plane: 1, principle: 0, legend: 0, cap1: 1 },
      dur: 2400,
    },
    {
      scene: 8,
      label: "A 垂直抬起来：那个圆原地不动，成了球面被平面切出来的那一圈",
      speak: "Ein fester Abstand von einem Punkt ergibt dann keinen Kreis, sondern eine Kugeloberfläche.",
      patch: { lA: 1, sA: 1, up: 1, schnitt: 1, cap1: 0, cap2: 1 },
      dur: 1700,
    },
    // —— 场景 9：一个球一个球地相交 ——
    {
      scene: 9,
      label: "B 也升起来：两个球面相交成一个圆",
      speak: "Zwei Kugeloberflächen schneiden sich normalerweise in einem Kreis.",
      patch: { lB: 1, sB: 1, ring: 1, schnitt: 0, cap2: 0, cap3: 1 },
      dur: 1800,
    },
    {
      scene: 9,
      label: "把两个球收掉，只留这道交线",
      speak: "Halten wir nur diesen Kreis fest.",
      patch: { sA: 0, sB: 0, cA: 0, cB: 0, cC: 0.22 },
      dur: 1200,
    },
    {
      scene: 9,
      label: "第三个球面切过这个圆：两个候选点",
      speak: "Eine dritte Kugel macht daraus zwei mögliche Punkte.",
      patch: { lC: 1, sC: 1, cC: 1, pts: 1, cap3: 0, cap4: 1 },
      dur: 1900,
    },
    {
      scene: 9,
      label: "第三个球也收掉：还剩两个点",
      speak: "Es bleiben zwei Punkte. Welcher davon ist unsere Position?",
      patch: { sC: 0, cC: 0, ring: 0.4, cap4: 0, cap5: 1 },
      dur: 1200,
    },
    {
      scene: 9,
      label: "第四颗卫星从右侧进场",
      speak: "Also brauchen wir eine vierte Messung.",
      patch: { dIn: 1 },
      dur: 1400,
    },
    {
      scene: 9,
      label: "第四个球面经过车这一点 —— 半径正好是这个距离",
      speak: "Die vierte Kugel geht durch das Fahrzeug.",
      patch: { sD: 1, ray4: 1 },
      dur: 1600,
    },
    {
      scene: 9,
      label: "天上那个点不在球面上：只剩一个解",
      speak: "Der Punkt im Himmel liegt nicht auf ihr. Damit bleibt nur eine Position.",
      patch: { win: 1, ring: 0, cap5: 0, cap6: 1 },
      dur: 1200,
    },
    {
      scene: 9,
      label: "四个距离，一个共同点 —— 理想的几何模型",
      speak: "Das ist ein ideales geometrisches Modell. In der echten Satellitennavigation spielt zusätzlich die Uhr des Empfängers eine wichtige Rolle.",
      patch: { sD: 0, rays: 1, zoom: 0.7, cap6: 0, cap7: 1, model: 1 },
      dur: 1500,
    },
  ],
};

export function Space({ step, replay }: { step: number; replay: number }) {
  const s = useStage(spaceScene, step, replay);
  const pulse = useOneShot(step, 1500);
  return <SpaceWorld s={s} pulse={pulse} />;
}
