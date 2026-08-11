import { useState, useMemo, useEffect, useRef } from "react";
import { loadEaten, saveEaten, loadGot, saveGot, localDay } from "./storage.js";

/* ------------------------------------------------------------------ data */

const GOAL = { cal: 3133, p: 227, f: 114, c: 291 };

const MEALS = [
  {
    id: "burrito",
    name: "Breakfast Burrito",
    when: "Morning",
    cal: 475,
    p: 38,
    f: 19,
    c: 38,
    items: "Wrap · beef mince · egg and egg white scramble · air-fried potato · cheddar",
  },
  {
    id: "yogurt",
    name: "Greek Yogurt & Almonds",
    when: "Morning",
    cal: 215,
    p: 18,
    f: 11,
    c: 10,
    items: "1 yogurt cup · 15g almonds",
  },
  {
    id: "shake",
    name: "Protein Shake",
    when: "Midday",
    cal: 180,
    p: 24,
    f: 4,
    c: 11,
    items: "1 scoop protein · ½ cup almond milk · ½ cup coconut water",
  },
  { id: "banana", name: "Banana", when: "Midday", cal: 105, p: 1, f: 0, c: 27, items: "" },
  {
    id: "chicken",
    name: "Chicken, Potato & Broccoli",
    when: "Pre-workout",
    cal: 750,
    p: 65,
    f: 9,
    c: 95,
    items: "10 oz chicken breast · 450g potatoes · 100g broccoli",
  },
  {
    id: "taco",
    name: "Beef Taco Salad",
    when: "Evening",
    cal: 748,
    p: 41,
    f: 39,
    c: 59,
    items: "6 oz 85/15 beef · 100g romaine · 100g avocado · 150g rice · 60g salsa",
  },
  {
    id: "toast",
    name: "French Toast",
    when: "Evening",
    cal: 660,
    p: 40,
    f: 32,
    c: 51,
    items: "3 eggs · 4 slices honey wheat bread · 35g peanut butter",
  },
];

const GROCERIES = [
  {
    group: "Protein",
    items: [
      ["Chicken breast", "4.5 lb"],
      ["85/15 ground beef", "2.5 lb"],
      ["Lean beef mince", "1.3 lb"],
      ["Eggs", "26"],
      ["Egg whites", "300g"],
      ["Greek yogurt cups", "7"],
      ["Protein powder", "7 scoops"],
    ],
  },
  {
    group: "Carbs",
    items: [
      ["Potatoes", "8 lb"],
      ["Rice, dry", "0.75 lb"],
      ["Honey wheat bread", "2 loaves"],
      ["Large flour wraps", "7"],
    ],
  },
  {
    group: "Produce",
    items: [
      ["Broccoli", "1.5 lb"],
      ["Romaine", "2 heads"],
      ["Bananas", "7"],
      ["Avocados", "4"],
    ],
  },
  {
    group: "Dairy & fats",
    items: [
      ["Cheddar", "140g"],
      ["Milk", "small"],
      ["Almond milk", "3.5 cups"],
      ["Peanut butter", "½ jar"],
      ["Sliced almonds", "105g"],
    ],
  },
  {
    group: "Pantry",
    items: [
      ["Coconut water", "3.5 cups"],
      ["Salsa", "16 oz"],
      ["Smoked paprika", ""],
      ["Garlic powder", ""],
      ["Onion powder", ""],
    ],
  },
];

