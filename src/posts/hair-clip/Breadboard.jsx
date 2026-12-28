// The board on its breadboard, seen from above, and the wires to the screen.

// Every wire: the pin on the screen, the breadboard hole it goes to, the name
// printed on the ESP32 there, and its colour. In the order of the screen's pins.
// The colours are the ones in wired-board.webp and wired-screen.webp.
const WIRES = [
  ['VCC', 'j1', '5V', 'White', '#ffffff'],
  ['GND', 'j2', 'G', 'Grey', '#8d979f'],
  ['CS', 'a3', '7', 'Brown', '#7a4a38'],
  ['RESET', 'a6', '10', 'Red', '#d8322f'],
  ['A0', 'j5', '3', 'Orange', '#f08a24'],
  ['SDA', 'a2', '6', 'Yellow', '#e6c200'],
  ['SCK', 'j4', '4', 'Blue', '#1d56b8'],
  ['LED', 'j3', '3.3', 'Purple', '#6b3f86'],
];
// A white wire needs an outline to show on a white drawing.
const edge = (colour) => (colour === '#ffffff' ? '#5d6d7c' : '#ffffff');

// Names printed on the underside of the board, top (USB end) to bottom.
const LEFT = ['5', '6', '7', '8', '9', '10', '20', '21'];
const RIGHT = ['5V', 'G', '3.3', '4', '3', '2', '1', '0'];

const PITCH = 21;
const COLUMNS = 'abcdefghij';
// The gap down the middle is as wide as two missing columns.
const colX = (c) => 78 + (COLUMNS.indexOf(c) + (c > 'e' ? 2 : 0)) * PITCH;
const rowY = (r) => 52 + (r - 1) * PITCH;
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function Board({ children }) {
  return (
    <>
      <rect x="40" y="8" width="284" height="252" rx="10" fill="#ffffff" stroke="#9fb6cc" strokeWidth="2" />
      <rect x={colX('e') + 14} y="8" width={colX('f') - colX('e') - 28} height="252" fill="#e8eef4" />
      {children}
      {[...COLUMNS].map((c) => (
        <text key={c} x={colX(c)} y="32" textAnchor="middle" fontSize="17" fill="#274270">{c}</text>
      ))}
      {ROWS.map((r) => (
        <g key={r}>
          {[...COLUMNS].map((c) => (
            <rect key={c} x={colX(c) - 3} y={rowY(r) - 3} width="6" height="6" rx="1" fill="#6b7f92" />
          ))}
        </g>
      ))}
    </>
  );
}

/** Drawn last, with a white edge, so wires can run behind the numbers. */
const RowNumbers = () => (
  <g className="font-read" fontSize="13" fontWeight="700" textAnchor="middle" fill="#274270" stroke="#ffffff" strokeWidth="5" paintOrder="stroke">
    {ROWS.map((r) => <text key={r} x="55" y={rowY(r) + 4.5}>{r}</text>)}
  </g>
);

// Pin names are in the plain face: in the handwriting, G reads as 6.
function Esp32() {
  const left = colX('b');
  const right = colX('f');
  return (
    <g>
      <rect x={left - 11} y={rowY(1) - 11} width={right - left + 22} height={7 * PITCH + 22} rx="6" fill="#274270" />
      <rect x={(left + right) / 2 - 21} y={rowY(1) - 14} width="42" height="28" rx="5" fill="#c3cdd6" stroke="#8795a3" strokeWidth="1.5" />
      <text x={(left + right) / 2} y={rowY(1) + 5} textAnchor="middle" fontSize="13" fill="#1e2a38">USB</text>
      <text x={(left + right) / 2} y={rowY(5)} textAnchor="middle" fontSize="19" fill="#EEE5BC">ESP32</text>
      {LEFT.map((name, i) => (
        <g key={name}>
          <circle cx={left} cy={rowY(i + 1)} r="5" fill="#EEE5BC" />
          <text x={left + 9} y={rowY(i + 1) + 5} className="font-read" fontWeight="700" fontSize="14" fill="#ffffff">{name}</text>
        </g>
      ))}
      {RIGHT.map((name, i) => (
        <g key={name}>
          <circle cx={right} cy={rowY(i + 1)} r="5" fill="#EEE5BC" />
          <text x={right - 9} y={rowY(i + 1) + 5} textAnchor="end" className="font-read" fontWeight="700" fontSize="14" fill="#ffffff">{name}</text>
        </g>
      ))}
    </g>
  );
}

