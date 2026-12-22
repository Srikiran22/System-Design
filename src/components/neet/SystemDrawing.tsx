import { useEffect, useId, useState } from "react";
import { useCourse } from "@/hooks/use-course";
import { SYSTEM_STEPS, placeSystem } from "@/lib/neet/clinic-system";
import { Arrow, BothWays, Part, Sheet } from "./Drawing";
import { TextLink } from "./Inline";

/** The booking service at the end of a phase. New parts are mint; parts still to come are faint. */
function Sketch({ phase, upright = false }: { phase: number; upright?: boolean }) {
  const marker = useId();
  const { alt, width, height, nodes, edges } = placeSystem(phase, upright);
  return (
    <Sheet layout={{ width, height }} alt={alt} marker={marker}>
      {edges.map(({ placed, since }) => (
        <Arrow key={placed.path} placed={placed} marker={marker} isNew={since === phase} />
      ))}
      {nodes.map(({ placed, since }) => (
        <g
          key={placed.node.id}
          className={`transition-opacity duration-500 ${since > phase ? "opacity-20" : ""}`}
        >
          <Part
            box={
              placed.node.id === "server" && phase >= 4
                ? { ...placed, node: { ...placed.node, many: true } }
                : placed
            }
            stroke={since === phase ? "stroke-accent" : "stroke-muted"}
            text={since === phase ? "fill-white" : "fill-text"}
          />
        </g>
      ))}
    </Sheet>
  );
}

export default function SystemDrawing({ phase }: { phase: number }) {
  return <BothWays upright={<Sketch phase={phase} upright />} wide={<Sketch phase={phase} />} />;
}

const STEPS = Object.keys(SYSTEM_STEPS).map(Number);
const LAST = STEPS.at(-1)!;

/** The same drawing growing from phase to phase, once by itself and then at the visitor's pace. */
export function GrowingSystem() {
  const phases = useCourse();
  const [phase, setPhase] = useState(STEPS[0]!);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase(LAST);
      setPlaying(false);
      return;
    }
    if (phase === LAST) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setPhase(phase + 1), 1800);
    return () => clearTimeout(timer);
  }, [phase, playing]);

  return (
    <figure>
      <SystemDrawing phase={phase} />
      <div role="group" aria-label="Phase to show" className="mt-5 flex flex-wrap gap-2">
        {STEPS.map((step) => (
          <button
            key={step}
            type="button"
            aria-pressed={step === phase}
            onClick={() => {
              setPlaying(false);
              setPhase(step);
            }}
            className={`border px-3 py-1 ${step === phase ? "border-accent text-accent" : "border-line text-muted hover:border-muted hover:text-white"}`}
          >
            Phase {step}
          </button>
        ))}
      </div>
      {/* All captions share one cell, so the page below keeps still as they change. */}
      <figcaption className="mt-3 grid max-w-[43rem]">
        {STEPS.map((step) => (
          <span
            key={step}
            aria-hidden={step !== phase}
            className={`col-start-1 row-start-1 ${step === phase ? "" : "invisible"}`}
          >
            {phases[step] && (
              <TextLink href={`/paths/${phases[step].slug}`}>{phases[step].title}</TextLink>
            )}
            . {SYSTEM_STEPS[step]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
