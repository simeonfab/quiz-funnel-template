import type { ArchetypeSlug } from "@/lib/quiz-data";
import { ARCHETYPES } from "@/lib/quiz-data";

// The six archetype emblems, lifted verbatim from Emblem.dc.html.
// viewBox 0 0 100 100, stroke/fill:currentColor — colour is set by the accent.

interface EmblemSvgProps {
  size?: number;
}

export function BuilderEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="18" y="64" width="50" height="18" rx="3" />
      <rect x="26" y="45" width="46" height="18" rx="3" />
      <rect x="38" y="26" width="42" height="18" rx="3" fill="currentColor" />
      <path d="M60 20 l3 -8 M73 22 l7 -5 M79 33 l9 -1" strokeWidth="3.4" />
    </svg>
  );
}

export function JugglerEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
      <ellipse cx="50" cy="50" rx="40" ry="20" />
      <ellipse cx="50" cy="50" rx="20" ry="40" />
      <circle cx="50" cy="50" r="7" fill="currentColor" stroke="none" />
      <circle cx="10" cy="50" r="4.6" fill="currentColor" stroke="none" />
      <circle cx="90" cy="50" r="4.6" fill="currentColor" stroke="none" />
      <circle cx="50" cy="10" r="4.6" fill="currentColor" stroke="none" />
      <circle cx="71" cy="83" r="4.6" fill="currentColor" stroke="none" />
      <circle cx="79" cy="21" r="4.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function OperatorEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
      <path d="M24 76 A34 34 0 1 1 76 76" />
      <line x1="50" y1="52" x2="72" y2="34" />
      <circle cx="50" cy="52" r="5.5" fill="currentColor" stroke="none" />
      <line x1="50" y1="11" x2="50" y2="18" strokeWidth="3" />
      <line x1="21" y1="24" x2="26" y2="29" strokeWidth="3" />
      <line x1="79" y1="24" x2="74" y2="29" strokeWidth="3" />
      <line x1="13" y1="52" x2="20" y2="52" strokeWidth="3" />
      <line x1="80" y1="52" x2="87" y2="52" strokeWidth="3" />
    </svg>
  );
}

export function RationaliserEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 26 C26 14 12 42 30 38 C14 50 30 58 20 66 C34 64 24 80 42 74" />
      <path d="M46 50 h13 m-5 -5 l5 5 -5 5" />
      <g fill="currentColor" stroke="none">
        <circle cx="70" cy="34" r="4" /><circle cx="82" cy="34" r="4" /><circle cx="94" cy="34" r="4" />
        <circle cx="70" cy="50" r="4" /><circle cx="82" cy="50" r="4" /><circle cx="94" cy="50" r="4" />
        <circle cx="70" cy="66" r="4" /><circle cx="82" cy="66" r="4" /><circle cx="94" cy="66" r="4" />
      </g>
    </svg>
  );
}

export function AuditorEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="4" aria-hidden="true">
      <circle cx="50" cy="50" r="36" />
      <circle cx="50" cy="50" r="23" />
      <path d="M39 51 l8 9 16 -20" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExplorerEmblem({ size = 120 }: EmblemSvgProps) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M50 6 L57 43 L94 50 L57 57 L50 84 L43 57 L6 50 L43 43 Z" fill="currentColor" stroke="none" />
      <line x1="50" y1="50" x2="73" y2="27" />
      <line x1="50" y1="50" x2="73" y2="73" />
      <line x1="50" y1="50" x2="27" y2="73" />
      <line x1="50" y1="50" x2="27" y2="27" />
    </svg>
  );
}

const EMBLEMS: Record<ArchetypeSlug, (props: EmblemSvgProps) => React.ReactElement> = {
  builder: BuilderEmblem,
  juggler: JugglerEmblem,
  operator: OperatorEmblem,
  rationaliser: RationaliserEmblem,
  auditor: AuditorEmblem,
  explorer: ExplorerEmblem,
};

export function Emblem({
  type,
  size = 120,
  color,
}: {
  type: ArchetypeSlug;
  size?: number;
  color?: string;
}) {
  const Svg = EMBLEMS[type];
  return (
    <span
      style={{
        width: size,
        height: size,
        color: color ?? ARCHETYPES[type].accent,
        display: "inline-flex",
        lineHeight: 0,
      }}
    >
      <Svg size={size} />
    </span>
  );
}