/** Where the ESP32 goes, and which holes are joined to which. */
export function Placement() {
  return (
    <figure>
      <div className="rounded-md border-2 border-ocean/30 bg-white p-2 md:p-5">
        <svg
          viewBox="34 2 296 264"
          role="img"
          aria-label="The ESP32 across the middle gap of the breadboard, USB end at row 1, with its pins in columns b and f. Holes a, g, h, i and j are still free beside it."
          className="mx-auto w-full max-w-[520px] font-gochi"
        >
          <Board>
            <rect x={colX('a') - 9} y={rowY(3) - 9} width={4 * PITCH + 18} height="18" rx="9" fill="#EEE5BC" />
            <rect x={colX('f') - 9} y={rowY(3) - 9} width={4 * PITCH + 18} height="18" rx="9" fill="#EEE5BC" />
            <rect x={colX('a') - 9} y={rowY(10) - 9} width={4 * PITCH + 18} height="18" rx="9" fill="#EEE5BC" />
            <rect x={colX('f') - 9} y={rowY(10) - 9} width={4 * PITCH + 18} height="18" rx="9" fill="#EEE5BC" />
          </Board>
          <Esp32 />
          <RowNumbers />
        </svg>
      </div>
      <figcaption className="mt-2.5 font-gochi text-xl leading-snug text-charcoal">
        Left pins in column b, right pins in column f, USB end at row 1. The yellow strips show holes that are joined.
      </figcaption>
    </figure>
  );
}

const PIN_Y = 372;
const pinX = (i) => 42 + i * 41;
// Side lane out of the breadboard and the level each wire crosses at, by hole.
const ROUTES = {
  j5: [336, 274], j4: [344, 284], j3: [352, 294], j2: [360, 304], j1: [368, 314],
  a6: [28, 324], a3: [19, 334], a2: [10, 344],
};

/** The whole build, then the same thing as a list to work down. */
export function Wiring() {
  return (
    <figure>
      <div className="rounded-md border-2 border-ocean/30 bg-white p-2 md:p-5">
        <svg viewBox="0 0 378 472" aria-hidden="true" className="mx-auto w-full max-w-[640px] font-gochi">
          <Board />
          <Esp32 />
          <rect x="12" y={PIN_Y - 8} width="348" height="104" rx="10" fill="#c8453b" />
          <text x="186" y="456" textAnchor="middle" fontSize="18" fill="#ffffff">Back of the screen</text>
          {WIRES.map(([pin, hole, , , colour], i) => {
            const [lane, level] = ROUTES[hole];
            const x = colX(hole[0]);
            const y = rowY(Number(hole.slice(1)));
            const d = `M${x} ${y}H${lane}V${level}H${pinX(i)}V${PIN_Y}`;
            return (
              <g key={pin} fill="none" strokeLinejoin="round" strokeLinecap="round">
                {/* The white edge keeps wires apart where they cross. */}
                <path d={d} stroke="#ffffff" strokeWidth="8" />
                <path d={d} stroke={edge(colour)} strokeWidth="6.5" />
                <path d={d} stroke={colour} strokeWidth="4" />
                <circle cx={x} cy={y} r="6" fill={colour} stroke={edge(colour)} strokeWidth="1.5" />
                <circle cx={pinX(i)} cy={PIN_Y} r="6" fill={colour} stroke={edge(colour)} strokeWidth="1.5" />
                <text x={pinX(i)} y={PIN_Y + 28} textAnchor="middle" className="font-read" fontWeight="700" fontSize="13" stroke="none" fill="#ffffff">{pin}</text>
              </g>
            );
          })}
          <RowNumbers />
        </svg>
      </div>
      <figcaption className="mt-2.5 font-gochi text-xl leading-snug text-charcoal">
        Seen from above, with the back of the screen facing you. The colours match my wires, but any will do.
      </figcaption>
      <table className="mt-6 w-full max-w-[560px] text-left">
        <thead className="font-gochi text-xl leading-tight text-[#2f6ea9]">
          <tr>
            <th scope="col" className="pb-2 font-normal">Screen pin</th>
            <th scope="col" className="pb-2 font-normal"><span className="hidden sm:inline">Breadboard hole</span><span className="sm:hidden">Hole</span></th>
            <th scope="col" className="pb-2 font-normal">ESP32 pin</th>
            <th scope="col" className="pb-2 font-normal">My wire</th>
          </tr>
        </thead>
        <tbody className="font-read text-base sm:text-lg font-bold leading-tight">
          {WIRES.map(([pin, hole, name, wire, colour]) => (
            <tr key={pin} className="border-t border-ocean/25">
              <th scope="row" className="whitespace-nowrap py-2 pr-2 font-bold">
                {pin}
              </th>
              <td className="py-2">{hole}</td>
              <td className="py-2">{name}</td>
              <td className="whitespace-nowrap py-2 font-normal">
                <span aria-hidden="true" className="mr-2 inline-block h-3.5 w-3.5 rounded-full border border-[#5d6d7c]" style={{ background: colour }} />
                {wire}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