const GUIDES = [
  {
    id: "burrito",
    name: "Breakfast Burrito",
    where: "Egg, beef and air-fried potato, batch of six",
    meta: ["Makes 6", "400°F air fryer", "Freezes well"],
    ingredients: [
      ["Lean beef mince", "500g"],
      ["Smoked paprika", "3g"],
      ["Garlic powder", "2g"],
      ["Onion powder", "2g"],
      ["Whole eggs", "4"],
      ["Egg whites", "8"],
      ["Milk", "60ml"],
      ["Diced potatoes", "400g"],
      ["Large flour wraps", "6"],
      ["Cheddar or tasty cheese, grated", "120g"],
    ],
    phases: [
      {
        kind: "Cooking",
        intro: "Six burritos, start to finish",
        steps: [
          [
            "Air-fry the potatoes",
            "Toss the diced potatoes with olive spray oil and salt. Air fry at 400°F, shaking halfway, until crispy outside and tender inside.",
          ],
          [
            "Cook the beef",
            "Spray a pan with olive oil over medium-high. Add the mince with the smoked paprika, garlic powder, onion powder, salt and pepper. Break it up and cook until fully browned.",
          ],
          ["Whisk the eggs", "Whole eggs, egg whites and milk together with a pinch of salt and pepper."],
          [
            "Scramble",
            "Wipe the pan or use a second one, spray with oil, and scramble the egg mixture over medium heat until just set.",
          ],
          [
            "Assemble",
            "Warm the wraps slightly so they fold without cracking. Lay each flat and divide the beef, eggs, potatoes and cheese evenly across all six.",
          ],
          [
            "Roll and seal",
            "Fold in the sides, then roll tightly burrito-style. Optionally pan-sear seam-side down for a minute to seal.",
          ],
          [
            "Cool and store",
            "Let them cool, then wrap individually. Keep 3–4 in the fridge and freeze the rest. Reheat in a pan or the microwave.",
          ],
        ],
      },
    ],
  },
  {
    id: "potatoes",
    name: "Potatoes & Broccoli",
    where: "Air fryer, staggered so both finish together",
    meta: ["400°F", "13 minutes total"],
    timeline: [
      ["0:00", "Potatoes go in"],
      ["4:00", "Add broccoli, shake basket (tosses the potatoes too)"],
      ["8:00", "Shake basket again"],
      ["11:00", "Shake, check doneness"],
      ["13:00", "Done, both golden and crispy"],
    ],
    note: "If the potatoes still feel firm at 13 min, give them 2 more minutes and pull the broccoli out first so it doesn't overcook.",
  },
  {
    id: "chicken",
    name: "Chicken Breast",
    where: "Bake once as a batch, then pan-sear into strips to reheat",
    phases: [
      {
        kind: "Cooking",
        intro: "Baked as a batch, from raw",
        pills: ["400°F", "18–20 min", "165°F internal", "No oil needed"],
        steps: [
          "Preheat oven to 400°F",
          "Trim excess fat off the chicken breasts (don't over-trim, it wastes meat and money)",
          "Cut into manageable pieces for even cooking",
          "Optional: pound out the thickness with the heel of your hand, a flat knife side, or a tenderizer",
          "Transfer to a bowl and season generously, coating every piece",
          "Transfer to a parchment-lined baking sheet (no oil, the parchment prevents sticking)",
          "Bake 18–20 minutes until internal temp hits 165°F",
          "Let rest briefly, then portion and store",
        ],
      },
      {
        kind: "Reheating",
        intro: "Pan-seared strips for the pre-workout meal",
        pills: ["Medium-high (7/10)", "4–6 minutes"],
        steps: [
          "Slice the already-baked chicken into thin strips",
          "Add 1–2 sprays (or ~1 tsp) avocado oil to the pan",
          "Add the chicken, hit it with a bit more salt",
          "Let sit 1–2 minutes undisturbed to re-crisp the edges",
          "Stir and flip occasionally another 3–4 minutes until heated through",
        ],
      },
    ],
  },
  {
    id: "beef",
    name: "Ground Beef",
    where: "Swapped in for ground turkey",
    phases: [
      {
        kind: "Cooking",
        intro: "From raw, for the week",
        pills: ["Medium-high (7/10)", "8–10 min (with lid)", "No oil needed"],
        steps: [
          "Heat the pan, no oil",
          "Add the beef, season now if you want (fine to season early)",
          "Press into a patty, sear 2–3 min undisturbed",
          "Cover with a lid 2–3 min (skip if no lid, just cook 2–3 min longer on medium-high)",
          "Break into pieces, cook 3–5 more min, stirring, until no pink",
          "Drain excess fat into a container, not the sink",
          "Season if you haven't already",
        ],
      },
      {
        kind: "Reheating",
        intro: "For the taco salad bowl",
        pills: ["Medium-high (7/10)", "3–5 minutes"],
        text: "Add the pre-cooked beef to the pan, no oil needed. Let it sit about a minute to re-crisp the edges, then stir occasionally until heated through.",
      },
    ],
    note: "No lid? No problem. Just cook on medium-high the whole time, expect 10–12 min total instead of 8–10, and drop to medium if it's splattering a lot.",
  },
  {
    id: "rice",
    name: "Rice",
    where: "Reheating pre-cooked rice for the bowl",
    pairs: [
      ["Microwave", "1–2 minutes, splash of water, stir halfway, cover loosely."],
      ["Stovetop", "3–4 minutes on medium heat, splash of water, stir occasionally."],
    ],
    note: "Microwave the rice while the beef reheats on the stove, and everything is ready together for the bowl.",
  },
];

const TABS = [
  ["today", "Today"],
  ["shop", "Market"],
  ["cook", "Method"],
];

/* ------------------------------------------------------------------- app */

function Meter({ label, value, goal, unit = "", ink }) {
  return (
    <div>
      <div className="lf-meter-top">
        <span className="lf-micro">{label}</span>
        <span className="lf-meter-val">
          <b>{value.toLocaleString()}</b> / {goal.toLocaleString()}
          {unit}
        </span>
      </div>
      <div className={"lf-rail" + (ink ? " ink" : "")}>
        <div style={{ width: `${Math.min(100, (value / goal) * 100)}%` }} />
      </div>
    </div>
  );
}

