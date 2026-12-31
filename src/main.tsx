import { Planner } from "./Planner";
import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Icon } from "./Icon";
import { calculate, data, defaults, limits, validRatios } from "./dough";
import "./style.css";

const format = (n: number) =>
  n.toLocaleString("en-GB", { maximumFractionDigits: 1 });
function Stepper({
  grams = false,
  value,
  onChange,
}: {
  grams?: boolean;
  value: string;
  onChange: (s: string) => void;
}) {
  const [min, max, step, id] = grams
    ? ([50, 1500, 10, "weight"] as const)
    : ([1, 100, 1, "count"] as const);
  const adjust = (direction: number) =>
    onChange(
      String(
        Math.min(
          max,
          Math.max(
            min,
            (Number(value) || (grams ? 270 : 4)) + step * direction,
          ),
        ),
      ),
    );
  return (
    <>
      <label htmlFor={id}>
        {grams ? (
          <>
            Dough ball weight <small>per pizza</small>
          </>
        ) : (
          "Number of pizzas"
        )}
      </label>
      <div className="stepper">
        <button
          aria-label={grams ? "Decrease by 10 grams" : "Remove one pizza"}
          disabled={+value <= min && !!value}
          onClick={() => adjust(-1)}
        >
          −
        </button>
        <div>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            required
            min={min}
            max={max}
            value={value}
            style={{ width: Math.max(value.length, 1) + "ch" }}
            onFocus={(e) => e.target.select()}
            onChange={(e) => onChange(e.target.value)}
          />
          {grams && " g"}
        </div>
        <button
          aria-label={grams ? "Increase by 10 grams" : "Add one pizza"}
          disabled={+value >= max}
          onClick={() => adjust(1)}
        >
          +
        </button>
      </div>
    </>
  );
}

