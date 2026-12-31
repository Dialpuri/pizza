export type Step = { at: Date; title: string; detail: string };
export function localDate(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function dinnerTime(date: string, time: string) {
  const d = new Date(date + "T" + time);
  return Number.isFinite(+d) &&
    d.getFullYear() >= 2000 &&
    d.getFullYear() <= 9999 &&
    localDate(d) === date &&
    d.toTimeString().slice(0, 5) === time
    ? d
    : null;
}
export function schedule(
  dinner: Date,
  sameDay: boolean,
  portion: string,
  bake: number,
  warm: number,
  rise: number,
) {
  const steps: Step[] = [];
  function add(before: number, title: string, detail: string) {
    const at = new Date(+dinner - before * 60000);
    if (before > 0) at.setTime(+at - (at.getMinutes() % 5) * 60000);
    steps.push({ at, title, detail });
  }
  const shape = bake + 10;
  const preheat = shape + 60;
  const ready = sameDay ? preheat : bake + warm * 60 + 48 * 60;
  const divide = ready + 10;
  const mix = divide + (sameDay ? rise : 0) + 15;
  add(
    mix,
    "Mix & knead",
    "Weigh the ingredients. Mix and knead until smooth, about 8 minutes.",
  );
  if (sameDay)
    add(
      divide + rise,
      "First rise",
      "Cover the bowl. Allow " +
        rise +
        " minutes, until puffy and roughly doubled.",
    );
  add(
    divide,
    "Weigh & ball",
    portion + ". Shape tight balls and cover on a tray.",
  );
  if (!sameDay) {
    add(
      ready,
      "Into the fridge",
      "Chill the covered dough balls for 48 hours.",
    );
    add(
      ready - 48 * 60,
      "Take the dough out",
      "Leave covered at room temperature. Look for a gentle spring back.",
    );
  }
  add(
    preheat,
    sameDay ? "Rest balls & preheat" : "Preheat the steel",
    "Heat the steel on a high rack for an hour." +
      (sameDay ? " Keep the dough covered while it rests." : ""),
  );
  add(
    shape + 15,
    "Prep toppings",
    "Set out toppings, flour, semolina and your peel.",
  );
  add(
    shape,
    "Stretch & top",
    "Stretch the first ball, transfer to the dusted peel and top.",
  );
  add(
    bake,
    "Launch & bake",
    "Allow about " + bake + " min. Watch the crust and base for browning.",
  );
  add(
    0,
    "Pizza time!",
    "Slice and serve the first pizza. Bake the rest in turn.",
  );
  return steps;
}
const timestamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
const escapeText = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, "\\$&");
function fold(line: string) {
  let result = "",
    length = 0;
  const encoder = new TextEncoder();
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    if (length + bytes > 75) {
      result += "\r\n ";
      length = 1;
    }
    result += char;
    length += bytes;
  }
  return result;
}
export function calendar(steps: Step[], ingredients: string) {
  const now = timestamp(new Date());
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Jordinios Pizza//Planner//EN",
  ];
  steps.forEach(({ title, detail, at }, i) => {
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + timestamp(at) + "-" + i + "@jordinios.pizza",
      "DTSTAMP:" + now,
      "DTSTART:" + timestamp(at),
      "DTEND:" + timestamp(new Date(+at + 300000)),
      "SUMMARY:Pizza • " + escapeText(title),
      "DESCRIPTION:" + escapeText(detail + (i === 0 ? "\n" + ingredients : "")),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      "TRIGGER:PT0S",
      "DESCRIPTION:" + escapeText(title),
      "END:VALARM",
      "END:VEVENT",
    );
  });
  return [...lines, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
