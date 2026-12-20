// The irrigation station: questions about the rules document (renderRulesManual in app.js).
// A round waters a tray of pots. Its plant, weather and extras set how many cups it takes, and the tanks
// empty from one round to the next. A question can show the station itself (the round, soil and tanks) and
// can carry a "note from the gardener" that changes one rule for that question only.

const STATION_PLANTS = { "תבלין": 1, "ירק": 2, "שיח": 3 }; // cups for one pot on a regular day
const STATION_TANK = 60; // cups in a full water tank
const STATION_STATES = ["הושלם", "תזכורת", "המתנה", "דילוג"];
const STATION_RULES = {
  skipFrom: 7, // soil this wet is not watered
  remindBelow: 10, // fewer cups left after the round: it ran, with a reminder
  heatExtra: 1, // cups added to each pot on a hot day
  dilute: 5, // cups that each extra takes from the water tank
  scale: 1, // cups given for each cup of the rules
  lost: 0, // cups that are written on the tank but are not there
  shieldTank: "תרסיס",
  soilLast: false, // tanks are checked before the soil
};

// What each note says, the rule it changes, and how the explanation recalls it.
const STATION_NOTES = {
  soil5: { text: "היום מדלגים כבר מלחות 5 ומעלה, ולא מ־7.", rules: { skipFrom: 5 }, recall: "לפי הפתק, היום מדלגים כבר מלחות 5." },
  remind15: { text: "היום התזכורת מופיעה כשנשארות במכל פחות מ־15 כוסות, ולא פחות מ־10.", rules: { remindBelow: 15 }, recall: "לפי הפתק, גבול התזכורת הוא היום 15 כוסות." },
  leak: { text: "הייתה נזילה במכל המים: יש בו 6 כוסות פחות ממה שרשום.", rules: { lost: 6 }, recall: "לפי הפתק, במכל יש 6 כוסות פחות ממה שרשום." },
  double: { text: "העציצים של היום גדולים במיוחד: כל עציץ מקבל כמות מים כפולה.", rules: { scale: 2 }, recall: "לפי הפתק, כל עציץ מקבל היום כמות כפולה." },
  ready: { text: "המזון והתרסיס הגיעו היום מוכנים לשימוש, ולא צריך לערבב אותם עם מים.", rules: { dilute: 0 }, recall: "לפי הפתק, היום לא מערבבים את התוספות עם מים." },
  shield: { text: "מכל התרסיס בתיקון. היום גם התרסיס נלקח ממכל המזון.", rules: { shieldTank: "מזון" }, recall: "לפי הפתק, התרסיס נלקח היום ממכל המזון." },
  shade: { text: "פרסנו היום רשת צל: גם אם חם, כל עציץ מקבל כמו ביום רגיל.", rules: { heatExtra: 0 }, recall: "לפי הפתק, היום לא מוסיפים מים בגלל החום." },
  order: { text: "היום סדר הבדיקות הפוך: קודם תוספות ומים, ורק בסוף לחות האדמה.", rules: { soilLast: true }, recall: "לפי הפתק, היום בודקים את האדמה רק בסוף." },
  hour: { text: "היום מתחילים להשקות ב־7:00 בבוקר, ולא ב־6:00.", rules: {}, recall: "הפתק הזה לא משנה שום כלל, אז עובדים כרגיל." },
  turn: { text: "היום העציצים מסודרים בטורים ולא בשורות.", rules: {}, recall: "הפתק משנה רק את הסידור. מספר העציצים נשאר אותו דבר, אז עובדים כרגיל." },
};

function cupsText(count) {
  return count === 1 ? "כוס אחת" : `${count} כוסות`;
}

function extrasText(extras) {
  return extras.length ? extras.join(" ו") : "בלי";
}

// The cups that a round takes from the water tank, and the calculation in words.
function stationNeed({ plant, pots, hot = false, extras = [] }, changes = {}) {
  const rules = { ...STATION_RULES, ...changes };
  const regular = STATION_PLANTS[plant] * rules.scale;
  const heat = hot ? rules.heatExtra : 0;
  const each = regular + heat;
  const diluted = extras.length * rules.dilute;
  const cups = pots * each + diluted;
  const perPot = heat
    ? `כל עציץ ${plant} מקבל ${cupsText(regular)}, ועוד אחת בגלל החום`
    : `כל עציץ ${plant} מקבל ${cupsText(regular)}`;
  const mix = diluted ? ` מוסיפים ${diluted} כוסות לערבוב ה${extras.join(" וה")}, וביחד צריך ${cups}.` : "";
  return { cups, each, why: `${perPot}: ${pots} × ${each} = ${pots * each}.${mix}` };
}

