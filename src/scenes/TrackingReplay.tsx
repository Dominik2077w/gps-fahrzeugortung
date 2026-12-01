/**
 * 四站追踪回放的画面：斜坡上的四座站、四条线、历史点，以及可选的卫星。
 *
 * 第十场把它拆成两层用（连线和点在 SpaceWorld 之下、站在其上）；
 * 第十三场右侧把整套缩到一块留白里。两处共用同一份帧逻辑，点一更新，
 * 四条线就一起换到新的测量点。
 */
import { C } from "../tokens";
import { GroundStation } from "../components/GroundStation";
import { Satellite } from "../components/Satellite";
import { replayFrame, type ReplayRoute, type ReplayStation } from "./tracking";

export type TrackingReplayProps = {
  fly: number;
  route: ReplayRoute;
  stations: ReplayStation[];
  /** 站图标的整体缩放；四条线从 p.y − 66·k 出发 */
  stationK?: number;
  /** 整组不透明度 */
  opacity?: number;
  /** 每座站（连带它的连线）的不透明度 */
  stationOps?: number[];
  /** 让整组站向下沉多少 px（第十场退场用） */
  stationExit?: number;
  linesOp?: number;
  dotsOp?: number;
  lag?: number;
  dotScale?: number;
  showStations?: boolean;
  showLines?: boolean;
  showDots?: boolean;
  showSatellite?: boolean;
  satK?: number;
  satOp?: number;
};

export function TrackingReplay({
  fly,
  route,
  stations,
  stationK = 1.15,
  opacity = 1,
  stationOps,
  stationExit = 0,
  linesOp = 1,
  dotsOp = 1,
  lag = 0,
  dotScale = 1,
  showStations = true,
  showLines = true,
  showDots = true,
  showSatellite = false,
  satK = 1.55,
  satOp = 1,
}: TrackingReplayProps) {
  if (opacity < 0.004) return null;
  const frame = replayFrame(fly, route);
  const ops = stationOps ?? stations.map(() => 1);
  const anchors = stations.map((s) => ({ x: s.p.x, y: s.p.y - 66 * stationK }));

  return (
    <g opacity={opacity}>
      {/* 四条细线：共同指向最新的测量点 */}
      {showLines &&
        stations.map((_, i) => {
          const op = 0.55 * linesOp * ops[i];
          if (op < 0.004) return null;
          return (
            <line
              key={`line${i}`}
              x1={anchors[i].x.toFixed(1)}
              y1={(anchors[i].y + stationExit).toFixed(1)}
              x2={frame.target.x.toFixed(1)}
              y2={frame.target.y.toFixed(1)}
              stroke={C.blue}
              strokeOpacity={op}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          );
        })}

      {/* 卫星身后留下的位置点：旧点留在轨迹上，最后一个点带一圈光环 */}
      {showDots && dotsOp > 0.004 && frame.dots.length > 0 && (
        <g opacity={dotsOp}>
          {frame.dots.slice(0, -1).map((x, i) => (
            <circle key={`dot${i}`} cx={x.toFixed(1)} cy={route.y} r={4 * dotScale} fill={C.blue} opacity={0.5} />
          ))}
          <circle cx={frame.last!.toFixed(1)} cy={route.y} r={5.6 * dotScale} fill={C.blue} opacity={0.92} />
          <circle
            cx={frame.last!.toFixed(1)}
            cy={route.y}
            r={10.5 * dotScale}
            fill="none"
            stroke={C.blue}
            strokeOpacity={0.3}
            strokeWidth={1.2}
          />
        </g>
      )}

      {/* 最后一个测量点 ↔ 卫星当前位置：这就是"太迟了"的那一段 */}
      {lag > 0.004 && frame.last !== null && (
        <line
          x1={frame.last.toFixed(1)}
          y1={route.y}
          x2={frame.satX.toFixed(1)}
          y2={route.y}
          stroke={C.orange}
          strokeOpacity={0.6 * lag}
          strokeWidth={1.2}
          strokeDasharray="3 7"
          strokeLinecap="round"
        />
      )}

      {/* 卫星：第十场由 SpaceWorld 画，这里只在右侧回放里用 */}
      {showSatellite && <Satellite p={{ x: frame.satX, y: route.y }} o={satOp} k={satK} />}

      {/* 四座站：一起沉下去时，连线和位置点跟着走 */}
      {showStations && (
        <g transform={`translate(0 ${stationExit.toFixed(1)})`}>
          {stations.map((s, i) => (
            <GroundStation key={`stn${i}`} p={s.p} o={ops[i]} k={stationK} dish={s.dish} letter={s.letter} />
          ))}
        </g>
      )}
    </g>
  );
}
