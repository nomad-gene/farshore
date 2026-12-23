const glyphs = {
  F: ["1111111","1111111","1100000","1100000","1111110","1111110","1100000","1100000","1100000","1100000"],
  a: ["011110","000011","011111","110011","110011","110011","011111"],
  r: ["110110","111111","111000","110000","110000","110000","110000"],
  s: ["011111","110000","110000","011110","000011","000011","111110"],
  h: ["110000","110000","110000","111110","110011","110011","110011","110011","110011","110011"],
  o: ["011110","110011","110011","110011","110011","110011","011110"],
  e: ["011110","110011","110011","111111","110000","110000","011111"],
};

function lettering() {
  let x = 0;
  let d = "";
  for (const letter of "Farshore") {
    const rows = glyphs[letter as keyof typeof glyphs];
    rows.forEach((row, y) => {
      for (const match of row.matchAll(/1+/g)) {
        d += `M${x + match.index!} ${10 - rows.length + y}h${match[0].length}v1h-${match[0].length}z`;
      }
    });
    x += rows[0].length + 1;
  }
  return d;
}

const word = lettering();

export function Title() {
  return (
    <svg viewBox="-1 -1 58 13" aria-hidden="true" shapeRendering="crispEdges">
      <path d={word} transform="translate(0 1)" stroke="#281d51" strokeWidth="1" fill="#281d51" />
      <path d={word} transform="translate(0 .65)" fill="#ef9d67" />
      <path d={word} fill="#fff3cb" />
    </svg>
  );
}

const icons = {
  pin: "M5 1h6v1h2v2h1v6h-2v2h-2v2H9v2H7v-2H6v-2H4v-2H2V4h1V2h2z M6 5v4h4V5z",
  close: "M2 2h2v2H2zM4 4h2v2H4zM6 6h4v4H6zM10 10h2v2h-2zM12 12h2v2h-2zM2 12h2v2H2zM4 10h2v2H4zM10 4h2v2h-2zM12 2h2v2h-2z",
  help: "M4 1h8v1h2v6h-2v1h-2v2H7V8h2V7h2V4H5v2H2V3h2zM7 13h3v3H7z",
  star: "M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2z",
  passport: "M3 0h11v14H4v1h10v1H2V1h1zM6 3v1H5v5h1v1h5V9h1V4h-1V3zM6 5h5v3H6zM6 11v1h5v-1z",
  sound: "M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v6h-2zM13 3h1v2h1v6h-1v2h-1z",
  mute: "M1 6h3V4h2V2h2v12H6v-2H4v-2H1zM10 5h2v2h-2zM14 5h2v2h-2zM12 7h2v2h-2zM10 9h2v2h-2zM14 9h2v2h-2z",
};
export function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" fillRule="evenodd" aria-hidden><path d={icons[name]} /></svg>;
}

export function DockIcon({ name }: { name: "sail" | "write" | "globe" | "mine" }) {
  return (
    <svg width="28" height="28" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden>
      {name === "sail" && <>
        <path fill="#fff0b8" d="M9 2h2v12H9zM8 4v8H2v-2h2V8h2V6h1V4zM12 5v7h5v-2h-2V8h-1V6z"/>
        <path fill="#ff9463" d="M5 1h5v2H5zM1 13h18v2h-2v2H4v-2H1z"/>
        <path fill="#62e0ee" d="M1 17h18v1H1zM6 19h8v1H6z"/>
      </>}
      {name === "write" && <>
        <path fill="#ffa66d" d="M1 4h18v13H1z"/>
        <path fill="#fff1c9" d="M1 4h18v2h-3v2h-3v2H7V8H4V6H1zM1 8h2v2h3v2h8v-2h3V8h2v8H1z"/>
        <path fill="#ed5964" d="M8 9h4v4H8z"/>
      </>}
      {name === "globe" && <>
        <path fill="#64cfff" d="M6 1h8v2h3v3h2v8h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3z"/>
        <path fill="#62e1ac" d="M6 2h5v3H8v3H5v2H2V6h2V4h2zM6 10h5v2h2v2h-3v3H8v-3H6zM14 4h2v3h2v5h-3v-2h-3V6h2z"/>
        <path fill="#dbf9ed" d="M6 2h4v1H6zM3 5h2v2H3z"/>
      </>}
      {name === "mine" && <>
        <path fill="#99484f" d="M1 6h18v12H1zM3 3h14v3H3z"/>
        <path fill="#eb8555" d="M2 6h16v3H2zM4 4h12v2H4zM2 11h16v5H2z"/>
        <path fill="#ffdc79" d="M4 4h2v13H4zM14 4h2v13h-2zM1 9h18v2H1zM8 8h4v5H8z"/>
        <path fill="#562d55" d="M9 10h2v2H9z"/>
      </>}
    </svg>
  );
}
