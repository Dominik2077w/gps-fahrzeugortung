/**
 * `?instant` = 直接跳到每个状态（不做补间）。用于截图核对，也用于排练时快速翻页。
 * 无显示器/无 rAF 的环境（例如无头浏览器截图）会自动缺省为静止。
 */
export const INSTANT = new URLSearchParams(location.search).has("instant");
