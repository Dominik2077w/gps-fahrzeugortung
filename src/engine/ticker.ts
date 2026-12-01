// 一个全局 rAF 心跳：所有补间共用，有订阅者才跑。

type Cb = (now: number) => void;

const subs = new Set<Cb>();
let raf = 0;

function loop(now: number) {
  raf = requestAnimationFrame(loop);
  for (const cb of Array.from(subs)) cb(now);
  if (subs.size === 0 && raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

/** 订阅每帧回调，返回取消订阅函数。 */
export function tick(cb: Cb): () => void {
  subs.add(cb);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(cb);
  };
}
