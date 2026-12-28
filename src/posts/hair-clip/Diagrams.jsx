// Drawings for the hair clip post, inline so they are set in the site's own
// handwriting rather than whatever an <img> SVG falls back to.

const PINS = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => 62 + i * 18);

function Panel({ caption, children }) {
  return (
    <li>
      <svg viewBox="0 0 250 160" aria-hidden="true" className="w-full rounded-md border-2 border-ocean/30 bg-white font-gochi">
        {children}
      </svg>
      <p className="mt-2 font-gochi text-xl leading-snug">{caption}</p>
    </li>
  );
}

const Bench = () => <rect x="24" y="108" width="202" height="44" rx="6" fill="#e8eef4" stroke="#9fb6cc" strokeWidth="2" />;

/** A row of eight header pins side on; `y` is the top of the plastic strip. */
const Pins = ({ y }) => (
  <g>
    {PINS.map((x) => <rect key={x} x={x - 1.5} y={y - 14} width="3" height="56" fill="#8795a3" />)}
    <rect x="52" y={y} width="146" height="11" rx="2" fill="#1e2a38" />
  </g>
);

const SideBoard = ({ y }) => (
  <g>
    <rect x="50" y={y} width="150" height="7" rx="1.5" fill="#4289cb" />
    <rect x="44" y={y - 17} width="34" height="17" rx="4" fill="#c3cdd6" stroke="#8795a3" strokeWidth="1.5" />
    <rect x="118" y={y - 6} width="28" height="6" fill="#274270" />
  </g>
);

const Joint = ({ x, y }) => <path d={`M${x - 6} ${y}Q${x - 2} ${y - 3} ${x - 1.5} ${y - 11}H${x + 1.5}Q${x + 2} ${y - 3} ${x + 6} ${y}Z`} fill="#b9c2ca" stroke="#5f6d7a" />;

/** Getting the loose pins onto the board, side on. */
export function Soldering() {
  return (
    <ol className="grid gap-6 sm:grid-cols-2">
      <Panel caption="1. Push the long legs into the breadboard: one strip in column b, one in column f, both in rows 1 to 8.">
        <Pins y={97} />
        <Bench />
        <path d="M125 20V62M114 51L125 63L136 51" fill="none" stroke="#d64545" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </Panel>
      <Panel caption="2. Sit the ESP32 on top, chips facing up, so a short leg pokes through every hole.">
        <Pins y={97} />
        <SideBoard y={90} />
        {PINS.map((x) => <rect key={x} x={x - 1.5} y="83" width="3" height="7" fill="#8795a3" />)}
        <Bench />
      </Panel>
      <Panel caption="3. Hold the iron against the leg and its gold ring together for a second or two, then touch the solder to them. Do all 16.">
        <g transform="translate(125 0) scale(2.4) translate(-125 -62)">
          {[116, 134].map((x) => <rect key={x} x={x - 1.5} y="80" width="3" height="60" fill="#8795a3" />)}
          <rect x="60" y="101" width="130" height="12" fill="#1e2a38" />
          <rect x="60" y="94" width="130" height="7" fill="#4289cb" />
          {[116, 134].map((x) => <rect key={x} x={x - 7} y="93" width="14" height="2" fill="#d9a441" />)}
          <Joint x={116} y={93} />
          <path d="M136 91L160 66L165 71L138 93Z" fill="#8795a3" />
          <path d="M160 66L170 56L176 62L165 71Z" fill="#d64545" />
          <path d="M132 91Q118 84 104 68" fill="none" stroke="#b9c2ca" strokeWidth="2" strokeLinecap="round" />
        </g>
        <text x="42" y="30" textAnchor="middle" fontSize="19" fill="#274270">solder</text>
        <text x="196" y="80" textAnchor="middle" fontSize="19" fill="#274270">iron</text>
      </Panel>
      <Panel caption="4. Let it cool, then lift it out. The pins point down, and each joint is a small shiny cone.">
        <Pins y={77} />
        <SideBoard y={70} />
        {PINS.map((x) => <Joint key={x} x={x} y={70} />)}
      </Panel>
    </ol>
  );
}

function Tft({ children, label, className = '' }) {
  return (
    <div>
      <div className="rounded-lg bg-ink p-1.5 md:p-2.5">
        <div className={`relative aspect-[4/5] overflow-hidden ${className}`}>{children}</div>
      </div>
      <p className="mt-1.5 text-center font-gochi text-lg leading-tight">{label}</p>
    </div>
  );
}

/** What the test sketch puts on the screen, in order. */
export function TestScreens() {
  return (
    <div className="grid max-w-[640px] grid-cols-5 gap-2 md:gap-4">
      <Tft label="red" className="bg-[#ff0000]" />
      <Tft label="green" className="bg-[#00ff00]" />
      <Tft label="blue" className="bg-[#0000ff]" />
      <Tft label="Hello!" className="grid place-items-center bg-black">
        <span aria-hidden="true" className="font-mono text-[10px] font-bold text-white md:text-xl">Hello!</span>
      </Tft>
      <Tft label="a ball" className="bg-black">
        <span className="absolute left-[56%] top-[30%] aspect-square w-[16%] rounded-full bg-[#ff00ff]" />
      </Tft>
    </div>
  );
}

/** The battery version, which has not been built. */
export function BatteryPlan() {
  const parts = ['Battery', 'On/off switch', '5V booster', 'ESP32 and screen'];
  return (
    <figure>
      <ol className="flex flex-col gap-2 md:flex-row md:items-center md:gap-0">
        {parts.map((part, i) => (
          <li key={part} className="contents">
            {i > 0 && <span aria-hidden="true" className="ml-8 h-4 w-1 bg-ocean md:ml-0 md:h-1 md:w-8 md:shrink" />}
            <span className="rounded-md border-2 border-dashed border-ocean bg-[#dfeaf5] px-4 py-3 font-gochi text-xl leading-none">
              {part}
            </span>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3 font-gochi text-xl leading-snug text-charcoal">
        This is only my plan. I haven&apos;t built or tested it, so please don&apos;t copy it yet.
      </figcaption>
    </figure>
  );
}
