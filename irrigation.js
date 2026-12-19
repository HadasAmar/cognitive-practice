// The irrigation station: questions about the rules document (renderNabiyaManual in app.js).
// A question can show the station itself (recipe, pipes, tray) and can carry a "note from the
// greenhouse" that changes one rule for that question only.

const STATION_PARTS = ["מים", "חנקן", "זרחן", "אשלגן", "מגן"];
const STATION_CELLS = 24;
const STATION_STATES = ["תקין", "אזהרה", "שגיאה", "תקיעה"];
const STATION_RULES = {
  warnBelow: 40, // a smaller sum runs, with a warning
  maxSum: 100,
  decimals: false,
  shieldPipe: "מגן",
  blocked: 0, // tray cells that cannot be used
  scale: 1, // cells taken for each cell of the plant
  stationFirst: false, // pipes and room are checked before the recipe
};

// What each note says, the rule it changes, and how the explanation recalls it.
const STATION_NOTES = {
  warn50: { text: "היום סף האזהרה גבוה יותר: אזהרה מופיעה כשהסכום קטן מ־50, ולא מ־40.", rules: { warnBelow: 50 }, recall: "לפי הפתק, סף האזהרה הוא היום 50." },
  max90: { text: "המעבד עובד היום בעומס מופחת: הסכום המותר הוא עד 90, ולא עד 100.", rules: { maxSum: 90 }, recall: "לפי הפתק, הסכום המותר הוא היום עד 90." },
  air15: { text: "היום חייבים להשאיר לפחות 15% אוויר. פחות מזה נחשב שגיאה.", rules: { maxSum: 85 }, recall: "לפי הפתק חייבים להשאיר 15% אוויר, ולכן הסכום יכול להגיע רק עד 85." },
  row: { text: "שורה ריקה אחת במשטח סגורה היום לתיקון. אי אפשר לשתול ב־6 התאים שלה.", rules: { blocked: 6 }, recall: "לפי הפתק, 6 מהתאים הפנויים סגורים היום." },
  double: { text: "השתילים של היום גדולים במיוחד: כל שתיל תופס פי 2 תאים מהרשום.", rules: { scale: 2 }, recall: "לפי הפתק, השתיל תופס היום פי 2 תאים." },
  decimals: { text: "הגיע מעבד מדויק יותר: היום מותר להזין גם ערכים לא שלמים.", rules: { decimals: true }, recall: "לפי הפתק, היום מותר להזין גם ערכים לא שלמים." },
  shield: { text: "צינור המגן בתיקון. היום המגן מגיע דרך צינור המים.", rules: { shieldPipe: "מים" }, recall: "לפי הפתק, המגן מגיע היום דרך צינור המים." },
  order: { text: "היום סדר הבדיקות הפוך: קודם צינורות ומקום, ורק בסוף המתכון.", rules: { stationFirst: true }, recall: "לפי הפתק, היום בודקים צינורות ומקום לפני המתכון." },
  hour: { text: "היום מתחילים להשקות ב־7:00 בבוקר, ולא ב־6:00.", rules: {}, recall: "הפתק הזה לא משנה שום כלל של הבדיקות, אז עובדים כרגיל." },
  turn: { text: "היום מסובבים את כל השתילים: השורות הופכות לעמודות, והעמודות לשורות.", rules: {}, recall: "הפתק משנה רק את הסידור. מספר התאים נשאר אותו דבר, אז עובדים כרגיל." },
};

function cellsText(count) {
  return count === 1 ? "תא אחד" : `${count} תאים`;
}

function stationSum(recipe) {
  return recipe.reduce((sum, value) => sum + value, 0);
}

