const PHRASES = [
  "URBAN × CORE",
  "Rooted in origin, made to move",
  "Two lines. One mindset.",
  "From gym to street",
];

export default function Marquee() {
  const doubled = [...PHRASES, ...PHRASES];
  return (
    <div className="overflow-hidden bg-ink py-3.5" aria-hidden="true">
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center">
            {doubled.map((p, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span className="label px-6 text-bone/90">{p}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-ember" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
