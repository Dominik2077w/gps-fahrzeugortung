import { useMemo } from "react";
import { resolveSteps, type Scene } from "./steps";
import { useTween, easeInOut, type Frame } from "./tween";

/**
 * 把 (幕, 步骤) 变成当前画面的数值状态。
 * 重播时从"上一步"的完整状态重新补间一次。
 */
export function useStage<S extends Record<string, number>>(
  scene: Scene<S>,
  step: number,
  replayNonce: number,
): S {
  const resolved = useMemo(() => resolveSteps(scene.base, scene.steps), [scene]);
  const i = Math.max(0, Math.min(step, resolved.length - 1));
  const def = scene.steps[i];
  const from = resolved[Math.max(0, i - 1)];
  return useTween(
    resolved[i] as Frame,
    def.dur ?? 760,
    def.ease ?? easeInOut,
    { nonce: replayNonce, from: from as Frame },
  ) as S;
}