// Runs the three checks by the document and returns the panel's state, with the reason in words.
function runStation({ recipe, closed = [], taken = 0, plant }, changes = {}) {
  const rules = { ...STATION_RULES, ...changes };
  const sum = stationSum(recipe);
  const need = plant[0] * plant[1] * rules.scale;
  const free = STATION_CELLS - taken - rules.blocked;
  const pipeOf = (part) => (part === "מים" ? "מים" : part === "מגן" ? rules.shieldPipe : "דשן");

  const checkRecipe = () => {
    if (recipe.some((value) => value < 0)) return { state: "שגיאה", why: "יש במתכון ערך שלילי, וזה אסור. לכן מתקבלת שגיאה." };
    if (!rules.decimals && recipe.some((value) => !Number.isInteger(value))) return { state: "שגיאה", why: "יש במתכון ערך שהוא לא מספר שלם, ולכן מתקבלת שגיאה, גם אם הסכום בסדר." };
    if (sum > rules.maxSum) return { state: "שגיאה", why: `הסכום הוא ${recipe.filter(Boolean).join(" + ")} = ${sum}, מעל ${rules.maxSum}. לכן מתקבלת שגיאה.` };
    return null;
  };
  const checkStation = () => {
    const index = recipe.findIndex((value, i) => value > 0 && closed.includes(pipeOf(STATION_PARTS[i])));
    if (index !== -1) return { state: "תקיעה", why: `המתכון דורש ${STATION_PARTS[index]}, וצינור ה${pipeOf(STATION_PARTS[index])} סגור. לכן מתקבלת תקיעה.` };
    if (need > free) return { state: "תקיעה", why: `השתיל צריך ${cellsText(need)}, ופנויים רק ${free}. לכן מתקבלת תקיעה.` };
    return null;
  };

  const fault = rules.stationFirst ? checkStation() || checkRecipe() : checkRecipe() || checkStation();
  if (fault) return fault;
  const idle = closed.length === 0 ? "" : closed.length === 1
    ? " הצינור הסגור לא מפריע, כי הוא לא נדרש כאן."
    : " הצינורות הסגורים לא מפריעים, כי הם לא נדרשים כאן.";
  if (sum < rules.warnBelow) {
    return { state: "אזהרה", why: `המתכון חוקי ויש מקום.${idle} הסכום הוא ${sum}, מתחת ל־${rules.warnBelow}, ולכן מופיעה אזהרה. המערכת בכל זאת רצה.` };
  }
  return { state: "תקין", why: `הסכום הוא ${sum}, בתוך הטווח המותר.${idle} השתיל צריך ${cellsText(need)}, ו${free >= need * 2 ? "יש מספיק מקום" : `פנויים ${free}`}. לכן הכול תקין.` };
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
    key: `nabiya:run:${JSON.stringify(station)}:${note || ""}`,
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
    key: `nabiya:${kind}:${prompt}:${JSON.stringify(station)}:${note || ""}`,
  };
}

