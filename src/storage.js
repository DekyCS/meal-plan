/* Persistence for the two checklists.
 *
 * Meals are stamped with the local day and cleared once it rolls over — the
 * plan is the same every day, so yesterday's ticks are noise. Groceries have
 * no expiry; the list stands until it is cleared by hand.
 *
 * Safari in private mode throws on localStorage access, so every call is
 * guarded. Losing persistence degrades to the old in-memory behaviour. */

const MEALS_KEY = "mealplan.eaten.v1";
const GROCERY_KEY = "mealplan.got.v1";

export function localDay(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or private mode — the session still works, it just won't survive */
  }
}

export function loadEaten() {
  const saved = read(MEALS_KEY);
  return saved && saved.day === localDay() ? saved.marks || {} : {};
}

export function saveEaten(marks) {
  write(MEALS_KEY, { day: localDay(), marks });
}

export function loadGot() {
  return read(GROCERY_KEY) || {};
}

export function saveGot(marks) {
  write(GROCERY_KEY, marks);
}
