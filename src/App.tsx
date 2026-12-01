import { useCallback, useEffect, useRef, useState } from "react";
import { ProgressBar, type ProgressScene } from "./components/ProgressBar";
import { Stage } from "./components/Stage";
import { C, F } from "./tokens";
import { Agenda, agendaScene } from "./scenes/Agenda";
import { Intro, introScene } from "./scenes/Intro";
import { Speed, speedScene } from "./scenes/Speed";
import { Forest, forestScene } from "./scenes/Forest";
import { Space, spaceScene } from "./scenes/Space";
import { Orbit, orbitScene } from "./scenes/Orbit";
import { Position, positionScene } from "./scenes/Position";
import { Bodensegment, bodensegmentScene } from "./scenes/Bodensegment";
import { Weltraumsegment, weltraumsegmentScene } from "./scenes/Weltraumsegment";
import { Fahrzeug, fahrzeugScene } from "./scenes/Fahrzeug";
import { Abspann, abspannScene } from "./scenes/Abspann";
import { useEnter } from "./engine/tween";

// seamless：进入这一幕时不淡入 —— 第 38 拍和下一章第一帧是同一张图，
// 靠这一点把"切"变成"镜头继续动"。
const deck = [
  { scene: introScene, Comp: Intro, seamless: false },
  { scene: speedScene, Comp: Speed, seamless: false },
  { scene: forestScene, Comp: Forest, seamless: false },
  { scene: spaceScene, Comp: Space, seamless: true },
  { scene: orbitScene, Comp: Orbit, seamless: true },
  // 第六幕第一拍是"回看"的硬切：seamless 在这里的作用是不淡入，切进去就是一整帧
  { scene: positionScene, Comp: Position, seamless: true },
  // 第三部分第一次落地：从「Ideales Modell.」硬切到地面系统总览
  { scene: bodensegmentScene, Comp: Bodensegment, seamless: true },
  // 空间段接在地面段之后：同一颗卫星从总览开始讲
  { scene: weltraumsegmentScene, Comp: Weltraumsegment, seamless: true },
  // 车辆端作为第三部分收尾，接在卫星段之后
  { scene: fahrzeugScene, Comp: Fahrzeug, seamless: true },
  // 片尾：左侧地球与汽车，右侧来源字幕；单拍，无淡入
  { scene: abspannScene, Comp: Abspann, seamless: true },
];

// 目录在已有节拍之前，旧截图与章节编号仍可直接跳转。
const agenda = { scene: agendaScene, Comp: Agenda, seamless: false };
const agendaCursor = -1;
type Chapter = (typeof deck)[number] | typeof agenda;

const cues = deck.flatMap((ch, ci) => ch.scene.steps.map((_, si) => ({ ci, si })));
const total = cues.length;
const sceneTitles: Partial<Record<number, string>> = {
  3: "Im Schwarzwald",
  4: "Erste Bodenstation",
  5: "Zweite Bodenstation",
  6: "Dritte Bodenstation",
  7: "Gleiches Prinzip",
  8: "Vom Kreis zur Kugel",
  9: "Ortung im Raum",
  10: "Bodenstation und Satellit",
  11: "Newtons Kanone",
  12: "Die Ellipse im Koordinatensystem",
  13: "Beobachtung der Satellitenbahn",
  14: "Bahn und Sendezeit",
  15: "Vier Kugeln, eine Position",
};
const progressScenes: ProgressScene[] = [];
for (const { ci, si } of cues) {
  const { scene } = deck[ci];
  const number = scene.steps[si].scene ?? progressScenes.length + 1;
  const previous = progressScenes.at(-1);
  // 场景 7 的最后一拍属于下一个组件，但仍是同一个场景。
  if (previous?.number === number) previous.stepCount += 1;
  else progressScenes.push({ number, title: sceneTitles[number] ?? scene.title, stepCount: 1 });
}

const controlSelector = "a, button, input, select, textarea, summary, [contenteditable], [role='button'], [role='link'], [role='slider'], [data-deck-control]";

const isControl = (target: EventTarget | null) => target instanceof Element && target.closest(controlSelector) !== null;

const readCursor = () => {
  const position = new URLSearchParams(location.search).get("c");
  if (position === null) return agendaCursor;
  const n = Number(position);
  return Number.isFinite(n) ? Math.max(0, Math.min(total - 1, Math.trunc(n))) : 0;
};

function SceneLayer({ chapter, step, replay }: { chapter: Chapter; step: number; replay: number }) {
  const fade = useEnter(560);
  const Comp = chapter.Comp;
  const opacity = chapter.seamless ? 1 : fade;
  return (
    <div style={{ position: "absolute", inset: 0, opacity }}>
      <Comp step={step} replay={replay} />
    </div>
  );
}

