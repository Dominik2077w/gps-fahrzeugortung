import type { Ease } from "./tween";
import { easeInOut } from "./tween";

/**
 * 一幕 = 一组步骤。每一步只写"和上一步不同的字段"（patch），
 * 装载时合并成完整目标状态 —— 于是任意一步都可以被直接跳达。
 */
export type StepDef<S extends object> = {
  /** 讲者视图里显示的这一步在做什么 */
  label: string;
  /** 屏幕这一拍对应的德语口播 */
  speak?: string;
  /** 归属剧本场景号（4 = 第一座站……），用于章节跳转与排版 */
  scene?: number;
  /** 相对上一步的变化 */
  patch?: Partial<S>;
  /** 补间时长（毫秒） */
  dur?: number;
  ease?: Ease;
};

export type Scene<S extends object> = {
  id: string;
  /** 顶部/讲者视图里的章节名 */
  title: string;
  speakTitle?: string;
  base: S;
  steps: StepDef<S>[];
};

export function resolveSteps<S extends object>(base: S, steps: StepDef<S>[]) {
  const resolved: S[] = [];
  let acc = { ...base };
  for (const s of steps) {
    acc = { ...acc, ...(s.patch ?? {}) };
    resolved.push(acc);
  }
  return resolved;
}

export const stepTiming = <S extends object>(s: StepDef<S>) => ({
  dur: s.dur ?? 760,
  ease: s.ease ?? easeInOut,
});
