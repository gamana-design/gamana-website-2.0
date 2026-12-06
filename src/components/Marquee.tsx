const PHRASES = [
  "URBAN × CORE",
  "Rooted in origin, made to move",
  "Two lines. One mindset.",
  "From gym to street",
];

/**
 * Decorative loop — aria-hidden, pauses on hover/focus, fully disabled under
 * prefers-reduced-motion (WIG: autoplay motion needs pause/stop + reduced variant).
 */
export default function Marquee() {
  const doubled = [...PHRASES, ...PHRASES];
  return (
    <div className="marquee overflow-hidden bg-strong py-3.5" aria-hidden="true">
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center">
            {doubled.map((p, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span className="label px-6 text-fg-inverse/90">{p}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