// Runs the three checks by the document. Returns the panel's state, the reason in words and the cups left.
function runStation(round, changes = {}) {
  const rules = { ...STATION_RULES, ...changes };
  const { soil, extras = [], water } = round;
  const stock = { "מזון": round.fert ?? 0, "תרסיס": round.shield ?? 0 };
  const there = water - rules.lost;

  const checkSoil = () => (soil >= rules.skipFrom
    ? { state: "דילוג", why: `לחות האדמה היא ${soil}, וזה ${soil === rules.skipFrom ? "בדיוק הגבול" : `מעל הגבול, שהוא ${rules.skipFrom}`}. האדמה רטובה מספיק, ולכן הלוח מציג דילוג.`, left: there }
    : null);
  const need = stationNeed(round, changes);
  const checkTanks = () => {
    const asked = { "מזון": 0, "תרסיס": 0 };
    extras.forEach((extra) => { asked[extra === "תרסיס" ? rules.shieldTank : extra] += 1; });
    const short = Object.keys(asked).find((tank) => asked[tank] > stock[tank]);
    if (short) {
      const why = stock[short] ? `הסבב צריך ${asked[short]} מנות ממכל ה${short}, ויש בו רק אחת.` : `הסבב צריך מנה ממכל ה${short}, והמכל ריק.`;
      return { state: "המתנה", why: `${why} לכן הלוח מציג המתנה.`, left: there };
    }
    if (need.cups > there) return { state: "המתנה", why: `${need.why} במכל יש רק ${there}, ולכן הלוח מציג המתנה.`, left: there };
    return null;
  };

  const fault = rules.soilLast ? checkTanks() || checkSoil() : checkSoil() || checkTanks();
  if (fault) return fault;
  const left = there - need.cups;
  const start = `לחות האדמה היא ${soil}, אז משקים. ${need.why} במכל יש ${there}, ונשארות ${there} − ${need.cups} = ${left}.`;
  return left < rules.remindBelow
    ? { state: "תזכורת", why: `${start} זה פחות מ־${rules.remindBelow}, ולכן העציצים הושקו והלוח מציג תזכורת.`, left }
    : { state: "הושלם", why: `${start} תזכורת מופיעה רק מתחת ל־${rules.remindBelow}, ולכן הלוח מציג הושלם.`, left };
}

function stationRun(level, station, { note = null, trap = "" } = {}) {
  const extra = note ? STATION_NOTES[note] : null;
  const result = runStation(station, extra?.rules);
  return {
    level,
    kind: note ? "note" : "run",
    station,
    note: extra?.text,
    prompt: "מה יציג לוח החיווי?",
    choices: STATION_STATES,
    answer: result.state,
    explain: [extra?.recall, result.why, trap].filter(Boolean).join(" "),
    key: `watering:run:${JSON.stringify(station)}:${note || ""}`,
  };
}

function stationAsk(level, kind, prompt, answer, choices, explain, { note = null, station = null } = {}) {
  return {
    level,
    kind,
    station,
    note: note ? STATION_NOTES[note].text : undefined,
    prompt,
    choices: choices.map(String),
    answer: String(answer),
    explain,
    key: `watering:${kind}:${prompt}:${JSON.stringify(station)}:${note || ""}`,
  };
}

