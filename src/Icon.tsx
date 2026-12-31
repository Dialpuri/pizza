const paths = {
  printer: "M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6zM18 11.5h1",
  reset: "M4 5v5h5M4 10a8 8 0 1 1 1 7",
  copy: "M9 8h11v13H9zM15 5V3H4v13h2",
  pizza:
    "M3 21 8 4Q17 5 20 16zM7 7q7 1 10 10M9 13h.5M12 16h.5M8 17h.2M8 4q1-3 4-2 8 2 10 10 1 3-2 4",
  water: "M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14q0 2 2 3",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  flour:
    "M5 7 4 3l3 1 3-1 3 1 3-1 3 1-1 3 2 13q-8 2-17 0L5 7h13M12 18v-7m0 5-3-2m3 0 3-2m-3 1-2-2m2 6 3-2",
  yeast:
    "M3 5 18 2l3 17-15 3zM4 8l14-3M6 19l14-3M9 12h.2M13 10h.2M12 15h.2M16 13h.2",
  salt: "M7 9h10l2 12H5zM7 9V7a5 5 0 0 1 10 0v2M10 13v4m4-4v4M10 6h.1m3-1h.1",
  sugar:
    "M2 10l5-3 5 3v7l-5 3-5-3zM2 10l5 3 5-3M7 13v7M9 8V6l5-3 6 3v5M9 6l5 3 6-3M14 9v4M12 14l5-3 5 3v5l-5 3-5-3v-5l5 3 5-3M17 17v5",
  oil: "M10 7V2h4v5c0 3 4 3 4 7v7H6v-7c0-4 4-4 4-7ZM10 5h4M6 13h12M6 18h12",
  scale:
    "M3 3q1 6 9 6t9-6zM10 9l-1 3h6l-1-3M7 12h10l3 9H4zM14 16.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  );
}