export default function MealPlan() {
  const [tab, setTab] = useState("today");
  const [eaten, setEaten] = useState(loadEaten);
  const [got, setGot] = useState(loadGot);
  const [open, setOpen] = useState(null);
  const [condensed, setCondensed] = useState(false);
  const countRef = useRef(null);

  useEffect(() => saveEaten(eaten), [eaten]);
  useEffect(() => saveGot(got), [got]);

  /* Phones sit backgrounded for hours. If the day rolled over while we were
     away, drop yesterday's ticks rather than showing them as today's. */
  useEffect(() => {
    const day = localDay();
    const check = () => {
      if (!document.hidden && localDay() !== day) setEaten(loadEaten());
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, []);

  /* Once the big counter tucks under the sticky bar, the bar carries the
     number instead — so the figure you are tracking is never off screen. */
  useEffect(() => {
    const el = countRef.current;
    if (!el) {
      setCondensed(false);
      return;
    }
    const io = new IntersectionObserver(([e]) => setCondensed(!e.isIntersecting), {
      rootMargin: "-56px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [tab]);

  const done = useMemo(
    () =>
      MEALS.reduce(
        (a, m) => (eaten[m.id] ? { cal: a.cal + m.cal, p: a.p + m.p } : a),
        { cal: 0, p: 0 }
      ),
    [eaten]
  );

  const all = GROCERIES.flatMap((g) => g.items);
  const gotCount = all.filter(([n]) => got[n]).length;
  const eatenCount = MEALS.filter((m) => eaten[m.id]).length;
  const left = Math.max(0, GOAL.cal - done.cal);

  const heading =
    tab === "today"
      ? ["The daily seven", "Every day, the same plate. 3,133 calories and 227 grams of protein."]
      : tab === "shop"
      ? ["One week of it", "Everything the plan above eats through in seven days."]
      : ["How it gets made", "Batch on prep day, finish fresh."];

  const ticker =
    tab === "today"
      ? `${left.toLocaleString()} kcal`
      : tab === "shop"
      ? `${all.length - gotCount} left`
      : "";

  return (
    <div className="lf">
      <div className="lf-wrap">
        <header className="lf-top">
          <div className="lf-kicker">
            <span className="lf-micro">Meal plan</span>
            <span className="lf-micro">3,133 kcal</span>
          </div>
          <h1 className="lf-h1 lf-serif">{heading[0]}</h1>
          <p className="lf-lede">{heading[1]}</p>
        </header>

        <nav className="lf-tabs" role="tablist">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              id={`tab-${id}`}
              role="tab"
              className="lf-tab"
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
          <span className={"lf-ticker lf-serif" + (condensed && ticker ? " on" : "")} aria-hidden="true">
            {ticker}
          </span>
        </nav>

        {/* --------------------------------------------------------- today */}
        {tab === "today" && (
          <div className="lf-panel" id="panel-today" role="tabpanel" aria-labelledby="tab-today">
            <section className="lf-hero">
              <div className="lf-count lf-serif" ref={countRef}>
                {left.toLocaleString()}
                <small> kcal</small>
              </div>
              <div className="lf-micro lf-of">
                {left === 0 ? "Day complete" : "Still to eat today"}
              </div>

              <div className="lf-meters">
                <Meter label="Calories" value={done.cal} goal={GOAL.cal} ink />
                <Meter label="Protein" value={done.p} goal={GOAL.p} unit="g" />
              </div>
            </section>

            <div className="lf-label">
              <span className="lf-micro">Meals</span>
              <span className="lf-micro">{eatenCount} of 7 eaten</span>
            </div>
            <div className="lf-sheet">
              {MEALS.map((m) => {
                const on = !!eaten[m.id];
                return (
                  <button
                    key={m.id}
                    className={"lf-row" + (on ? " on" : "")}
                    aria-pressed={on}
                    onClick={() => setEaten((s) => ({ ...s, [m.id]: !s[m.id] }))}
                  >
                    <span className="lf-mark">
                      <i />
                    </span>
                    <span className="lf-body">
                      <span className="lf-micro lf-block">{m.when}</span>
                      <span className="lf-name lf-serif lf-block" style={{ marginTop: 5 }}>
                        {m.name}
                      </span>
                      {m.items && <span className="lf-items lf-block">{m.items}</span>}
                      <span className="lf-macros lf-block">
                        <b>{m.p}P</b> · {m.f}F · {m.c}C
                      </span>
                    </span>
                    <span className="lf-cal lf-serif">{m.cal}</span>
                  </button>
                );
              })}
            </div>
            <div className="lf-foot">
              {eatenCount > 0 ? (
                <button className="lf-clear lf-micro" onClick={() => setEaten({})}>
                  Clear today
                </button>
              ) : (
                <span className="lf-micro">Saved as you go · resets at midnight</span>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------- shop */}
        {tab === "shop" && (
          <div className="lf-panel" id="panel-shop" role="tabpanel" aria-labelledby="tab-shop">
            <section className="lf-hero">
              <div className="lf-count lf-serif" ref={countRef}>
                {all.length - gotCount}
                <small> left</small>
              </div>
              <div className="lf-micro lf-of">
                {gotCount === all.length ? "Cart complete" : `${gotCount} of ${all.length} picked up`}
              </div>
              <div className="lf-meters">
                <Meter label="Basket" value={gotCount} goal={all.length} />
              </div>
            </section>

            {GROCERIES.map((g) => {
              const n = g.items.filter(([nm]) => got[nm]).length;
              return (
                <div key={g.group}>
                  <div className="lf-label">
                    <span className="lf-micro">{g.group}</span>
                    <span className="lf-micro">
                      {n}/{g.items.length}
                    </span>
                  </div>
                  <div className="lf-sheet">
                    {g.items.map(([name, qty]) => (
                      <button
                        key={name}
                        className={"lf-row tight" + (got[name] ? " on" : "")}
                        aria-pressed={!!got[name]}
                        onClick={() => setGot((s) => ({ ...s, [name]: !s[name] }))}
                      >
                        <span className="lf-mark">
                          <i />
                        </span>
                        <span className="lf-body">
                          <span className="lf-name" style={{ fontSize: 15.5 }}>
                            {name}
                          </span>
                        </span>
                        {qty && <span className="lf-qty">{qty}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="lf-foot">
              {gotCount > 0 ? (
                <button className="lf-clear lf-micro" onClick={() => setGot({})}>
                  Clear the list
                </button>
              ) : (
                <span className="lf-micro">Seven days, one serving each</span>
              )}
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------- cook */}
        {tab === "cook" && (
          <div className="lf-panel" id="panel-cook" role="tabpanel" aria-labelledby="tab-cook">
            <div className="lf-label">
              <span className="lf-micro">Five methods</span>
            </div>
            {GUIDES.map((g) => {
              const isOpen = open === g.id;
              return (
                <div className={"lf-method" + (isOpen ? " open" : "")} key={g.id}>
                  <button
                    className="lf-mhead"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : g.id)}
                  >
                    <span className="lf-body">
                      <span className="lf-mname lf-serif lf-block">{g.name}</span>
                      <span className="lf-micro lf-where lf-block">{g.where}</span>
                    </span>
                    <span className="lf-plus" />
                  </button>

                  {isOpen && (
                    <div className="lf-mbody">
                      {g.meta && (
                        <div className="lf-meta">
                          {g.meta.map((m) => (
                            <span className="lf-chip" key={m}>
                              {m}
                            </span>
                          ))}
                        </div>
                      )}

                      {g.timeline && (
                        <ul className="lf-tl">
                          {g.timeline.map(([t, what]) => (
                            <li key={t}>
                              <span className="lf-time">{t}</span>
                              <span>{what}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {g.ingredients && (
                        <div className="lf-ing">
                          <span className="lf-micro">Ingredients</span>
                          <ul>
                            {g.ingredients.map(([n, q]) => (
                              <li key={n}>
                                <span>{n}</span>
                                <em>{q}</em>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {g.phases &&
                        g.phases.map((ph) => (
                          <div className="lf-phase" key={ph.kind}>
                            <span className="lf-micro">{ph.kind}</span>
                            <p className="lf-intro lf-serif">{ph.intro}</p>
                            {ph.pills && (
                              <div className="lf-meta">
                                {ph.pills.map((p) => (
                                  <span className="lf-chip" key={p}>
                                    {p}
                                  </span>
                                ))}
                              </div>
                            )}
                            {ph.steps && (
                              <ol className="lf-steps">
                                {ph.steps.map((s) =>
                                  Array.isArray(s) ? (
                                    <li key={s[0]}>
                                      <span>
                                        <b>{s[0]}.</b> {s[1]}
                                      </span>
                                    </li>
                                  ) : (
                                    <li key={s}>
                                      <span>{s}</span>
                                    </li>
                                  )
                                )}
                              </ol>
                            )}
                            {ph.text && <p className="lf-plain">{ph.text}</p>}
                          </div>
                        ))}

                      {g.pairs &&
                        g.pairs.map(([h, body]) => (
                          <div className="lf-pair" key={h}>
                            <span className="lf-micro">{h}</span>
                            <p>{body}</p>
                          </div>
                        ))}

                      {g.note && <div className="lf-note">{g.note}</div>}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="lf-foot">
              <span className="lf-micro">Turkey swapped for beef throughout</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
