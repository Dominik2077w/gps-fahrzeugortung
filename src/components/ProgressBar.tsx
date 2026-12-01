import { useMemo, useState, type MouseEvent } from "react";
import { C, F } from "../tokens";

export type ProgressScene = {
  number: number;
  title: string;
  stepCount: number;
};

export function ProgressBar({ scenes, completed, onJump }: {
  scenes: readonly ProgressScene[];
  completed: number;
  onJump: (index: number) => void;
}) {
  const steps = useMemo(() => scenes.flatMap((scene) =>
    Array.from({ length: scene.stepCount }, (_, index) => ({ scene, number: index + 1 })),
  ), [scenes]);
  const [hoveredIndex, setHoveredIndex] = useState<number>();
  const hoveredStep = hoveredIndex === undefined ? undefined : steps[hoveredIndex];
  const currentStep = steps[completed - 1];

  function stepAt(event: MouseEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    if (width === 0 || steps.length === 0) return;
    const index = Math.floor((event.clientX - left) / width * steps.length);
    return Math.max(0, Math.min(steps.length - 1, index));
  }

  return (
    <div
      data-deck-control
      onPointerEnter={(event) => setHoveredIndex(stepAt(event))}
      onPointerMove={(event) => setHoveredIndex(stepAt(event))}
      onPointerLeave={() => setHoveredIndex(undefined)}
      onPointerCancel={() => setHoveredIndex(undefined)}
      onClick={(event) => {
        if (event.button !== 0 || event.detail > 1 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const index = stepAt(event);
        if (index !== undefined) onJump(index);
      }}
      style={{ position: "absolute", inset: "auto 0 0", height: 24, cursor: "pointer" }}
    >
      <div
        role="progressbar"
        aria-label="Fortschritt der Präsentation"
        aria-valuemin={0}
        aria-valuemax={steps.length}
        aria-valuenow={completed}
        aria-valuetext={currentStep ? `Szene ${currentStep.scene.number}, ${currentStep.scene.title}, Schritt ${currentStep.number} von ${currentStep.scene.stepCount}` : "Ablauf"}
        style={{
          position: "absolute",
          inset: "auto 0 0",
          height: 7,
          display: "grid",
          gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
        }}
      >
        {steps.map(({ number }, index) => (
          <div
            key={index}
            aria-hidden="true"
            style={{
              background: index === hoveredIndex ? C.orange : index < completed ? "rgba(43,78,216,0.65)" : C.hair,
              boxShadow: index > 0 ? `inset ${number === 1 ? 3 : 1}px 0 ${C.bg}` : undefined,
            }}
          />
        ))}
      </div>

      {hoveredIndex !== undefined && hoveredStep && (
        <div
          role="tooltip"
          style={{
            position: "absolute",
            left: `clamp(158px, ${(hoveredIndex + 0.5) / steps.length * 100}%, calc(100% - 158px))`,
            bottom: 20,
            transform: "translateX(-50%)",
            width: 300,
            boxSizing: "border-box",
            padding: "9px 13px",
            background: C.bg,
            border: `1px solid ${C.hair}`,
            borderRadius: 5,
            boxShadow: "0 4px 16px rgba(20,22,27,0.08)",
            fontFamily: F.sans,
            pointerEvents: "none",
          }}
        >
          <div style={{ color: C.ink, fontSize: 15, fontWeight: 600 }}>
            Szene {hoveredStep.scene.number} · {hoveredStep.scene.title}
          </div>
          <div style={{ marginTop: 4, color: C.ink2, fontSize: 13 }}>
            Schritt {hoveredStep.number} von {hoveredStep.scene.stepCount} · Gesamt {hoveredIndex + 1} von {steps.length}
          </div>
        </div>
      )}
    </div>
  );
}