export default function App() {
  const [cursor, setCursor] = useState(readCursor);
  const [replay, setReplay] = useState(0);
  const [hud, setHud] = useState(() => new URLSearchParams(location.search).has("hud"));
  const [black, setBlack] = useState(false);
  const idle = useRef<number | undefined>(undefined);

  const go = useCallback((d: number) => {
    setCursor((c) => Math.max(agendaCursor, Math.min(total - 1, c + d)));
    setReplay(0);
  }, []);

  function jumpToStep(index: number) {
    if (index === cursor) return;
    setCursor(index);
    setReplay(0);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if ([" ", "ArrowRight", "ArrowDown", "PageDown", "ArrowLeft", "ArrowUp", "PageUp"].includes(k)) {
        e.preventDefault();
      }
      if (k === " " || k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === "Enter") go(1);
      else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp" || k === "Backspace") go(-1);
      else if (k === "r") setReplay((n) => n + 1);
      else if (k === "b") setBlack((b) => !b);
      else if (k === "h") setHud((h) => !h);
      else if (k === "f") {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
      } else if (/^[1-9]$/.test(k)) {
        // 数字键跳到第 n 幕开头
        const ci = Number(k) - 1;
        const idx = cues.findIndex((c) => c.ci === ci);
        if (idx >= 0) setCursor(idx);
      } else if (k === "Home") setCursor(agendaCursor);
      else if (k === "End") setCursor(total - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    let wheelIdle: number | undefined;
    let wheelDelta = 0;
    let wheelDirection = 0;
    let wheelAdvanced = false;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.detail > 1 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isControl(event.target)) return;
      if (window.getSelection()?.isCollapsed === false) return;
      go(1);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || isControl(event.target)) return;
      event.preventDefault();

      const direction = Math.sign(event.deltaY);
      if (direction !== wheelDirection) {
        wheelDirection = direction;
        wheelDelta = 0;
        wheelAdvanced = false;
      }

      // 同一个滚动手势的惯性事件只触发一次翻页。
      window.clearTimeout(wheelIdle);
      wheelIdle = window.setTimeout(() => {
        wheelDelta = 0;
        wheelAdvanced = false;
      }, 180);
      if (wheelAdvanced) return;

      const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
      wheelDelta += Math.abs(event.deltaY) * unit;
      if (wheelDelta < 16) return;
      wheelAdvanced = true;
      go(direction);
    };

    window.addEventListener("click", onClick);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("wheel", onWheel);
      window.clearTimeout(wheelIdle);
    };
  }, [go]);

  // 讲解时自动隐藏鼠标指针
  useEffect(() => {
    const wake = () => {
      document.body.style.cursor = "default";
      window.clearTimeout(idle.current);
      idle.current = window.setTimeout(() => (document.body.style.cursor = "none"), 2500);
    };
    wake();
    window.addEventListener("mousemove", wake);
    return () => window.removeEventListener("mousemove", wake);
  }, []);

  const cue = cues[cursor];
  const chapter = cue ? deck[cue.ci] : agenda;
  const stepIndex = cue?.si ?? 0;
  const step = chapter.scene.steps[stepIndex];
  const speak = step?.speak;

  return (
    <Stage>
      <SceneLayer key={chapter.scene.id} chapter={chapter} step={stepIndex} replay={replay} />

      {hud && (
        <div
          style={{
            position: "absolute",
            left: 24,
            bottom: 26,
            maxWidth: 820,
            fontFamily: F.mono,
            fontSize: 12,
            lineHeight: 1.65,
            color: C.ink3,
            background: "rgba(251,248,242,0.92)",
            border: `1px solid ${C.hairSoft}`,
            borderRadius: 6,
            padding: "8px 12px",
          }}
        >
          <div>
            {cue ? `${String(cursor + 1).padStart(2, "0")}/${total} · ${chapter.scene.title} · Szene ${step?.scene ?? "–"}` : agendaScene.title}
          </div>
          <div style={{ color: C.ink2 }}>{step?.label}</div>
          {speak && <div style={{ color: C.ink3, fontStyle: "italic" }}>„{speak}“</div>}
        </div>
      )}

      <ProgressBar scenes={progressScenes} completed={cursor + 1} onJump={jumpToStep} />

      {black && <div style={{ position: "absolute", inset: 0, background: "#000" }} />}

      <style>{`body { -webkit-font-smoothing: antialiased; }`}</style>
    </Stage>
  );
}
