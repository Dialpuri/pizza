import { useEffect, useState } from "react";
import { calendar, dinnerTime, localDate, schedule } from "./plan";
import { Icon } from "./Icon";
const key = "jordinios:planner:v1";
const toppings = [
  [
    "The Hot Honey",
    "Tomato, mozzarella, charred aubergine and a drizzle of hot honey after baking.",
  ],
  [
    "The Garden Party",
    "Basil pesto, courgette ribbons, mozzarella and fresh lemon zest.",
  ],
  [
    "The Fun Guy",
    "Garlic butter, sautéed mushrooms, thyme and smoked cheddar.",
  ],
  [
    "The Classic",
    "Crushed tomatoes, torn mozzarella, basil and extra virgin olive oil.",
  ],
  [
    "The Sweet Heat",
    "Tomato, Calabrian chilli flakes, roasted peppers and a spoonful of ricotta.",
  ],
  [
    "The Midnight Snack",
    "Mozzarella, thinly sliced cooked potato, rosemary and flaky salt.",
  ],
];
function initial() {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  const fallback = {
    date: localDate(d),
    time: "19:00",
    warm: 3,
    rise: 90,
    bake: 8,
  };
  try {
    const s = JSON.parse(localStorage.getItem(key) || "null");
    if (
      s &&
      typeof s.date === "string" &&
      typeof s.time === "string" &&
      dinnerTime(s.date, s.time) &&
      [2, 3, 5].includes(s.warm) &&
      [60, 90, 120].includes(s.rise) &&
      Number.isInteger(s.bake) &&
      s.bake >= 1 &&
      s.bake <= 30
    )
      return s as typeof fallback;
  } catch {}
  return fallback;
}
const stamp = (d: Date) =>
  d.toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
export function Planner({
  sameDay,
  choose,
  portion,
  ingredients,
  custom,
}: {
  sameDay: boolean;
  choose: (s: boolean) => void;
  portion: string;
  ingredients: string;
  custom: boolean;
}) {
  const [settings, set] = useState(initial);
  const [topping, pick] = useState(0);
  const [now, tick] = useState(Date.now);
  const [copied, notify] = useState(false);
  const { date, time, bake, warm, rise } = settings;
  const dinner = dinnerTime(date, time);
  useEffect(() => {
    if (dinnerTime(settings.date, settings.time))
      try {
        localStorage.setItem(key, JSON.stringify(settings));
      } catch {}
  }, [settings]);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const plans = [false, true].map((mode) =>
    dinner ? schedule(dinner, mode, portion, bake, warm, rise) : [],
  );
  const steps = plans[Number(sameDay)];
  const late = dinner && +steps[0].at < now;
  const possible = dinner && +plans[1][0].at >= now;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const text = [
    "🍕 Jordinios Pizza • " + (sameDay ? "Same day" : "48h cold ferment"),
    ingredients,
    "",
    zone,
    ...steps.map((s) => stamp(s.at) + " — " + s.title + ". " + s.detail),
  ].join("\n");
  async function share() {
    if (navigator.share)
      try {
        await navigator.share({ text });
        return;
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
      }
    try {
      await navigator.clipboard.writeText(text);
      notify(true);
      setTimeout(() => notify(false), 2000);
    } catch {
      window.prompt("Copy your pizza plan", text);
    }
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([calendar(steps, ingredients)], {
        type: "text/calendar;charset=utf-8",
      }),
    );
    link.download = "pizza-" + date + ".ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return (
    <section id="planner">
      <h2>
        Pizza planner<span>.</span>
      </h2>
      <div className="planGrid">
        <div className="card planControls">
          <h3>When do we eat?</h3>
          <div className="dates">
            <label>
              Dinner date
              <input
                type="date"
                required
                min="2000-01-01"
                max="9999-12-31"
                value={date}
                onChange={(e) => set({ ...settings, date: e.target.value })}
              />
            </label>
            <label>
              First slice
              <input
                type="time"
                required
                value={time}
                onChange={(e) => set({ ...settings, time: e.target.value })}
              />
            </label>
          </div>
          <small>Local time · {zone}</small>
          {!dinner && <p role="alert">Choose a valid local date and time.</p>}
          {plans.map((plan, i) => (
            <button
              key={i}
              className="planChoice"
              aria-pressed={sameDay === !!i}
              onClick={() => choose(!!i)}
            >
              <span>
                {i ? "Same day" : "48h cold ferment"}
                <small>
                  {plan.length
                    ? "Start " + stamp(plan[0].at)
                    : "Choose dinner time"}
                </small>
              </span>
              <span>{sameDay === !!i ? "✓" : ""}</span>
            </button>
          ))}
          <small>Choosing a schedule also updates your ingredients.</small>
          <details>
            <summary>Adjust timings</summary>
            <label>
              Bake time per pizza
              <select
                value={bake}
                onChange={(e) => set({ ...settings, bake: +e.target.value })}
              >
                {Array.from({ length: 30 }, (_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1} min
                  </option>
                ))}
              </select>
            </label>
            <label>
              Cold dough warm-up
              <select
                value={warm}
                onChange={(e) => set({ ...settings, warm: +e.target.value })}
              >
                {[2, 3, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} hours
                  </option>
                ))}
              </select>
            </label>
            <label>
              Same-day first rise
              <select
                value={rise}
                onChange={(e) => set({ ...settings, rise: +e.target.value })}
              >
                {[60, 90, 120].map((n) => (
                  <option key={n} value={n}>
                    {n} min
                  </option>
                ))}
              </select>
            </label>
          </details>
          <div className="special">
            <span>Vegetarian specials</span>
            <h3 aria-live="polite">{toppings[topping][0]}</h3>
            {toppings[topping][1]}
            <small style={{ display: "block", marginTop: 8 }}>
              Choose vegetarian-labelled cheese and pesto.
            </small>
            <button
              onClick={() =>
                pick(
                  (topping +
                    1 +
                    Math.floor(Math.random() * (toppings.length - 1))) %
                    toppings.length,
                )
              }
            >
              <Icon name="reset" />
              Shuffle toppings
            </button>
          </div>
        </div>
        <div className="card timeline">
          <div className="heading">
            <h3>{sameDay ? "Same day" : "48h cold ferment"}</h3>
            <small>{portion}</small>
          </div>
          {!portion ? (
            <p>Fix your batch settings to see the plan.</p>
          ) : (
            dinner && (
              <>
                {late && (
                  <p className="late" role="status">
                    {+dinner <= now
                      ? "Dinner time has passed. Choose a later date or time."
                      : !sameDay && possible
                        ? "The cold start has passed. Same day still fits!"
                        : "If you haven’t started yet, choose a later dinner."}
                  </p>
                )}
                {custom && (
                  <small>
                    Custom dough can rise faster or slower. Check its texture
                    before moving on.
                  </small>
                )}
                <ul>
                  {steps.map(({ at, title, detail }) => (
                    <li key={title}>
                      <time dateTime={at.toISOString()}>{stamp(at)}</time>
                      <strong>{title}</strong>
                      <small>{detail}</small>
                    </li>
                  ))}
                </ul>
                <div className="actions">
                  <button onClick={share}>
                    {copied ? "Copied!" : "Share plan"}
                  </button>
                  <button onClick={download}>Add to calendar</button>
                </div>
                <small>
                  Prep and bake times round down to five-minute marks. Import
                  the .ics file for a reminder at each step. Alerts depend on
                  your calendar settings.
                </small>
              </>
            )
          )}
        </div>
      </div>
    </section>
  );
}