QUESTIONS.nabiya = [
  /* ---------- level 1: one check at a time ---------- */
  stationRun("easy", { recipe: [20, 20, 20, 20, 20], taken: 10, plant: [3, 4] }),
  stationRun("easy", { recipe: [0, 40, 30, 20, 10], closed: ["מים"], taken: 4, plant: [2, 4] }),
  stationRun("easy", { recipe: [40, 0, 0, 0, 0], closed: ["דשן"], taken: 12, plant: [3, 4] }),
  stationRun("easy", { recipe: [15, 15, 5, 5, 0], closed: ["מגן"], taken: 18, plant: [2, 3] }),
  stationRun("easy", { recipe: [10, 10, 5, 5, 5], taken: 0, plant: [2, 4] }),
  stationRun("easy", { recipe: [12, 8, 8, 6, 4], taken: 6, plant: [3, 3] }),
  stationRun("easy", { recipe: [39, 0, 0, 0, 0], closed: ["דשן"], taken: 8, plant: [2, 5] }),
  stationRun("easy", { recipe: [20, 5, 5, 5, 0], closed: ["מגן"], taken: 20, plant: [2, 2] }),
  stationRun("easy", { recipe: [30, 25, 25, 15, 10], taken: 5, plant: [2, 3] }),
  stationRun("easy", { recipe: [-5, 30, 30, 30, 15], taken: 0, plant: [3, 3] }),
  stationRun("easy", { recipe: [12.5, 20, 20, 20, 17.5], taken: 6, plant: [2, 4] }),
  stationRun("easy", { recipe: [50, 20, 15, 10, 6], taken: 12, plant: [1, 5] }),
  stationRun("easy", { recipe: [30, 15, 10, 10, 15], closed: ["מגן"], taken: 4, plant: [2, 3] }),
  stationRun("easy", { recipe: [25, 20, 20, 15, 10], taken: 14, plant: [3, 4] }),
  stationRun("easy", { recipe: [20, 0, 10, 0, 20], closed: ["דשן"], taken: 0, plant: [1, 5] }),
  stationRun("easy", { recipe: [35, 10, 10, 5, 0], taken: 17, plant: [2, 4] }),

  stationAsk("easy", "rule", "חנקן, זרחן ואשלגן מגיעים מאיזה צינור?", "צינור הדשן",
    ["צינור המים", "צינור הדשן", "צינור המגן", "כל אחד מצינור נפרד"],
    "שלושתם זורמים יחד בצינור הדשן, והמעבד מפריד ביניהם לפי המתכון."),
  stationAsk("easy", "rule", "מגיע מתכון חדש. מה המערכת בודקת קודם?", "את המתכון",
    ["את המקום במשטח", "את המתכון", "את הצינורות", "את לוח החיווי"],
    "הסדר קבוע: קודם המתכון, אחר כך הצינורות, ובסוף המקום במשטח."),
  stationAsk("easy", "rule", "סכום המתכון הוא 80. כמה אחוזי אוויר יש בו?", 20,
    [0, 20, 40, 80], "האוויר הוא מה שנשאר עד 100, כלומר 100 − 80 = 20."),
  stationAsk("easy", "rule", "במתכון יש 35% אוויר. מה סכום חמשת הערכים?", 65,
    [35, 55, 65, 100], "האוויר משלים את הסכום ל־100, ולכן הסכום הוא 100 − 35 = 65."),
  stationAsk("easy", "rule", "שתיל מסודר בצורת 2×4, ומשנים אותו ל־4×2. כמה תאים הוא תופס עכשיו?", 8,
    [4, 6, 8, 16], "בשני הסידורים יוצאים 8 תאים. שינוי הסידור לא משנה את הכמות."),
  stationAsk("easy", "rule", "משנים רק את יחס הבלוקים של השתיל. מה קורה לערכי המתכון?", "נשארים זהים",
    ["נשארים זהים", "מתאפסים", "משתנים לפי היחס", "רק המגן משתנה"],
    "יחס הבלוקים קובע רק איך התאים מסודרים במשטח. המתכון נקבע בנפרד."),
  stationAsk("easy", "rule", "סכום המתכון הוא בדיוק 40. הצינורות פתוחים ויש מקום. מה יציג הלוח?", "תקין",
    STATION_STATES, "אזהרה מופיעה רק כשהסכום קטן מ־40. בדיוק 40 כבר נחשב תקין."),
  stationAsk("easy", "rule", "סכום המתכון הוא בדיוק 100. הצינורות פתוחים ויש מקום. מה יציג הלוח?", "תקין",
    STATION_STATES, "מותר להגיע עד 100, כולל 100 עצמו. פשוט לא נשאר אוויר."),
  stationAsk("easy", "rule", "באיזה מצב המערכת רצה, למרות שמשהו לא מושלם?", "אזהרה",
    STATION_STATES, "באזהרה חסר קצת מזון, אבל המערכת רצה בכל זאת. בשגיאה ובתקיעה היא לא רצה."),
  stationAsk("easy", "rule", "סכום המתכון הוא 110, וגם אין מקום במשטח. מה יציג הלוח?", "שגיאה",
    STATION_STATES, "המתכון נבדק ראשון. הוא לא חוקי, ולכן עוצרים בשגיאה ולא מגיעים לבדוק מקום."),
  stationAsk("easy", "rule", "במשטח יש 9 תאים תפוסים. כמה תאים פנויים?", 15,
    [9, 13, 15, 17], "במשטח יש 24 תאים, ולכן פנויים 24 − 9 = 15."),
  stationAsk("easy", "rule", "שתיל בגודל 5×5 מגיע למשטח ריק. האם יש לו מקום?", "לא, חסר תא אחד",
    ["כן, בדיוק", "כן, ונשאר תא אחד", "לא, חסר תא אחד", "תלוי במתכון"],
    "השתיל צריך 5 × 5 = 25 תאים, ובמשטח יש רק 24."),

  stationRun("easy", { recipe: [15, 10, 10, 5, 5], taken: 3, plant: [2, 3] }, { note: "warn50" }),
  stationRun("easy", { recipe: [20, 10, 10, 5, 5], taken: 8, plant: [2, 4] }, { note: "warn50", trap: "בדיוק 50 כבר לא נחשב קטן מ־50." }),
  stationRun("easy", { recipe: [30, 20, 20, 15, 10], taken: 2, plant: [3, 4] }, { note: "max90" }),
  stationRun("easy", { recipe: [20, 20, 10, 10, 10], taken: 10, plant: [2, 5] }, { note: "row" }),
  stationRun("easy", { recipe: [30, 10, 10, 10, 20], closed: ["מגן"], taken: 6, plant: [2, 3] }, { note: "shield" }),
  stationRun("easy", { recipe: [12.5, 20, 20, 20, 17.5], taken: 12, plant: [2, 5] }, { note: "decimals" }),
  stationRun("easy", { recipe: [25, 15, 15, 10, 5], taken: 8, plant: [3, 3] }, { note: "double" }),
  stationRun("easy", { recipe: [10, 10, 5, 5, 0], taken: 0, plant: [2, 2] }, { note: "hour" }),

  /* ---------- level 2: two faults at once, and unneeded closed pipes ---------- */
  stationRun("hard", { recipe: [40, 25, 20, 10, 10], closed: ["מגן"], taken: 20, plant: [2, 4] }, { trap: "גם הצינור וגם המקום בעייתיים, אבל לא מגיעים לבדוק אותם." }),
  stationRun("hard", { recipe: [33, 22, 17, 19, 10], closed: ["מים"], taken: 3, plant: [3, 5] }, { trap: "צינור המים סגור, אבל המתכון נבדק לפניו." }),
  stationRun("hard", { recipe: [45, 15, -1, 20, 10], closed: ["דשן"], taken: 0, plant: [2, 2] }, { trap: "צינור הדשן סגור, אבל עוצרים עוד לפני שבודקים אותו." }),
  stationRun("hard", { recipe: [20, 5, 5, 5, 0], taken: 18, plant: [2, 4] }, { trap: "הסכום אמנם קטן מ־40, אבל אזהרה מופיעה רק כשהמערכת רצה." }),
  stationRun("hard", { recipe: [28, 0, 1, 0, 10], closed: ["דשן"], taken: 5, plant: [2, 3] }, { trap: "גם אחוז אחד של זרחן צריך את הצינור." }),
  stationRun("hard", { recipe: [24, 16, 0, 0, 0], closed: ["מגן"], taken: 11, plant: [2, 7] }, { trap: "חסר תא אחד בלבד, וזה מספיק כדי להיתקע." }),
  stationRun("hard", { recipe: [0, 12, 13, 10, 0], closed: ["מים", "מגן"], taken: 12, plant: [3, 4] }),
  stationRun("hard", { recipe: [18, 9, 7, 5, 0], closed: ["מגן"], taken: 0, plant: [4, 6] }, { trap: "השתיל ממלא את כל המשטח, וזה מותר." }),
  stationRun("hard", { recipe: [55, 0, 0, 0, 45], closed: ["דשן"], taken: 9, plant: [3, 5] }),
  stationRun("hard", { recipe: [33, 22, 17, 19, 9], taken: 8, plant: [4, 4] }),
  stationRun("hard", { recipe: [0, 0, 0, 0, 40], closed: ["מים", "דשן"], taken: 23, plant: [1, 1] }, { trap: "שני צינורות סגורים, אבל רק המגן נדרש כאן." }),
  stationRun("hard", { recipe: [26, 14, 18, 12, 0], closed: ["מגן"], taken: 3, plant: [3, 7] }),

  /* think backwards: from the panel to the station, and one action that fixes it */
  stationAsk("hard", "think", "המגן עוד לא נקבע. מה הערך הגדול ביותר שלו שלא ייתן שגיאה?", 25,
    [15, 20, 25, 30], "שאר הערכים מסתכמים ב־30 + 20 + 15 + 10 = 75, ועד 100 נשארו 25.",
    { station: { recipe: [30, 20, 15, 10, null], taken: 6, plant: [2, 3] } }),
  stationAsk("hard", "think", "המגן עוד לא נקבע. מה הערך הקטן ביותר שלו שימנע אזהרה?", 15,
    [10, 14, 15, 16], "שאר הערכים מסתכמים ב־10 + 5 + 5 + 5 = 25. כדי להגיע ל־40 חסרים 15, ובדיוק 40 כבר תקין.",
    { station: { recipe: [10, 5, 5, 5, null], taken: 6, plant: [2, 3] } }),
  stationAsk("hard", "think", "איזו פעולה אחת תספיק כדי שהלוח יציג „תקין”?", "להוריד את המגן ל־0",
    ["להוריד את המים ל־30", "לפתוח את צינור המגן", "להוריד את המגן ל־0", "לסדר את השתיל אחרת"],
    "יש כאן שתי תקלות: הסכום הוא 110, וצינור המגן סגור. כשהמגן יורד ל־0, הסכום הופך ל־100 והצינור הסגור כבר לא נדרש. פעולה אחת פותרת את שתיהן.",
    { station: { recipe: [40, 25, 20, 15, 10], closed: ["מגן"], taken: 8, plant: [3, 4] } }),
  stationAsk("hard", "think", "איזו פעולה אחת תספיק כדי שהלוח יציג „תקין”?", "לפתוח את צינור הדשן",
    ["להעלות את המים ל־40", "לפתוח את צינור הדשן", "לסדר את השתיל אחרת", "להוריד את המגן ל־0"],
    "הסכום הוא 60 ויש מקום. הבעיה היחידה היא שהמתכון דורש דשן, והצינור שלו סגור.",
    { station: { recipe: [20, 15, 10, 5, 10], closed: ["דשן"], taken: 15, plant: [3, 3] } }),
  stationAsk("hard", "think", "איזה צינור אפשר לסגור בלי לשנות את התוצאה?", "צינור המגן",
    ["צינור המים", "צינור הדשן", "צינור המגן", "אף אחד מהם"],
    "המתכון לא דורש מגן בכלל, ולכן הצינור שלו לא נבדק. מים ודשן נדרשים, וסגירה שלהם תגרום לתקיעה.",
    { station: { recipe: [35, 20, 10, 15, 0], taken: 10, plant: [2, 6] } }),
  stationAsk("hard", "think", "איזה צינור אפשר לסגור בלי לשנות את התוצאה?", "אף אחד מהם",
    ["צינור המים", "צינור הדשן", "צינור המגן", "אף אחד מהם"],
    "חנקן וזרחן הם 0, אבל האשלגן צריך גם הוא את צינור הדשן. לכן כל שלושת הצינורות נדרשים.",
    { station: { recipe: [45, 0, 0, 10, 15], taken: 10, plant: [2, 6] } }),
  stationAsk("hard", "think", "הלוח מציג „תקיעה”. מה בטוח נכון?", "המתכון חוקי",
    ["יש צינור סגור", "אין מספיק מקום", "המתכון חוקי", "הסכום קטן מ־40"],
    "לתקיעה מגיעים רק אחרי שהמתכון עבר את הבדיקה. הסיבה יכולה להיות צינור או מקום, ואי אפשר לדעת איזו מהן."),
  stationAsk("hard", "think", "הלוח מציג „אזהרה”. מה בטוח נכון?", "יש מספיק מקום לשתיל",
    ["יש מספיק מקום לשתיל", "כל הצינורות פתוחים", "השתיל לא נשתל", "אחד הערכים שלילי"],
    "אזהרה מופיעה רק אחרי שכל הבדיקות עברו, ולכן יש מקום. צינור יכול להיות סגור, אם המתכון לא צריך אותו."),
  stationAsk("hard", "think", "הלוח מציג „שגיאה”. מה אפשר לדעת על הצינורות?", "שום דבר, הם לא נבדקו",
    ["כולם פתוחים", "לפחות אחד סגור", "רק צינור הדשן סגור", "שום דבר, הם לא נבדקו"],
    "שגיאה עוצרת הכול כבר בבדיקת המתכון, אז לא יודעים כלום על הצינורות."),
  stationAsk("hard", "think", "צינור הדשן סגור, במתכון יש 55% מים, והלוח מציג „תקין”. מה הערך הגדול ביותר האפשרי של המגן?", 45,
    [30, 40, 45, 55], "הכול תקין למרות שצינור הדשן סגור, ולכן שלושת הדשנים הם 0. נשארים מים ומגן, ועד 100 חסרים 100 − 55 = 45."),
  stationAsk("hard", "think", "במתכון יש 62% אוויר. הצינורות פתוחים ויש מקום. מה יציג הלוח?", "אזהרה",
    STATION_STATES, "אם 62 הם אוויר, סכום המתכון הוא 100 − 62 = 38. זה פחות מ־40, ולכן מופיעה אזהרה."),
  stationAsk("hard", "think", "סכום המתכון הוא 19, ומכפילים פי 2 כל אחד מהערכים. הצינורות פתוחים ויש מקום. מה יציג הלוח?", "אזהרה",
    STATION_STATES, "הסכום החדש הוא 19 × 2 = 38. גם אחרי ההכפלה הוא קטן מ־40."),
  stationAsk("hard", "think", "כל חמשת הערכים במתכון שווים. מה הערך הקטן ביותר שלא ייתן אזהרה?", 8,
    [5, 8, 10, 20], "צריך להגיע לסכום של 40 לפחות, ולכן כל ערך הוא 40 ÷ 5 = 8."),
  stationAsk("hard", "think", "שתיל בגודל 2×6 נתקע כי חסר לו תא אחד. איזה סידור אחר יעזור?", "אף סידור לא יעזור",
    ["3×4", "4×3", "1×12", "אף סידור לא יעזור"],
    "בכל הסידורים האלה השתיל תופס 12 תאים. הסידור משתנה, והכמות לא."),
  stationAsk("hard", "think", "מתקנים רק את המים, והסכום יורד בדיוק ל־100. מה יציג הלוח עכשיו?", "תקיעה",
    STATION_STATES, "המתכון כבר חוקי, אבל עכשיו מגיעים לבדיקת הצינורות, ומתגלה שצינור הדשן סגור. תקלה אחת הסתירה תקלה שנייה.",
    { station: { recipe: [60, 20, 15, 15, 10], closed: ["דשן"], taken: 4, plant: [2, 5] } }),

  /* several plants, one after the other: the tray fills up */
  stationAsk("hard", "chain", "המשטח ריק וכל המתכונים תקינים. מגיעים לפי הסדר שתילים בגודל 3×4, 2×4, 2×3 ו־1×4. כמה מהם יישתלו?", 3,
    [1, 2, 3, 4], "הראשון והשני תופסים 12 + 8 = 20 תאים. לשלישי צריך 6 ונשארו רק 4, אז הוא נתקע ולא תופס מקום. הרביעי צריך 4, ונכנס בדיוק."),
  stationAsk("hard", "chain", "במשטח 14 תאים תפוסים וכל המתכונים תקינים. מגיעים לפי הסדר שתילים בגודל 2×3, 1×5 ו־2×2. כמה תאים יישארו פנויים?", 0,
    [0, 1, 4, 5], "פנויים 10 תאים. הראשון תופס 6 ונשארים 4. השני צריך 5 ונתקע. השלישי צריך 4, ואז לא נשאר אף תא."),
  stationAsk("hard", "chain", "המשטח ריק והצינורות פתוחים. מגיעים לפי הסדר: שתיל 3×4 עם סכום 35, שתיל 2×5 עם סכום 105, ושתיל 3×4 עם סכום 60. כמה תאים יהיו תפוסים בסוף?", 24,
    [10, 12, 22, 24], "הראשון מקבל אזהרה, ובכל זאת נשתל. השני מקבל שגיאה ולא נשתל. השלישי תקין, ולכן תפוסים 12 + 12 = 24 תאים."),
  stationAsk("hard", "chain", "המשטח ריק והצינורות פתוחים. מגיעים לפי הסדר: שתיל 4×4 עם סכום 70, שתיל 3×3 עם סכום 80, ושתיל 2×4 עם סכום 30. מה יציג הלוח בשתיל השלישי?", "אזהרה",
    STATION_STATES, "הראשון תופס 16 תאים ונשארים 8. השני צריך 9 ונתקע. לשלישי יש בדיוק 8 תאים, אבל הסכום שלו קטן מ־40, ולכן מופיעה אזהרה."),
  stationAsk("hard", "chain", "במשטח 5 תאים תפוסים וכל המתכונים תקינים. כמה שתילים בגודל 2×3 אפשר עוד לשתול?", 3,
    [2, 3, 4, 6], "פנויים 24 − 5 = 19 תאים. שלושה שתילים תופסים 18, ולרביעי נשאר רק תא אחד."),
  stationAsk("hard", "chain", "המשטח ריק וכל המתכונים תקינים. מגיעים לפי הסדר שלושה שתילים בגודל 2×4, ואחריהם שתיל בגודל 1×1. מי ייתקע ראשון?", "הרביעי",
    ["השני", "השלישי", "הרביעי", "אף אחד"], "שלושת הראשונים ממלאים בדיוק 24 תאים. לכן גם שתיל של תא אחד כבר לא נכנס."),
  stationAsk("hard", "chain", "המשטח ריק, רק צינור המגן סגור, וכל הסכומים הם 60. מגיעים לפי הסדר: שתיל 2×3 בלי מגן, שתיל 3×3 עם מגן, ושתיל 3×5 בלי מגן. כמה תאים יישארו פנויים?", 3,
    [0, 3, 9, 18], "השתיל השני דורש מגן ונתקע. הראשון והשלישי תופסים 6 + 15 = 21 תאים, ונשארים 3."),

  /* a note from the greenhouse */
  stationRun("hard", { recipe: [40, 25, 20, 10, 10], closed: ["מגן"], taken: 4, plant: [2, 3] }, { note: "order", trap: "גם הסכום גבוה מדי, אבל היום בודקים אותו רק בסוף." }),
  stationRun("hard", { recipe: [50, 25, 20, 10, 0], closed: ["מגן"], taken: 10, plant: [2, 5] }, { note: "order", trap: "צינור המגן סגור, אבל המתכון לא דורש מגן, אז ממשיכים עד לבדיקת המתכון." }),
  stationRun("hard", { recipe: [0, 20, 20, 10, 15], closed: ["מים"], taken: 6, plant: [2, 4] }, { note: "shield", trap: "המתכון בכלל לא דורש מים, אבל המגן צריך היום את הצינור שלהם." }),
  stationRun("hard", { recipe: [30, 20, 15, 12, 10], taken: 2, plant: [3, 4] }, { note: "air15" }),
  stationRun("hard", { recipe: [30, 20, 15, 10, 10], taken: 2, plant: [3, 4] }, { note: "air15", trap: "נשארים בדיוק 15% אוויר, וזה מספיק." }),
  stationRun("hard", { recipe: [20, 10, 10, 5, 0], closed: ["מגן"], taken: 11, plant: [1, 7] }, { note: "row" }),
  stationRun("hard", { recipe: [9, 9, 9, 9, 2], taken: 0, plant: [3, 4] }, { note: "double", trap: "השתיל ממלא היום את כל המשטח, וזה מותר." }),
  stationRun("hard", { recipe: [16, 10, 9, 8, 6], closed: ["דשן"], taken: 3, plant: [2, 3] }, { note: "warn50", trap: "הסכום קטן מ־50, אבל לאזהרה מגיעים רק כשכל הבדיקות עברו." }),
  stationRun("hard", { recipe: [40, 20, 15, 10, 5], taken: 12, plant: [2, 6] }, { note: "max90", trap: "בדיוק 90 עדיין מותר." }),
  stationRun("hard", { recipe: [30, 25, 20, 18, 10], taken: 0, plant: [2, 4] }, { note: "hour" }),
  stationRun("hard", { recipe: [25, 15, 10, 10, 5], taken: 13, plant: [3, 4] }, { note: "turn" }),
  stationRun("hard", { recipe: [22.5, 20, 20, 20, 18], taken: 5, plant: [2, 5] }, { note: "decimals", trap: "ערך לא שלם מותר היום, אבל הסכום עדיין מוגבל." }),
  stationRun("hard", { recipe: [10.5, 9.5, 8, 7, 4.5], taken: 5, plant: [2, 5] }, { note: "decimals" }),
  stationAsk("hard", "note", "המגן עוד לא נקבע. מה הערך הגדול ביותר שלו שלא ייתן שגיאה?", 20,
    [10, 20, 30, 40], "לפי הפתק, הסכום המותר הוא היום עד 90. שאר הערכים מסתכמים ב־30 + 20 + 10 + 10 = 70, ולכן נשארו 20.",
    { note: "max90", station: { recipe: [30, 20, 10, 10, null], taken: 6, plant: [2, 3] } }),
  stationAsk("hard", "note", "המשטח ריק וכל המתכונים תקינים. כמה שתילים בגודל 2×3 אפשר לשתול היום?", 3,
    [2, 3, 4, 6], "לפי הפתק, 6 תאים סגורים ונשארים 24 − 6 = 18. כל שתיל תופס 6 תאים, ולכן נכנסים 18 ÷ 6 = 3 שתילים.",
    { note: "row" }),
];

// Every round mixes the kinds, so no round is one question in ten versions.
const STATION_MIX = {
  easy: { run: 5, rule: 3, note: 2 },
  hard: { run: 3, think: 4, chain: 2, note: 3 },
};

// The two examples are a plain question and one with a note; in the round itself the notes
// arrive only in the second half, once the regular rules have settled.
function drawStationSession(level, draw) {
  const mix = STATION_MIX[level === "hard" ? "hard" : "easy"];
  const piles = {};
  Object.keys(mix).forEach((kind) => {
    piles[kind] = shuffleList(QUESTIONS.nabiya.filter((question) => question.kind === kind && question.level === (level === "hard" ? "hard" : "easy")));
  });
  const examples = draw.examples ? [piles.run.pop(), piles.note.pop()] : [];
  const picked = Object.keys(mix).flatMap((kind) => piles[kind].splice(0, mix[kind]));
  const test = shuffleList(picked).slice(0, draw.test);
  const plain = test.filter((question) => !question.note);
  const half = Math.ceil(test.length / 2);
  return { examples, test: [...plain.slice(0, half), ...shuffleList([...plain.slice(half), ...test.filter((question) => question.note)])] };
}
