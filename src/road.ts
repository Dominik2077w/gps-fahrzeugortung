/**
 * 第一幕那条山坡路 —— 场景 7 会把同一个东西重新画出来，所以放在这里共用。
 *
 * CAR_T 是精心选的：车停在这一点时，屏幕坐标正好等于黑森林那一章最后
 * "我"所在的位置（由三圆的交点投影而来），于是"我"变回这辆车时不用挪动一个像素。
 */
export const CAR_T = 0.45035;

export const roadX = (t: number) => -60 + t * 1720;
export const roadY = (t: number) => 622.3 - 60 * Math.sin(t * Math.PI * 1.05) - 20 * t;
export const roadAngle = (t: number) => {
  const dy = -60 * Math.PI * 1.05 * Math.cos(t * Math.PI * 1.05) - 20;
  return (Math.atan2(dy, 1720) * 180) / Math.PI;
};

export const CAR_POS = { x: roadX(CAR_T), y: roadY(CAR_T) };

/** 山坡地面的填充路径（世界切片的下半部分） */
export function groundPath(from = -0.06, to = 1.06, bottom = 920): string {
  const pts: string[] = [];
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push(`${roadX(t).toFixed(1)},${roadY(t).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")} L 1700 ${bottom} L -80 ${bottom} Z`;
}

/** 路面那条线本身 */
export function roadPath(from = -0.06, to = 1.06): string {
  const pts: string[] = [];
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n;
    pts.push(`${roadX(t).toFixed(1)},${roadY(t).toFixed(1)}`);
  }
  return `M ${pts.join(" L ")}`;
}