QUESTIONS.nabiya = [
  /* ---------- level 1: one check at a time ---------- */
  stationRun("easy", { plant: "ירק", pots: 10, soil: 3, water: 50, fert: 2, shield: 2 }),
  stationRun("easy", { plant: "תבלין", pots: 20, soil: 8, water: 60, fert: 1, shield: 3 }),
  stationRun("easy", { plant: "שיח", pots: 12, soil: 4, water: 30, fert: 2, shield: 1 }),
  stationRun("easy", { plant: "ירק", pots: 8, extras: ["מזון"], soil: 2, water: 40, fert: 3, shield: 0 }, { trap: "מכל התרסיס ריק, אבל בסבב הזה לא ביקשו תרסיס." }),
  stationRun("easy", { plant: "תבלין", pots: 12, extras: ["תרסיס"], soil: 5, water: 45, fert: 2, shield: 0 }),
  stationRun("easy", { plant: "שיח", pots: 8, soil: 3, water: 30, fert: 1, shield: 1 }),
  stationRun("easy", { plant: "ירק", pots: 6, hot: true, soil: 4, water: 40, fert: 2, shield: 2 }),
  stationRun("easy", { plant: "תבלין", pots: 15, hot: true, soil: 2, water: 35, fert: 0, shield: 2 }),
  stationRun("easy", { plant: "ירק", pots: 14, soil: 9, water: 20, fert: 2, shield: 3 }),
  stationRun("easy", { plant: "שיח", pots: 5, extras: ["מזון"], soil: 1, water: 25, fert: 1, shield: 2 }),
  stationRun("easy", { plant: "ירק", pots: 15, soil: 5, water: 25, fert: 3, shield: 1 }),
  stationRun("easy", { plant: "תבלין", pots: 10, extras: ["מזון"], soil: 3, water: 45, fert: 0, shield: 3 }),
  stationRun("easy", { plant: "שיח", pots: 10, soil: 7, water: 55, fert: 1, shield: 1 }),
  stationRun("easy", { plant: "תבלין", pots: 16, extras: ["תרסיס"], soil: 4, water: 50, fert: 0, shield: 2 }),
  stationRun("easy", { plant: "ירק", pots: 11, soil: 6, water: 26, fert: 2, shield: 2 }),
  stationRun("easy", { plant: "שיח", pots: 6, hot: true, soil: 2, water: 20, fert: 2, shield: 3 }),

  stationAsk("easy", "rule", "את המזון מערבבים עם מים לפני ההשקיה. מאיפה מגיעים המים האלה?", "ממכל המים",
    ["ממכל המים", "ממכל המזון", "ממכל התרסיס", "ממקור נפרד"],
    "כל תוספת מערבבים עם 5 כוסות מים, והן יורדות ממכל המים. לכן תוספת מגדילה גם את כמות המים של הסבב."),
  stationAsk("easy", "rule", "מגיע סבב חדש. מה המערכת בודקת קודם?", "את לחות האדמה",
    ["את כמות המים", "את לחות האדמה", "את התוספות", "את מזג האוויר"],
    "הסדר קבוע: קודם לחות האדמה, אחר כך התוספות, ובסוף כמות המים."),
  stationAsk("easy", "rule", "8 עציצי ירק ביום רגיל, בלי תוספות. כמה כוסות מים ייקח הסבב?", 16,
    [8, 16, 18, 24], "כל עציץ ירק מקבל 2 כוסות ביום רגיל, ולכן 8 × 2 = 16."),
  stationAsk("easy", "rule", "6 עציצי שיח ביום חם, בלי תוספות. כמה כוסות מים ייקח הסבב?", 24,
    [18, 19, 24, 30], "שיח מקבל 3 כוסות, ועוד אחת בגלל החום. התוספת היא לכל עציץ, ולכן 6 × 4 = 24."),
  stationAsk("easy", "rule", "10 עציצי תבלין עם מזון ביום רגיל. כמה כוסות מים ייקח הסבב?", 15,
    [10, 11, 15, 20], "העציצים מקבלים 10 × 1 = 10 כוסות, ועוד 5 כוסות הולכות לערבוב המזון. ביחד 15."),
  stationAsk("easy", "rule", "12 עציצים עומדים ב־3 שורות של 4, ומסדרים אותם מחדש ב־2 שורות של 6. מה קורה לכמות המים?", "נשארת זהה",
    ["גדלה", "קטנה", "נשארת זהה", "תלוי בצמח"],
    "בשני הסידורים יש 12 עציצים. הסידור לא משנה את כמות המים."),
  stationAsk("easy", "rule", "לחות האדמה היא בדיוק 7, וכל המכלים מלאים. מה יציג הלוח?", "דילוג",
    STATION_STATES, "מדלגים מלחות 7 ומעלה, כולל 7 עצמו."),
  stationAsk("easy", "rule", "הסבב הושקה, ובמכל נשארו בדיוק 10 כוסות מים. מה יציג הלוח?", "הושלם",
    STATION_STATES, "תזכורת מופיעה רק כשנשארות פחות מ־10 כוסות. בדיוק 10 עדיין מספיק."),
  stationAsk("easy", "rule", "באיזה מצב העציצים הושקו, אבל כדאי לטפל במשהו?", "תזכורת",
    STATION_STATES, "בתזכורת ההשקיה בוצעה, ורק נשארו מעט מים במכל. בהמתנה ובדילוג לא משקים."),
  stationAsk("easy", "rule", "לחות האדמה היא 9, וגם מכל המים ריק. מה יציג הלוח?", "דילוג",
    STATION_STATES, "האדמה נבדקת ראשונה. היא רטובה מספיק, ולכן עוצרים בדילוג ולא מגיעים לבדוק את המים."),
  stationAsk("easy", "rule", "במכל יש 45 כוסות, והסבב לוקח 28. כמה כוסות יישארו?", 17,
    [13, 17, 23, 27], "הסבב מוריד מהמכל את מה שהוא צריך: 45 − 28 = 17."),
  stationAsk("easy", "rule", "הלוח הציג „המתנה”. כמה כוסות ירדו ממכל המים?", "אף אחת",
    ["אף אחת", "5", "10", "תלוי בצמח"],
    "בהמתנה לא משקים, ולכן לא יורד שום דבר מהמכלים."),

  stationRun("easy", { plant: "ירק", pots: 8, soil: 5, water: 50, fert: 1, shield: 1 }, { note: "soil5" }),
  stationRun("easy", { plant: "תבלין", pots: 14, soil: 4, water: 40, fert: 2, shield: 0 }, { note: "soil5" }),
  stationRun("easy", { plant: "שיח", pots: 10, soil: 3, water: 42, fert: 2, shield: 2 }, { note: "remind15" }),
  stationRun("easy", { plant: "ירק", pots: 12, soil: 2, water: 28, fert: 1, shield: 3 }, { note: "leak" }),
  stationRun("easy", { plant: "תבלין", pots: 12, extras: ["תרסיס"], soil: 4, water: 45, fert: 2, shield: 0 }, { note: "shield" }),
  stationRun("easy", { plant: "ירק", pots: 10, soil: 3, water: 35, fert: 2, shield: 2 }, { note: "double" }),
  stationRun("easy", { plant: "שיח", pots: 6, hot: true, soil: 2, water: 30, fert: 1, shield: 1 }, { note: "shade" }),
  stationRun("easy", { plant: "תבלין", pots: 18, soil: 5, water: 25, fert: 2, shield: 2 }, { note: "hour" }),

  /* ---------- level 2: two faults at once, and empty tanks that nobody needs ---------- */
  stationRun("hard", { plant: "שיח", pots: 16, extras: ["מזון"], soil: 7, water: 40, fert: 0, shield: 2 }, { trap: "גם המזון וגם המים חסרים, אבל לא מגיעים לבדוק אותם." }),
  stationRun("hard", { plant: "ירק", pots: 12, extras: ["תרסיס"], soil: 8, water: 50, fert: 2, shield: 0 }, { trap: "מכל התרסיס ריק, אבל האדמה נבדקת לפניו." }),
  stationRun("hard", { plant: "ירק", pots: 18, extras: ["מזון"], soil: 6, water: 40, fert: 1, shield: 0 }, { trap: "בלי הערבוב היו מספיק מים. 5 הכוסות של המזון הן שמכריעות." }),
  stationRun("hard", { plant: "תבלין", pots: 17, hot: true, extras: ["תרסיס"], soil: 5, water: 49, fert: 0, shield: 1 }, { trap: "נשארו בדיוק 10, וזה עדיין מספיק." }),
  stationRun("hard", { plant: "שיח", pots: 9, hot: true, soil: 6, water: 45, fert: 0, shield: 0 }, { trap: "שני מכלים ריקים, אבל הסבב לא ביקש תוספות." }),
  stationRun("hard", { plant: "ירק", pots: 13, hot: true, extras: ["מזון"], soil: 4, water: 43, fert: 2, shield: 0 }, { trap: "חסרה כוס אחת בלבד, וזה מספיק כדי לחכות." }),
  stationRun("hard", { plant: "שיח", pots: 15, extras: ["מזון", "תרסיס"], soil: 3, water: 55, fert: 1, shield: 1 }, { trap: "הסבב מרוקן את המכל, וזה מותר." }),
  stationRun("hard", { plant: "תבלין", pots: 22, extras: ["מזון", "תרסיס"], soil: 2, water: 60, fert: 3, shield: 0 }, { trap: "יש המון מים, אבל אחת משתי התוספות חסרה." }),
  stationRun("hard", { plant: "ירק", pots: 16, extras: ["מזון", "תרסיס"], soil: 6, water: 52, fert: 1, shield: 2 }),
  stationRun("hard", { plant: "תבלין", pots: 19, hot: true, soil: 5, water: 47, fert: 0, shield: 1 }),
  stationRun("hard", { plant: "שיח", pots: 11, hot: true, extras: ["תרסיס"], soil: 1, water: 60, fert: 0, shield: 2 }),
  stationRun("hard", { plant: "ירק", pots: 17, hot: true, soil: 7, water: 51, fert: 1, shield: 1 }, { trap: "המים היו מספיקים בדיוק, אבל לא מגיעים לבדוק אותם." }),

  /* think backwards: from the panel to the station, and one action that fixes it */
  stationAsk("hard", "think", "מספר העציצים עוד לא נקבע. כמה עציצים לכל היותר אפשר להשקות בלי להגיע ל„המתנה”?", 18,
    [16, 18, 20, 22], "5 כוסות הולכות לערבוב המזון, ונשארות 41 − 5 = 36 לעציצים. כל עציץ מקבל 2, ולכן 36 ÷ 2 = 18.",
    { station: { plant: "ירק", pots: null, extras: ["מזון"], soil: 4, water: 41, fert: 2, shield: 1 } }),
  stationAsk("hard", "think", "מספר העציצים עוד לא נקבע. כמה עציצים לכל היותר אפשר להשקות כך שהלוח יציג „הושלם”?", 12,
    [10, 12, 13, 15], "כדי שלא תופיע תזכורת צריכות להישאר 10 כוסות, ולכן לעציצים יש 46 − 10 = 36. כל שיח מקבל 3, ולכן 36 ÷ 3 = 12.",
    { station: { plant: "שיח", pots: null, soil: 3, water: 46, fert: 1, shield: 0 } }),
  stationAsk("hard", "think", "איזו פעולה אחת תספיק כדי שהלוח יציג „הושלם”?", "לוותר על התרסיס",
    ["למלא את מכל התרסיס", "לוותר על התרסיס", "להוריד עציץ אחד", "לסדר את העציצים אחרת"],
    "בלי התרסיס הסבב לוקח 14 × 2 = 28 כוסות, ונשארות 40 − 28 = 12. אם ממלאים את מכל התרסיס, הסבב לוקח גם 5 כוסות לערבוב, נשארות רק 7, ומופיעה תזכורת.",
    { station: { plant: "ירק", pots: 14, extras: ["תרסיס"], soil: 4, water: 40, fert: 2, shield: 0 } }),
  stationAsk("hard", "think", "איזו פעולה אחת תספיק כדי שהלוח יציג „הושלם”?", "להוריד 2 עציצים",
    ["להוריד עציץ אחד", "להוריד 2 עציצים", "להוסיף מנות מזון", "לסדר את העציצים אחרת"],
    "הסבב לוקח 35 כוסות ונשארות 5. חסרות עוד 5 כדי להגיע ל־10. עציץ אחד פחות חוסך רק 3 כוסות, ושני עציצים חוסכים 6.",
    { station: { plant: "שיח", pots: 10, extras: ["מזון"], soil: 5, water: 40, fert: 1, shield: 2 } }),
  stationAsk("hard", "think", "איזה מכל יכול להיות ריק בלי לשנות את התוצאה?", "מכל התרסיס",
    ["מכל המים", "מכל המזון", "מכל התרסיס", "אף אחד מהם"],
    "בסבב הזה לא ביקשו תרסיס, ולכן המכל שלו לא נבדק. מים ומזון נחוצים, ובלעדיהם הלוח יציג המתנה.",
    { station: { plant: "ירק", pots: 9, extras: ["מזון"], soil: 2, water: 48, fert: 1, shield: 3 } }),
  stationAsk("hard", "think", "איזה מכל יכול להיות ריק בלי לשנות את התוצאה?", "כל אחד מהם",
    ["רק מכל המים", "רק מכל המזון", "רק מכל התרסיס", "כל אחד מהם"],
    "האדמה רטובה, ולכן הלוח מציג דילוג עוד לפני שבודקים מכלים. מה שיש בהם לא משנה כאן.",
    { station: { plant: "תבלין", pots: 13, extras: ["מזון", "תרסיס"], soil: 8, water: 50, fert: 2, shield: 1 } }),
  stationAsk("hard", "think", "הלוח מציג „המתנה”. מה בטוח נכון?", "לחות האדמה נמוכה מ־7",
    ["מכל המזון ריק", "אין מספיק מים", "לחות האדמה נמוכה מ־7", "היום יום חם"],
    "להמתנה מגיעים רק אחרי שהאדמה עברה את הבדיקה. הסיבה יכולה להיות תוספת או מים, ואי אפשר לדעת איזו מהן."),
  stationAsk("hard", "think", "הלוח מציג „תזכורת”. מה בטוח נכון?", "העציצים הושקו",
    ["אחד המכלים ריק", "העציצים הושקו", "האדמה רטובה מדי", "היום יום חם"],
    "תזכורת מופיעה רק אחרי שכל הבדיקות עברו וההשקיה בוצעה. היא אומרת רק שנשארו פחות מ־10 כוסות."),
  stationAsk("hard", "think", "הלוח מציג „דילוג”. מה אפשר לדעת על המכלים?", "שום דבר, הם לא נבדקו",
    ["כולם מלאים", "לפחות אחד ריק", "רק מכל המים ריק", "שום דבר, הם לא נבדקו"],
    "דילוג עוצר הכול כבר בבדיקת האדמה, אז לא יודעים כלום על המכלים."),
  stationAsk("hard", "think", "סבב של 8 עציצים לקח 24 כוסות ביום רגיל, בלי תוספות. איזה צמח היה בו?", "שיח",
    ["תבלין", "ירק", "שיח", "אי אפשר לדעת"], "כל עציץ קיבל 24 ÷ 8 = 3 כוסות, וזו הכמות של שיח ביום רגיל."),
  stationAsk("hard", "think", "סבב של 9 עציצי ירק לקח 28 כוסות ביום רגיל. כמה תוספות היו בו?", 2,
    ["0", "1", "2", "אי אפשר לדעת"], "העציצים קיבלו 9 × 2 = 18 כוסות. נשארו 28 − 18 = 10 כוסות לערבוב, כלומר שתי תוספות."),
  stationAsk("hard", "think", "אותו סבב, בלי תוספות, לקח 20 כוסות ביום רגיל ו־30 כוסות ביום חם. כמה עציצים יש בו?", 10,
    [5, 10, 15, 20], "ביום חם כל עציץ מקבל כוס אחת נוספת. נוספו 30 − 20 = 10 כוסות, ולכן יש 10 עציצים."),
  stationAsk("hard", "think", "סבב של תבלינים בלי תוספות עובר מיום רגיל ליום חם. מה קורה לכמות המים שלו?", "מוכפלת",
    ["לא משתנה", "גדלה בכוס אחת", "גדלה ב־5 כוסות", "מוכפלת"],
    "ביום רגיל כל תבלין מקבל כוס אחת, וביום חם 2. כל עציץ מקבל כפול, ולכן גם הסבב כולו."),
  stationAsk("hard", "think", "סבב עם מזון לקח 25 כוסות. מכפילים את מספר העציצים, וכל השאר נשאר אותו דבר. כמה כוסות ייקח עכשיו?", 45,
    [40, 45, 50, 55], "5 כוסות הלכו לערבוב ו־20 לעציצים. רק החלק של העציצים מוכפל: 20 × 2 = 40, ועוד 5 לערבוב הן 45."),
  stationAsk("hard", "think", "ממלאים רק את מכל המים, עד הסוף. מה יציג הלוח עכשיו?", "המתנה",
    STATION_STATES, "עכשיו יש מספיק מים, אבל גם מכל המזון ריק, והסבב ביקש מזון. תקלה אחת הסתירה תקלה שנייה.",
    { station: { plant: "ירק", pots: 20, extras: ["מזון"], soil: 3, water: 30, fert: 0, shield: 2 } }),
  stationAsk("hard", "think", "מחכים, והאדמה מתייבשת ללחות 5. מה יציג הלוח עכשיו?", "המתנה",
    STATION_STATES, "האדמה כבר לא עוצרת את הסבב, ומגיעים לבדוק מים. צריך 9 × 4 = 36 כוסות, ועוד 5 לערבוב התרסיס, ביחד 41. במכל יש רק 40.",
    { station: { plant: "שיח", pots: 9, hot: true, extras: ["תרסיס"], soil: 8, water: 40, fert: 1, shield: 1 } }),
  stationAsk("hard", "think", "סבב של 2 שורות עם 6 עציצים בכל אחת מחכה, כי חסרה כוס מים אחת. איזה סידור אחר יעזור?", "אף סידור לא יעזור",
    ["3 שורות של 4", "4 שורות של 3", "שורה אחת של 12", "אף סידור לא יעזור"],
    "בכל הסידורים האלה יש 12 עציצים, והם צריכים אותה כמות מים."),

  /* several rounds, one after the other: the tanks empty */
  stationAsk("hard", "chain", "מכל המים מלא, האדמה יבשה, היום רגיל ואין תוספות. מגיעים לפי הסדר: 10 עציצי שיח, 12 עציצי ירק, 8 עציצי תבלין ו־6 עציצי תבלין. כמה סבבים יושקו?", 3,
    [1, 2, 3, 4], "הראשון לוקח 30 כוסות והשני 24, ונשארות 6. השלישי צריך 8, אז הוא מחכה ולא לוקח מים. הרביעי צריך בדיוק 6, ומושקה."),
  stationAsk("hard", "chain", "במכל 40 כוסות, האדמה יבשה, היום רגיל ואין תוספות. מגיעים לפי הסדר: 8 עציצי ירק, 10 עציצי שיח ו־9 עציצי ירק. כמה כוסות יישארו במכל?", 6,
    [0, 6, 8, 24], "הראשון לוקח 16 ונשארות 24. השני צריך 30 ומחכה. השלישי לוקח 18, ונשארות 24 − 18 = 6."),
  stationAsk("hard", "chain", "מכל המים מלא והיום רגיל. מגיעים לפי הסדר: 10 עציצי ירק בלחות 3, 10 עציצי שיח בלחות 8, ו־9 עציצי ירק עם מזון בלחות 5. יש מספיק מזון. כמה כוסות יישארו במכל?", 17,
    [10, 17, 22, 40], "הראשון לוקח 20 ונשארות 40. על השני מדלגים, כי האדמה שלו רטובה. השלישי לוקח 18 ועוד 5 לערבוב, ונשארות 40 − 23 = 17."),
  stationAsk("hard", "chain", "מכל המים מלא, האדמה יבשה, היום רגיל, ויש מנת מזון אחת בלבד. מגיעים לפי הסדר: 6 עציצי ירק עם מזון, 10 עציצי תבלין עם מזון, ו־15 עציצי ירק בלי תוספות. מה יציג הלוח בסבב השלישי?", "הושלם",
    STATION_STATES, "הראשון לוקח 17 כוסות ואת מנת המזון היחידה, ונשארות 43. השני מחכה למזון ולא לוקח מים. השלישי לוקח 30, ונשארות 13, מעל 10."),
  stationAsk("hard", "chain", "במכל 50 כוסות, האדמה יבשה, היום רגיל ואין תוספות. כמה סבבים של 6 עציצי ירק אפשר להשקות בלי למלא את המכל?", 4,
    [3, 4, 5, 8], "כל סבב לוקח 6 × 2 = 12 כוסות. ארבעה סבבים לוקחים 48, ולחמישי נשארות רק 2."),
  stationAsk("hard", "chain", "מכל המים מלא, האדמה יבשה והיום רגיל. כל סבב הוא 7 עציצי ירק בלי תוספות. באיזה סבב תופיע תזכורת בפעם הראשונה?", "ברביעי",
    ["בשני", "בשלישי", "ברביעי", "בחמישי"], "כל סבב לוקח 14 כוסות, ובמכל נשארות 46, אחר כך 32, אחר כך 18, ובסבב הרביעי 4. רק אז נשארות פחות מ־10."),
  stationAsk("hard", "chain", "במכל 20 כוסות, האדמה יבשה והיום רגיל. משקים 5 עציצי שיח, ממלאים את המכל עד הסוף, ואז משקים 12 עציצי ירק עם תרסיס. כמה כוסות יישארו במכל?", 31,
    [26, 31, 36, 60], "לא משנה כמה נשאר אחרי הסבב הראשון, כי ממלאים את המכל ל־60. הסבב השני לוקח 24 ועוד 5 לערבוב, ונשארות 60 − 29 = 31."),

  /* a note from the gardener */
  stationRun("hard", { plant: "ירק", pots: 14, extras: ["מזון"], soil: 8, water: 50, fert: 0, shield: 2 }, { note: "order", trap: "גם האדמה רטובה, אבל היום בודקים אותה רק אחרי המכלים." }),
  stationRun("hard", { plant: "תבלין", pots: 16, extras: ["מזון"], soil: 9, water: 30, fert: 1, shield: 0 }, { note: "order", trap: "במכלים יש כל מה שצריך, ולכן ממשיכים עד לבדיקת האדמה." }),
  stationRun("hard", { plant: "ירק", pots: 10, extras: ["מזון", "תרסיס"], soil: 4, water: 55, fert: 1, shield: 3 }, { note: "shield", trap: "מנות התרסיס שבמכל שלו לא עוזרות היום." }),
  stationRun("hard", { plant: "תבלין", pots: 14, extras: ["מזון", "תרסיס"], soil: 5, water: 40, fert: 2, shield: 0 }, { note: "shield" }),
  stationRun("hard", { plant: "ירק", pots: 15, extras: ["תרסיס"], soil: 6, water: 50, fert: 0, shield: 1 }, { note: "remind15", trap: "נשארו בדיוק 15, וזה עדיין מספיק." }),
  stationRun("hard", { plant: "תבלין", pots: 18, hot: true, soil: 3, water: 50, fert: 1, shield: 0 }, { note: "remind15" }),
  stationRun("hard", { plant: "שיח", pots: 13, extras: ["מזון"], soil: 2, water: 48, fert: 2, shield: 1 }, { note: "leak", trap: "לפי מה שרשום על המכל היו מספיק מים." }),
  stationRun("hard", { plant: "שיח", pots: 7, extras: ["תרסיס"], soil: 4, water: 47, fert: 0, shield: 2 }, { note: "double", trap: "ההכפלה היא רק של מה שהעציצים מקבלים, ולא של הערבוב." }),
  stationRun("hard", { plant: "ירק", pots: 17, extras: ["מזון", "תרסיס"], soil: 6, water: 44, fert: 1, shield: 1 }, { note: "ready" }),
  stationRun("hard", { plant: "תבלין", pots: 21, extras: ["תרסיס"], soil: 3, water: 50, fert: 2, shield: 0 }, { note: "ready", trap: "לא צריך מים לערבוב, אבל עדיין צריך מנה מהמכל." }),
  stationRun("hard", { plant: "שיח", pots: 12, hot: true, extras: ["מזון"], soil: 5, water: 46, fert: 1, shield: 0 }, { note: "shade" }),
  stationRun("hard", { plant: "ירק", pots: 18, hot: true, soil: 6, water: 53, fert: 0, shield: 0 }, { note: "soil5", trap: "גם המים לא מספיקים, אבל לא מגיעים לבדוק אותם." }),
  stationRun("hard", { plant: "ירק", pots: 16, extras: ["תרסיס"], soil: 6, water: 46, fert: 2, shield: 1 }, { note: "turn" }),
  stationAsk("hard", "note", "מספר העציצים עוד לא נקבע. כמה עציצים לכל היותר אפשר להשקות היום כך שהלוח יציג „הושלם”?", 15,
    [12, 15, 17, 22], "לפי הפתק צריכות להישאר 15 כוסות, ולכן לעציצים יש 45 − 15 = 30. כל עציץ ירק מקבל 2, ולכן 30 ÷ 2 = 15.",
    { note: "remind15", station: { plant: "ירק", pots: null, soil: 4, water: 45, fert: 1, shield: 1 } }),
  stationAsk("hard", "note", "כמה כוסות ירדו היום ממכל המים בסבב הזה?", 24,
    [24, 29, 34, 48], "לפי הפתק לא מערבבים היום את התוספות עם מים, ולכן סופרים רק את העציצים: 8 × 3 = 24.",
    { note: "ready", station: { plant: "שיח", pots: 8, extras: ["מזון", "תרסיס"], soil: 2, water: 50, fert: 2, shield: 2 } }),
];
