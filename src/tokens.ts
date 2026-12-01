// 视觉令牌：暖白底、近黑字、蓝=定位站/卫星/测距、橙=接收者/结果。
// 颜色在这里改，全片一起变。

export const W = 1600;
export const H = 900;

export const C = {
  bg: "#FBF8F2",
  ink: "#14161B",
  ink2: "#5D6068",
  ink3: "rgba(20,22,27,0.38)",
  hair: "rgba(20,22,27,0.13)",
  hairSoft: "rgba(20,22,27,0.07)",
  blue: "#2B4ED8",
  blueSoft: "rgba(43,78,216,0.055)",
  orange: "#DE5511",
} as const;

export const F = {
  sans: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif',
  mono: '"SF Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

/** 章节标题用的大字 */
export const bigType = {
  fontSize: 74,
  lineHeight: 1.12,
  fontWeight: 500,
  letterSpacing: "-0.035em",
  color: C.ink,
} as const;

/** 小号全大写说明文字 */
export const label = {
  fontSize: 13,
  fontWeight: 500,
  letterSpacing: "0.16em",
  textTransform: "uppercase" as const,
  color: C.ink3,
} as const;
