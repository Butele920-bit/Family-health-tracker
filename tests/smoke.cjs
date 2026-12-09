// Smoke test for Family Health Home. Run: node tests/smoke.cjs
// Needs Playwright with Chromium (npm i -D playwright && npx playwright install chromium).
const { chromium, devices } = require("playwright");
const path = require("path");
const fs = require("fs");
const os = require("os");

const PAGE = "file://" + path.resolve(__dirname, "..", "index.html");
const SHOTS = process.env.SHOTS_DIR || "";
let failures = 0;

function check(name, ok, info = "") {
  console.log(`${ok ? "✔" : "✘"} ${name}${info ? "  " + info : ""}`);
  if (!ok) failures++;
}

const k = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return k(d); };

// Switch tab and wait until the page has re-rendered for it.
async function go(page, tab) {
  await page.click(`nav a[href="#${tab}"]`);
  await page.waitForSelector(`nav a[href="#${tab}"][aria-current="page"]`);
}

async function newPhone(browser, seed) {
  const ctx = await browser.newContext({ ...devices["iPhone 13"], acceptDownloads: true });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("pageerror", e => page.errors.push(e.message));
  page.on("console", m => m.type() === "error" && page.errors.push(m.text()));
  await page.goto(PAGE);
  if (seed) { await page.evaluate(s => localStorage.setItem("family-health-home-v1", JSON.stringify(s)), seed); await page.reload(); }
  // Capture what "share" would send instead of opening the OS share sheet.
  await page.evaluate(() => {
    navigator.share = undefined;
    window.prompt = (m, t) => { window.__shared = t; };
    navigator.clipboard.writeText = t => { window.__shared = t; return Promise.resolve(); };
  });
  return page;
}

(async () => {
  const browser = await chromium.launch();

  // ---- Mom's phone, with data saved by version 1 (no rewards/quiz/level settings) ----
  const v1 = { settings: { momName: "Mom", brotherName: "Leo", unit: "kg", goalWeight: 80 }, kitchen: {}, fitness: {}, weights: [] };
  for (let i = 1; i <= 12; i++) {
    v1.kitchen[daysAgo(i)] = Object.fromEntries(["k1","k2","k3","k4","k5","k6","k7","k8","k9","k10","k11","k12","k13"].map(x => [x, true]));
  }
  const mom = await newPhone(browser, v1);
  check("v1 data loads (clean streak shown)", (await mom.textContent("main")).includes("12-day clean streak"));

  await go(mom, "kitchen");
  await mom.check("#cb-kitchen-k1");
  check("kitchen checkbox updates ring", (await mom.textContent(".hero .ring span")).startsWith("7%"));
  await mom.click('[data-quiz="0"]');
  check("quiz shows explanation", await mom.isVisible(".quiz-options button.right"));
  await mom.click('[data-day="-1"]');
  await mom.check("#cb-kitchen-k14");
  check("yesterday can be edited", await mom.isChecked("#cb-kitchen-k14"));
  await mom.click('[data-day="0"]');
  check("mom badges shown", (await mom.textContent("main")).includes("Kitchen Queen"));
  await mom.click("#text-size");
  check("text size button enlarges text", (await mom.evaluate(() => document.documentElement.dataset.size)) === "l");
  if (SHOTS) await mom.screenshot({ path: path.join(SHOTS, "kitchen.png"), fullPage: true });

  // ---- Brother's phone ----
  const bro = await newPhone(browser, { settings: { brotherName: "Leo" }, kitchen: {}, fitness: {}, weights: [] });
  await go(bro, "fitness");
  await bro.click("[data-guide]");
  check("guided workout opens", await bro.isVisible("#overlay .g-name"));
  for (let i = 0; i < 20; i++) {
    if (await bro.$('[data-g="next"]')) await bro.click('[data-g="next"]');
    else if (await bro.$('[data-g="done"]')) await bro.click('[data-g="done"]');
    else break;
  }
  check("guided workout reaches the finish screen", (await bro.textContent("#overlay")).includes("Workout complete"));
  await bro.click('[data-g="close"]');
  check("all of today's exercises ticked", (await bro.textContent(".hero .ring span")).startsWith("100%"));

  // Workout levels change the numbers.
  const easy = await bro.textContent(".fitness-page ul.checks");
  await go(bro, "settings");
  await bro.selectOption('select[name="workoutLevel"]', "3");
  await bro.click('#settings-form button.primary');
  await go(bro, "fitness");
  const strong = await bro.textContent(".fitness-page ul.checks");
  check("workout level changes the plan", easy !== strong);
  check("level shown on workout card", (await bro.textContent(".fitness-page .card-head")).includes("Strong level"));

  // Reminders download a calendar file.
  await go(bro, "settings");
  const [dl] = await Promise.all([bro.waitForEvent("download"), bro.click('[data-ics="brother"]')]);
  const icsPath = path.join(os.tmpdir(), "fhh-test.ics");
  await dl.saveAs(icsPath);
  const ics = fs.readFileSync(icsPath, "utf8");
  check("reminder file is a valid calendar", ics.startsWith("BEGIN:VCALENDAR") && ics.includes("RRULE:FREQ=DAILY") && ics.includes("BYDAY=MO"));

  // ---- Family sync: brother sends, mom adds ----
  await bro.click("#sync-send");
  await bro.waitForFunction(() => window.__shared);
  const message = await bro.evaluate(() => window.__shared);
  check("sync message contains a code", /FHH[01]:/.test(message), `(${message.length} chars)`);
  await go(mom, "settings");
  await mom.fill("#sync-in", message);
  await mom.click("#sync-merge");
  await mom.waitForFunction(() => /Added|Nothing new|didn't work/.test(document.querySelector("#toast").textContent));
  check("sync merge reports new check-ins", (await mom.textContent("#toast")).includes("Added"), await mom.textContent("#toast"));
  await go(mom, "home");
  check("mom sees brother's workout after sync", (await mom.textContent("main")).includes("100%"));
  await go(mom, "settings");
  await mom.fill("#sync-in", message);
  await mom.evaluate(() => { document.querySelector("#toast").textContent = ""; });
  await mom.click("#sync-merge");
  await mom.waitForFunction(() => /Added|Nothing new|didn't work/.test(document.querySelector("#toast").textContent));
  check("syncing twice adds nothing", (await mom.textContent("#toast")).includes("Nothing new"));

  await go(mom, "home");
  const homeText = await mom.textContent("main");
  check("weekly report shown", homeText.includes("This week vs last week"), homeText.includes("This week") ? "" : homeText.slice(0, 200));
  if (SHOTS) {
    await mom.screenshot({ path: path.join(SHOTS, "home.png"), fullPage: true });
    await go(bro, "fitness");
    await bro.screenshot({ path: path.join(SHOTS, "fitness.png"), fullPage: true });
  }

  const errors = [...mom.errors, ...bro.errors];
  check("no JavaScript errors", errors.length === 0, errors.join(" | "));
  await browser.close();
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