const storageKey = "jordinios:batch:v1";
const original = {
  count: "4",
  weight: "270",
  extra: true,
  sameDay: false,
  advanced: false,
  profiles: [defaults(false).map(String), defaults(true).map(String)],
};
function restore(): typeof original {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (
      saved &&
      Object.entries(original).every(
        ([key, val]) => typeof saved[key] === typeof val,
      ) &&
      Array.isArray(saved.profiles) &&
      saved.profiles.length === 2 &&
      saved.profiles.every(
        (p: unknown) =>
          Array.isArray(p) &&
          p.every((v) => typeof v === "string" && v.trim()) &&
          validRatios(p.map(Number)),
      ) &&
      calculate(+saved.count, +saved.weight, saved.extra)
    )
      return saved;
  } catch {
    /* Storage may be blocked in private browsing. */
  }
  return original;
}
const initial = restore();
function App() {
  const [advanced, setAdvanced] = useState(initial.advanced);
  const [profiles, setProfiles] = useState(initial.profiles);
  const [storageFailed, setStorageFailed] = useState(false);

  const [sameDay, setSameDay] = useState(initial.sameDay);
  const [count, setCount] = useState(initial.count),
    [weight, setWeight] = useState(initial.weight),
    [extra, setExtra] = useState(initial.extra);
  const [checked, setChecked] = useState<string[]>([]),
    [copied, setCopied] = useState(false);
  const [method, setMethod] = useState(false);
  const [planning, setPlanning] = useState(false);
  useEffect(() => {
    const scroll = () => {
      setPlanning(
        document.getElementById("planner")!.getBoundingClientRect().top <
          innerHeight * 0.55,
      );
      setMethod(
        document.getElementById("method")!.getBoundingClientRect().top <
          innerHeight * 0.55,
      );
    };
    scroll();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  function change(c: string, w: string, e: boolean) {
    setCount(c);
    setWeight(w);
    setExtra(e);
    setChecked([]);
    setCopied(false);
  }

  const profile = profiles[Number(sameDay)];
  const ratios = profile.map((v) => (v.trim() ? Number(v) : NaN));
  const custom = ratios.some((v, i) => v !== defaults(sameDay)[i]);
  function updateProfile(values: string[]) {
    setProfiles(profiles.map((p, i) => (i === Number(sameDay) ? values : p)));
    change(count, weight, extra);
  }
  useEffect(() => {
    if (
      !calculate(+count, +weight, extra) ||
      !profiles.every(
        (p) => p.every((v) => v.trim()) && validRatios(p.map(Number)),
      )
    )
      return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ count, weight, extra, sameDay, advanced, profiles }),
      );
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [count, weight, extra, sameDay, advanced, profiles]);
  const n = Number(count),
    w = Number(weight),
    batch = calculate(n, w, extra, sameDay, ratios);
  const portion = batch ? n + " × " + format(w) + " g" : "";
  const instruction = batch
    ? `Weigh out ${n === 1 ? "one portion" : n + " portions"} of exactly ${format(w)} g${n === 1 ? "" : " each"}.`
    : "Check your batch settings.";
  const amount = (i: number) =>
    batch
      ? batch.weights[i].toLocaleString("en-GB", {
          maximumFractionDigits: i === 2 && batch.weights[i] < 1 ? 2 : 1,
        }) + " g"
      : "—";
  function choose(mode: boolean) {
    if (mode !== sameDay) {
      setSameDay(mode);
      change(count, weight, extra);
    }
  }
  async function copy() {
    const list = [
      "Jordinios Pizza • " +
        (sameDay ? "Same day" : "48h cold ferment") +
        " • " +
        portion,
      ...data.map(([, name], i) => name + " — " + amount(i)),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(list);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy ingredients", list);
    }
  }
  return (
    <>
      <header>
        <a className="brand" href="#calculator">
          Jordinios Pizza
        </a>
        <a href="#planner" className="mobilePlan">
          Planner
        </a>
        <nav>
          <a className={planning || method ? "" : "active"} href="#calculator">
            Calculator
          </a>
          <a href="#planner" className={planning && !method ? "active" : ""}>
            Planner
          </a>
          <a className={method ? "active" : ""} href="#method">
            Method
          </a>
        </nav>
        <button
          className="print"
          disabled={!batch}
          onClick={() => window.print()}
        >
          <Icon name="printer" />
          Print<span> recipe</span>
        </button>
      </header>
      <main>
        <section className="hero">
          <div>
            <h1>
              Dough calculator<span>.</span>
            </h1>
            <div className="facts">
              <span>
                <Icon name="pizza" />
                <b id="size">
                  {batch ? "~" + batch.diameter + " cm" : "—"}
                </b>{" "}
                pizza
              </span>
              <span>
                <Icon name="water" />
                {validRatios(ratios) ? format(ratios[0]) : "—"}% hydration
              </span>
              <span>
                <Icon name="clock" />
                {sameDay ? "~3h same day" : "48h cold ferment"}
              </span>
            </div>
          </div>
          <img src="./chef.webp" width="800" height="533" alt="" />
        </section>
        <div className="panels">
          <section className="card batch">
            <div className="heading">
              <h2>Your batch</h2>
              <button
                onClick={() => {
                  setSameDay(false);
                  setAdvanced(false);
                  setProfiles(original.profiles);
                  change("4", "270", true);
                }}
              >
                <Icon name="reset" />
                Reset
              </button>
            </div>
            <div
              className="schedule"
              role="group"
              aria-label="Fermentation schedule"
            >
              {["48h cold ferment", "Same day"].map((name, i) => (
                <button
                  key={name}
                  aria-pressed={sameDay === Boolean(i)}
                  onClick={() => choose(Boolean(i))}
                >
                  {name}
                </button>
              ))}
            </div>
            <Stepper value={count} onChange={(s) => change(s, weight, extra)} />
            <Stepper
              grams
              value={weight}
              onChange={(s) => change(count, s, extra)}
            />
            {!batch && validRatios(ratios) && (
              <p role="alert">
                {!Number.isInteger(n) || n < 1 || n > 100
                  ? "Enter 1–100 whole pizzas."
                  : "Enter a whole weight from 50 to 1,500 g."}
              </p>
            )}
            <label className="extra">
              <span>
                Extra dough{" "}
                {batch && extra && <small>+{format(batch.allowance)} g</small>}
                <small>For dough left in the bowl</small>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={extra}
                onChange={() => change(count, weight, !extra)}
              />
            </label>
            <div className="advanced">
              <button
                className="disclose"
                aria-expanded={advanced}
                onClick={() => setAdvanced(!advanced)}
              >
                Advanced{custom ? " · Custom" : ""}
                <span>{advanced ? "−" : "+"}</span>
              </button>
              {advanced && (
                <div className="options">
                  <small>
                    Percentages are relative to flour weight. Changing yeast can
                    affect rise time.
                  </small>
                  {limits.map(([name, min, max], i) => (
                    <label key={name}>
                      {name}
                      <span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min={min}
                          max={max}
                          step="any"
                          required
                          value={profile[i]}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            updateProfile(
                              profile.map((v, j) =>
                                j === i ? e.target.value : v,
                              ),
                            )
                          }
                        />
                        %
                      </span>
                    </label>
                  ))}
                  <button
                    onClick={() => updateProfile(defaults(sameDay).map(String))}
                  >
                    Restore recipe percentages
                  </button>
                </div>
              )}
              {limits.map(
                ([name, min, max], i) =>
                  !(ratios[i] >= min && ratios[i] <= max) && (
                    <p role="alert" key={name}>
                      {name} must be between {min}% and {max}%.
                    </p>
                  ),
              )}
              {storageFailed && (
                <small>This browser couldn’t save your settings.</small>
              )}
            </div>
            <div className="total" aria-live="polite">
              <div>
                Total dough
                <strong>{batch ? format(batch.total) + " g" : "—"}</strong>
              </div>
              <span>{portion}</span>
            </div>
          </section>
          <section className="card recipe">
            <div className="heading">
              <h2>Ingredients</h2>
              <button disabled={!batch} onClick={copy}>
                <Icon name="copy" />
                {copied ? "Copied!" : "Copy list"}
              </button>
            </div>
            <div id="ingredients">
              {data.map(([key, name, , note], i) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    disabled={!batch}
                    checked={checked.includes(key)}
                    onChange={(e) =>
                      setChecked(
                        e.target.checked
                          ? [...checked, key]
                          : checked.filter((k) => k !== key),
                      )
                    }
                  />
                  <Icon name={key} />
                  <span>
                    {name}
                    {note && <small>{note}</small>}
                    {key === "yeast" && (
                      <small>
                        {validRatios(ratios)
                          ? Number(ratios[1].toFixed(3)) + "%"
                          : "—"}{" "}
                        of flour weight
                      </small>
                    )}
                  </span>
                  <em />
                  <strong>{amount(i)}</strong>
                </label>
              ))}
            </div>
            <div className="tip">
              <Icon name="scale" />
              {instruction}
            </div>
          </section>
        </div>
        <Planner
          sameDay={sameDay}
          choose={choose}
          portion={portion}
          ingredients={[
            portion,
            ...data.map(([, name], i) => name + " — " + amount(i)),
          ].join("\n")}
          custom={custom}
        />
        <section id="method">
          <h2>
            Method<span>.</span>
          </h2>
          <ol>
            <li>
              <h3>Mix & knead</h3>Mix the ingredients listed above. Knead for
              about 8 minutes, until the dough feels smooth.
            </li>
            {sameDay ? (
              <>
                <li>
                  <h3>First rise</h3>Cover the bowl and leave it at room
                  temperature (around 22–24°C) for 1–2 hours. Wait until the
                  dough is puffy and roughly doubled. Give it more time if the
                  room is cool.
                </li>
                <li>
                  <h3>Divide & rest</h3>
                  {instruction} Shape into balls, space them out on a tray and
                  cover. Start preheating now. Rest the balls for about an hour,
                  until relaxed and springing back slowly when pressed.
                </li>
                <li>
                  <h3>Preheat the steel</h3>During that final rest, heat your
                  pizza steel on a high rack for a full hour. Keep the rest of
                  the oven empty.
                </li>
              </>
            ) : (
              <>
                <li>
                  <h3>Weigh & chill</h3>
                  {instruction} Shape into tight balls, space them out on a flat
                  tray, cover and refrigerate for 48 hours.
                </li>
                <li>
                  <h3>Bring to room temperature</h3>Take the balls out 2–3 hours
                  before baking. In a cool kitchen, allow up to 5 hours before
                  eating. Keep covered. When you press the dough gently, it
                  should spring back partway.
                </li>
                <li>
                  <h3>Preheat the steel</h3>Place your pizza steel on a high
                  rack and clear the rest of the oven. Preheat for a full hour
                  before baking.
                </li>
              </>
            )}
            <li>
              <h3>Press & stretch</h3>Dust one ball and your worktop with
              semolina. Use three fingertips to press around the dough, leaving
              a raised rim. Flip and repeat. Stretch between your palms, then
              gently over your knuckles.
            </li>
            <li>
              <h3>Top & launch</h3>Dust the peel with semolina and flour. Lay
              the dough on it, add toppings and gently stretch again. Check that
              it slides. Open the oven, angle the peel about 20° and push it to
              the far edge of the pizza’s landing spot. Pull back swiftly to
              slide the pizza onto the steel.
            </li>
          </ol>
        </section>
      </main>
      <footer>
        <a href="#calculator">Back to calculator ↑</a>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
