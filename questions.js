const SECTIONS = [
  {
    id: "nabiya",
    title: "מערכת השקייה",
    blurb: "קריאת מסמך חוקים על תחנת מינון והשקיה, ואז שאלות לפי הכללים.",
    instruction: "המסמך הוא המקור. ארגנו בדף נתונים את החלקים, הגדלים והכללים, וענו רק לפיהם.",
    seconds: 480,
    hasManual: true,
  },
  {
    id: "numbers",
    title: "סדרות חשבוניות",
    blurb: "מצאו את המספר הבא בסדרה.",
    instruction: "החוקיות יכולה להיות משולבת. בדקו הפרשים, כפל, או שתי סדרות שזורות.",
  },
  {
    id: "shapes",
    title: "סדרות של צורות",
    blurb: "מצאו את הצורה הבאה לפי כמה חוקיות יחד.",
    instruction: "בדקו במקביל כמה חוקיות: סוג הצורה, סיבוב, מילוי, גודל ומספר הנקודות בפנים. המסיחים דומים מאוד.",
  },
  {
    id: "diagram",
    title: "הסקה מתרשים",
    blurb: "מסיקים מהתרשים מה כל צורה עושה למחרוזת.",
    instruction: "הסיקו מהתרשים מה כל צורה עושה, וענו לפי הסדר בשאלה.",
  },
  {
    id: "syntax",
    title: "תחביר",
    blurb: "מיקום אותיות, מילים וחודשים לפי הוראה מדויקת.",
    instruction: "קראו את ההוראה עד הסוף. שימו לב לתנאי, לכיוון הספירה ולמילה המדויקת ברשימה.",
  },
  {
    id: "pairs",
    title: "זיהוי צמדים",
    blurb: "שתי מחרוזות ארוכות. זהות או שונות.",
    instruction: "השוו את שתי המחרוזות לכל אורכן. אם יש הבדל בתו אחד, הן שונות.",
  },
  {
    id: "boxes",
    title: "תיבות",
    blurb: "מבנה תלת־ממדי. בכמה תיבות התיבה המסומנת בצבע אחר נוגעת.",
    instruction: "ספרו רק תיבות שחופפות פאה שלמה עם התיבה האדומה — מעל, מתחת, מימין, משמאל ומאחור. נגיעה בצלע או בפינה לא נספרת. תיבה מאחור נספרת כשהגג שלה צמוד לגג האדום באותו גובה. אין תיבות מוסתרות שמשפיעות על התשובה — רק מה שרואים.",
  },
];

const B = "#255f8f";
const W = "#ffffff";
const O = "#c45c26";

const QUESTIONS = {
  syntax: [
    {
      list: ["ירושלים", "חיפה", "נתניה", "אשקלון", "טבריה"],
      prompt: "אם במילה השנייה יש יותר אותיות מאשר במילה הרביעית, כתבו את האות השלישית מימין של המילה הראשונה. אחרת, כתבו את האות השנייה משמאל של המילה השלישית.",
      choices: ["י", "ר", "ה", "נ"],
      answer: "י",
      explain: "בחיפה יש 4 אותיות ובאשקלון 6, לכן בודקים את נתניה. משמאל: ה ואז י.",
    },
    {
      list: ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר"],
      prompt: "מהי האות השלישית משמאל של החודש השני, ואם אין כזו — האות האחרונה של החודש האחרון?",
      choices: ["ח", "ו", "ן", "ר"],
      answer: "ו",
      explain: "חשוון משמאל: ן, ו, ו. האות השלישית משמאל היא ו.",
    },
    {
      list: ["מחברת", "עיפרון", "מחק", "סרגל", "תיק", "צבע"],
      prompt: "מצאו את המילה עם מספר האותיות הגדול ביותר. מהי האות הרביעית מימין שלה?",
      choices: ["ע", "י", "פ", "ר"],
      answer: "ר",
      explain: "עיפרון היא הארוכה ביותר. מימין: ע, י, פ, ר.",
    },
    {
      list: ["אדום", "כחול", "ירוק", "צהוב", "סגול", "כתום"],
      prompt: "אם המילה הרביעית מתחילה באותו אות כמו המילה הראשונה, כתבו את האות האחרונה של המילה החמישית. אחרת, כתבו את האות השנייה מימין של המילה השישית.",
      choices: ["א", "ל", "כ", "ת"],
      answer: "ת",
      explain: "צהוב לא מתחיל ב־א, לכן בודקים את כתום. מימין: כ ואז ת.",
    },
    {
      list: ["ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"],
      prompt: "חברו את מספר האותיות של החודש השלישי ושל החודש החמישי. מהי ספרת האחדות של הסכום?",
      choices: ["5", "6", "7", "2"],
      answer: "7",
      explain: "בסיוון 5 אותיות ובאב 2, הסכום 7.",
    },
    {
      list: ["בוקר", "צהריים", "ערב", "לילה", "חצות"],
      prompt: "קחו את המילה שאחרי המילה עם הכי מעט אותיות. מהי האות השלישית מימין שלה?",
      choices: ["ל", "י", "ר", "ה"],
      answer: "י",
      explain: "המילה הקצרה היא ערב, והמילה שאחריה היא לילה. מימין: ל, י.",
    },
    {
      list: ["דלת", "חלון", "קיר", "גג", "מרפסת", "מסדרון"],
      prompt: "אם מספר האותיות במילה האחרונה זוגי, כתבו את האות הראשונה מימין של המילה שלפני האחרונה. אחרת, כתבו את האות האחרונה של המילה השלישית.",
      choices: ["מ", "ר", "ק", "ן"],
      answer: "מ",
      explain: "במסדרון 6 אותיות, מספר זוגי. המילה שלפני האחרונה היא מרפסת, והאות הראשונה מימין היא מ.",
    },
    {
      list: ["שני", "שלישי", "רביעי", "חמישי", "שישי"],
      prompt: "מהי האות שנמצאת מיד משמאל לאות האמצעית במילה הרביעית?",
      choices: ["ח", "מ", "י", "ש"],
      answer: "מ",
      explain: "חמישי: ח מ י ש י. האות האמצעית היא י, ומיד משמאלה נמצאת מ.",
    },
    {
      list: ["אוקטובר", "נובמבר", "דצמבר", "ינואר", "פברואר"],
      prompt: "אם בחודש השלישי יש יותר אותיות מאשר בראשון, כתבו את האות הרביעית משמאל של החודש השני. אחרת כתבו את האות הראשונה מימין של החודש הרביעי.",
      choices: ["מ", "ב", "ר", "י"],
      answer: "י",
      explain: "בדצמבר 5 אותיות ובאוקטובר 7, לכן התנאי לא מתקיים. האות הראשונה מימין של ינואר היא י.",
    },
    {
      list: ["ספר", "עיתון", "מגזין", "חוברת", "קטלוג"],
      prompt: "סדרו את המילים לפי מספר אותיות עולה ובחרו את האות השנייה מימין של המילה האמצעית בסדר החדש.",
      choices: ["ע", "י", "ח", "ו"],
      answer: "ו",
      explain: "הסדר: ספר, עיתון, חוברת, מגזין, קטלוג. האמצעית חוברת. מימין: ח ואז ו.",
    },
    {
      list: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
      prompt: "מהי האות השנייה מימין של היום האחרון ברשימה?",
      choices: ["ש", "ב", "ת", "י"],
      answer: "ב",
      explain: "היום האחרון הוא שבת. מימין: ש ואז ב.",
    },
    {
      list: ["תפוח", "בננה", "אגס", "תות", "אבטיח", "לימון"],
      prompt: "מצאו את המילה הארוכה ביותר. אם מספר האותיות שלה אי־זוגי, כתבו את האות האמצעית שלה. אחרת את האות האחרונה שלה.",
      choices: ["ב", "ט", "י", "ח"],
      answer: "ט",
      explain: "אבטיח היא הארוכה ביותר עם 5 אותיות. האות האמצעית היא ט.",
    },
    {
      list: ["כלב", "חתול", "ארנב", "סוס", "פרה", "כבשה"],
      prompt: "אם במילה השלישית יש מספר זוגי של אותיות, כתבו את האות השנייה משמאל של המילה החמישית. אחרת כתבו את האות הראשונה מימין של המילה השישית.",
      choices: ["פ", "ר", "כ", "ה"],
      answer: "ר",
      explain: "בארנב 4 אותיות. פרה משמאל: ה ואז ר.",
    },
    {
      list: ["שולחן", "כיסא", "ארון", "מדף", "מיטה", "ספה"],
      prompt: "חברו את מספר האותיות של המילה הראשונה ושל המילה הרביעית. מהי האות במקום מספר הסכום מימין במילה השנייה? אם אין, כתבו את האות האחרונה של המילה השלישית.",
      choices: ["כ", "י", "ס", "ן"],
      answer: "ן",
      explain: "שולחן=5, מדף=3, סכום=8. בכיסא אין אות שמינית מימין, לכן האות האחרונה של ארון: ן.",
    },
    {
      list: ["אביב", "קיץ", "סתיו", "חורף"],
      prompt: "מהי האות השנייה מימין של העונה השלישית?",
      choices: ["ס", "ת", "י", "ו"],
      answer: "ת",
      explain: "העונה השלישית היא סתיו. מימין: ס ואז ת.",
    },
    {
      list: ["פנס", "מנורה", "נר", "זרקור", "פנס רחוב"],
      prompt: "התעלמו מהמילה האחרונה. מבין הארבע הראשונות, בחרו את הארוכה ביותר וכתבו את האות השלישית מימין שלה.",
      choices: ["ז", "ר", "ק", "ו"],
      answer: "ק",
      explain: "זרקור היא הארוכה ביותר מבין הארבע. מימין: ז, ר, ק.",
    },
  ],

  pairs: [],

  numbers: [
    { seq: [3, 5, 9, 17, 33], choices: ["49", "57", "65", "66"], answer: "65", explain: "כל מספר הוא הקודם כפול 2, פחות 1." },
    { seq: [2, 3, 5, 9, 17], choices: ["25", "31", "33", "34"], answer: "33", explain: "מוסיפים 1, 2, 4, 8, ואז 16." },
    { seq: [1, 2, 6, 24, 120], choices: ["240", "360", "600", "720"], answer: "720", explain: "כופלים ב־2, אחר כך ב־3, ב־4, ב־5, ואז ב־6." },
    { seq: [2, 10, 4, 12, 6, 14], choices: ["8", "16", "7", "18"], answer: "8", explain: "שתי סדרות שזורות: 2, 4, 6, 8 וגם 10, 12, 14." },
    { seq: [81, 64, 49, 36], choices: ["25", "24", "30", "16"], answer: "25", explain: "ריבועים של 9, 8, 7, 6, ואז 5." },
    { seq: [4, 7, 13, 25, 49], choices: ["73", "85", "97", "98"], answer: "97", explain: "כל מספר הוא הקודם כפול 2, פחות 1." },
    { seq: [5, 6, 8, 11, 15], choices: ["18", "19", "20", "21"], answer: "20", explain: "ההפרשים גדלים: 1, 2, 3, 4, ואז 5." },
    { seq: [100, 96, 88, 76, 60], choices: ["44", "40", "48", "36"], answer: "40", explain: "מחסירים 4, 8, 12, 16, ואז 20." },
    { seq: [7, 10, 16, 28, 52], choices: ["90", "100", "98", "104"], answer: "100", explain: "כל מספר הוא הקודם כפול 2, פחות 4." },
    { seq: [1, 4, 10, 22, 46], choices: ["92", "94", "90", "88"], answer: "94", explain: "כל מספר הוא הקודם כפול 2, ועוד 2." },
    { seq: [3, 4, 7, 11, 18, 29], choices: ["46", "47", "48", "45"], answer: "47", explain: "כל מספר הוא סכום שני הקודמים." },
    { seq: [8, 6, 9, 5, 10, 4], choices: ["11", "12", "3", "7"], answer: "11", explain: "שתי סדרות שזורות: 8, 9, 10, 11 וגם 6, 5, 4." },
    { seq: [64, 32, 16, 8], choices: ["2", "4", "6", "1"], answer: "4", explain: "מחלקים ב־2 בכל פעם." },
    { seq: [2, 6, 12, 20, 30], choices: ["40", "42", "44", "36"], answer: "42", explain: "ההפרשים: 4, 6, 8, 10, ואז 12." },
    { seq: [5, 15, 10, 30, 15, 45], choices: ["20", "25", "30", "60"], answer: "20", explain: "שתי סדרות שזורות: 5, 10, 15, 20 וגם 15, 30, 45." },
    { seq: [9, 16, 25, 36], choices: ["45", "49", "48", "64"], answer: "49", explain: "ריבועים של 3, 4, 5, 6, ואז 7." },
    { seq: [1, 2, 2, 4, 8, 32], choices: ["64", "128", "256", "16"], answer: "256", explain: "כל מספר הוא מכפלת שני הקודמים." },
    { seq: [50, 45, 39, 32, 24], choices: ["15", "16", "14", "17"], answer: "15", explain: "מחסירים 5, 6, 7, 8, ואז 9." },
  ],

  shapes: [
    {
      sequence: [
        { kind: "square", fill: B, rotate: 0, dots: 1 },
        { kind: "square", fill: W, rotate: 45, dots: 1 },
        { kind: "square", fill: B, rotate: 90, dots: 2 },
        { kind: "square", fill: W, rotate: 135, dots: 2 },
        { kind: "square", fill: B, rotate: 180, dots: 3 },
      ],
      choices: [
        { kind: "square", fill: W, rotate: 225, dots: 3 },
        { kind: "square", fill: W, rotate: 225, dots: 2 },
        { kind: "square", fill: B, rotate: 225, dots: 3 },
        { kind: "square", fill: W, rotate: 180, dots: 3 },
      ],
      answer: 0,
      explain: "סיבוב +45 בכל צעד, מילוי מתחלף, ומספר הנקודות עולה כל שני צעדים. הבא: ריק, 225°, שלוש נקודות.",
    },
    {
      sequence: [
        { kind: "triangle", fill: B, rotate: 0, dots: 0 },
        { kind: "square", fill: W, rotate: 0, dots: 1 },
        { kind: "pentagon", fill: B, rotate: 0, dots: 0 },
        { kind: "hexagon", fill: W, rotate: 0, dots: 1 },
        { kind: "triangle", fill: B, rotate: 0, dots: 0 },
      ],
      choices: [
        { kind: "square", fill: W, rotate: 0, dots: 1 },
        { kind: "square", fill: B, rotate: 0, dots: 1 },
        { kind: "triangle", fill: W, rotate: 0, dots: 1 },
        { kind: "hexagon", fill: W, rotate: 0, dots: 0 },
      ],
      answer: 0,
      explain: "מחזור צורות של ארבע, ונקודה רק בצורות הזוגיות. אחרי משולש מלא חוזר ריבוע ריק עם נקודה.",
    },
    {
      sequence: [
        { kind: "circle", fill: B, size: 26, dots: 0 },
        { kind: "circle", fill: B, size: 32, dots: 1 },
        { kind: "circle", fill: O, size: 38, dots: 1 },
        { kind: "circle", fill: O, size: 44, dots: 2 },
        { kind: "circle", fill: B, size: 50, dots: 2 },
      ],
      choices: [
        { kind: "circle", fill: B, size: 56, dots: 3 },
        { kind: "circle", fill: O, size: 56, dots: 3 },
        { kind: "circle", fill: B, size: 56, dots: 2 },
        { kind: "circle", fill: B, size: 50, dots: 3 },
      ],
      answer: 0,
      explain: "הגודל עולה תמיד. הצבע מתחלף כל שני צעדים. מספר הנקודות עולה כל שני צעדים. הבא: כחול גדול יותר עם 3 נקודות.",
    },
    {
      sequence: [
        { kind: "arrow", rotate: 0, dots: 0 },
        { kind: "arrow", rotate: 90, dots: 1 },
        { kind: "arrow", rotate: 180, dots: 0 },
        { kind: "arrow", rotate: 270, dots: 1 },
        { kind: "arrow", rotate: 0, dots: 0 },
      ],
      choices: [
        { kind: "arrow", rotate: 90, dots: 1 },
        { kind: "arrow", rotate: 90, dots: 0 },
        { kind: "arrow", rotate: 45, dots: 1 },
        { kind: "arrow", rotate: 180, dots: 1 },
      ],
      answer: 0,
      explain: "החץ מסתובב ב־90°. נקודה מופיעה רק בזוויות 90 ו־270. הבא שוב 90° עם נקודה.",
    },
    {
      sequence: [
        { kind: "triangle", fill: O, rotate: 0, size: 34, dots: 1 },
        { kind: "triangle", fill: B, rotate: 180, size: 40, dots: 2 },
        { kind: "triangle", fill: O, rotate: 0, size: 46, dots: 1 },
        { kind: "triangle", fill: B, rotate: 180, size: 52, dots: 2 },
      ],
      choices: [
        { kind: "triangle", fill: O, rotate: 0, size: 58, dots: 1 },
        { kind: "triangle", fill: O, rotate: 0, size: 58, dots: 2 },
        { kind: "triangle", fill: B, rotate: 0, size: 58, dots: 1 },
        { kind: "triangle", fill: O, rotate: 180, size: 58, dots: 1 },
      ],
      answer: 0,
      explain: "צבע, כיוון ומספר נקודות מתחלפים יחד. הגודל עולה. הבא: כתום למעלה, גדול יותר, נקודה אחת.",
    },
    {
      sequence: [
        { kind: "hexagon", fill: W, size: 52, dots: 3 },
        { kind: "hexagon", fill: B, size: 46, dots: 2 },
        { kind: "hexagon", fill: W, size: 40, dots: 3 },
        { kind: "hexagon", fill: B, size: 34, dots: 2 },
        { kind: "hexagon", fill: W, size: 28, dots: 3 },
      ],
      choices: [
        { kind: "hexagon", fill: B, size: 22, dots: 2 },
        { kind: "hexagon", fill: B, size: 22, dots: 3 },
        { kind: "hexagon", fill: W, size: 22, dots: 2 },
        { kind: "hexagon", fill: B, size: 28, dots: 2 },
      ],
      answer: 0,
      explain: "המשושה קטן בכל צעד. המילוי מתחלף. מספר הנקודות מתחלף בין 3 ל־2. הבא: מלא, קטן יותר, 2 נקודות.",
    },
    {
      sequence: [
        { kind: "square", fill: B, rotate: 0, dots: 0 },
        { kind: "circle", fill: B, rotate: 0, dots: 1 },
        { kind: "square", fill: O, rotate: 45, dots: 0 },
        { kind: "circle", fill: O, rotate: 0, dots: 1 },
        { kind: "square", fill: B, rotate: 90, dots: 0 },
      ],
      choices: [
        { kind: "circle", fill: B, rotate: 0, dots: 1 },
        { kind: "circle", fill: B, rotate: 0, dots: 0 },
        { kind: "square", fill: B, rotate: 0, dots: 1 },
        { kind: "circle", fill: O, rotate: 0, dots: 1 },
      ],
      answer: 0,
      explain: "ריבוע ועיגול מתחלפים. הצבע מתחלף כל שני צעדים. ריבוע מסתובב ב־45 בכל הופעה. לעיגול תמיד נקודה. הבא: עיגול כחול עם נקודה.",
    },
    {
      sequence: [
        { kind: "pentagon", fill: B, size: 30, dots: 1 },
        { kind: "pentagon", fill: W, size: 36, dots: 1 },
        { kind: "pentagon", fill: B, size: 42, dots: 2 },
        { kind: "pentagon", fill: W, size: 48, dots: 2 },
      ],
      choices: [
        { kind: "pentagon", fill: B, size: 54, dots: 3 },
        { kind: "pentagon", fill: B, size: 54, dots: 2 },
        { kind: "pentagon", fill: W, size: 54, dots: 3 },
        { kind: "hexagon", fill: B, size: 54, dots: 3 },
      ],
      answer: 0,
      explain: "הגודל עולה, המילוי מתחלף, ומספר הנקודות עולה כל שני צעדים. הבא מלא עם 3 נקודות.",
    },
    {
      sequence: [
        { kind: "triangle", fill: W, rotate: 0, dots: 2 },
        { kind: "triangle", fill: W, rotate: 90, dots: 1 },
        { kind: "triangle", fill: W, rotate: 180, dots: 2 },
        { kind: "triangle", fill: W, rotate: 270, dots: 1 },
      ],
      choices: [
        { kind: "triangle", fill: W, rotate: 0, dots: 2 },
        { kind: "triangle", fill: W, rotate: 0, dots: 1 },
        { kind: "triangle", fill: B, rotate: 0, dots: 2 },
        { kind: "triangle", fill: W, rotate: 90, dots: 2 },
      ],
      answer: 0,
      explain: "סיבוב +90. מספר הנקודות מתחלף בין 2 ל־1. הבא שוב למעלה עם 2 נקודות.",
    },
    {
      sequence: [
        { kind: "square", fill: B, size: 28, dots: 0 },
        { kind: "square", fill: B, size: 34, dots: 1 },
        { kind: "square", fill: B, size: 40, dots: 0 },
        { kind: "square", fill: B, size: 46, dots: 1 },
        { kind: "square", fill: B, size: 52, dots: 0 },
      ],
      choices: [
        { kind: "square", fill: B, size: 58, dots: 1 },
        { kind: "square", fill: B, size: 58, dots: 0 },
        { kind: "square", fill: W, size: 58, dots: 1 },
        { kind: "square", fill: B, size: 52, dots: 1 },
      ],
      answer: 0,
      explain: "הריבוע גדל תמיד. נקודה מופיעה רק במקומות הזוגיים. הבא גדול יותר עם נקודה.",
    },
    {
      sequence: [
        { kind: "circle", fill: O, dots: 0 },
        { kind: "square", fill: O, dots: 0 },
        { kind: "circle", fill: B, dots: 1 },
        { kind: "square", fill: B, dots: 1 },
        { kind: "circle", fill: O, dots: 2 },
      ],
      choices: [
        { kind: "square", fill: O, dots: 2 },
        { kind: "square", fill: B, dots: 2 },
        { kind: "circle", fill: O, dots: 2 },
        { kind: "square", fill: O, dots: 1 },
      ],
      answer: 0,
      explain: "עיגול ואז ריבוע באותו צבע ומספר נקודות, ואז עולים בנקודה ומתחלפים בצבע. הבא ריבוע כתום עם 2 נקודות.",
    },
    {
      sequence: [
        { kind: "arrow", rotate: 45, dots: 1 },
        { kind: "arrow", rotate: 135, dots: 2 },
        { kind: "arrow", rotate: 225, dots: 1 },
        { kind: "arrow", rotate: 315, dots: 2 },
      ],
      choices: [
        { kind: "arrow", rotate: 45, dots: 1 },
        { kind: "arrow", rotate: 45, dots: 2 },
        { kind: "arrow", rotate: 0, dots: 1 },
        { kind: "arrow", rotate: 90, dots: 1 },
      ],
      answer: 0,
      explain: "סיבוב +90 מאלכסון לאלכסון. מספר הנקודות מתחלף. הבא שוב 45° עם נקודה אחת.",
    },
    {
      sequence: [
        { kind: "hexagon", fill: B, dots: 1 },
        { kind: "pentagon", fill: B, dots: 2 },
        { kind: "square", fill: B, dots: 3 },
        { kind: "triangle", fill: B, dots: 4 },
      ],
      choices: [
        { kind: "circle", fill: B, dots: 5 },
        { kind: "circle", fill: B, dots: 4 },
        { kind: "triangle", fill: B, dots: 5 },
        { kind: "circle", fill: W, dots: 5 },
      ],
      answer: 0,
      explain: "מספר הצלעות יורד ב־1, ומספר הנקודות עולה ב־1. אחרי משולש מגיע עיגול עם 5 נקודות.",
    },
    {
      sequence: [
        { kind: "square", fill: W, rotate: 0, size: 48, dots: 2 },
        { kind: "square", fill: W, rotate: 0, size: 42, dots: 1 },
        { kind: "square", fill: W, rotate: 45, size: 48, dots: 2 },
        { kind: "square", fill: W, rotate: 45, size: 42, dots: 1 },
        { kind: "square", fill: W, rotate: 90, size: 48, dots: 2 },
      ],
      choices: [
        { kind: "square", fill: W, rotate: 90, size: 42, dots: 1 },
        { kind: "square", fill: W, rotate: 90, size: 42, dots: 2 },
        { kind: "square", fill: W, rotate: 135, size: 42, dots: 1 },
        { kind: "square", fill: B, rotate: 90, size: 42, dots: 1 },
      ],
      answer: 0,
      explain: "זוגות: גדול עם 2 נקודות ואז קטן עם נקודה אחת באותה זווית. הזווית עולה ב־45 כל זוג. הבא קטן ב־90° עם נקודה אחת.",
    },
  ],

  boxes: [
    // Red only at z=1. Contacts: +x/+y/-z. No behind, no diagonals, no tall stacks (z>=2)
    // that put a blue under a side-neighbor and look like a hidden shared face.
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת מימין ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת משמאל ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [2, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "easy",
      explain: "נוגעת משמאל ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת מימין ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת משמאל ומלמטה — 2.",
    },
  ],

  diagram: [
    {
      diagram: "simple",
      prompt: [{ text: "PQRS" }, { token: "circle" }, { text: "?" }],
      choices: ["PQRS", "QRS", "PQR", "SRQP"],
      answer: "QRS",
      explain: "העיגול מוריד את האות הראשונה.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "ABCD" }, { token: "square" }, { text: "?" }],
      choices: ["ABCD", "DCBA", "BCD", "ABDC"],
      answer: "DCBA",
      explain: "הריבוע הופך את סדר האותיות.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "WXYZ" }, { token: "circle" }, { token: "square" }, { text: "?" }],
      choices: ["WXYZ", "ZYXW", "ZYX", "XYZ"],
      answer: "ZYX",
      explain: "עיגול מוריד אות ראשונה, ריבוע הופך סדר.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "KLMN" }, { text: "?" }, { text: "NML" }],
      choices: ["עיגול → ריבוע", "ריבוע → עיגול", "ריבוע", "אף תשובה לא נכונה"],
      answer: "עיגול → ריבוע",
      explain: "עיגול → LMN, ריבוע → NML.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "ABCDE" }, { token: "square" }, { text: "?" }],
      choices: ["ABCDE", "BCDEA", "EABCD", "EDCBA"],
      answer: "BCDEA",
      explain: "הריבוע מעביר את האות הראשונה לסוף.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "WXYZ" }, { token: "circle" }, { token: "triangle" }, { text: "?" }],
      choices: ["WXYZ", "ZYX", "XYZ", "ZYXW"],
      answer: "ZYX",
      explain: "עיגול מוריד אות ראשונה, משולש הופך סדר.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "KLM" }, { token: "diamond" }, { text: "?" }],
      choices: ["KKLM", "KLMM", "KLM", "אף תשובה לא נכונה"],
      answer: "KLMM",
      explain: "המעוין משכפל את האות האחרונה.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "PQRS" }, { text: "?" }, { text: "QRSQ" }],
      choices: ["ריבוע → מעוין", "עיגול", "משולש", "אף תשובה לא נכונה"],
      answer: "אף תשובה לא נכונה",
      explain: "אף מסלול מהאפשרויות לא נותן QRSQ.",
    },
    {
      diagram: "up",
      prompt: [{ text: "ABCD" }, { token: "triangle" }, { text: "?" }],
      choices: ["ABCD", "DCBA", "BCDA", "DABC"],
      answer: "DCBA",
      explain: "המשולש הופך את סדר האותיות.",
    },
    {
      diagram: "up",
      prompt: [{ text: "MNOP" }, { token: "circle" }, { text: "?" }],
      choices: ["MNOP", "PNOL", "PNMO", "MNPO"],
      answer: "PNOL",
      explain: "העיגול מחליף בין האות הראשונה לאות האחרונה.",
    },
    {
      diagram: "up",
      prompt: [{ text: "YX" }, { token: "triangle" }, { token: "circle" }, { text: "?" }],
      choices: ["YX", "XY", "X", "Y"],
      answer: "YX",
      explain: "משולש הופך ל־XY, עיגול מחליף קצוות ומחזיר YX.",
    },
    {
      diagram: "up",
      prompt: [{ text: "KLMN" }, { text: "?" }, { text: "NLKM" }],
      choices: ["עיגול", "משולש", "משולש → עיגול", "אף תשובה לא נכונה"],
      answer: "אף תשובה לא נכונה",
      explain: "אף אפשרות לא נותנת NLKM.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "RSTU" }, { token: "square" }, { token: "circle" }, { text: "?" }],
      choices: ["UTSR", "TSR", "SRUT", "אף תשובה לא נכונה"],
      answer: "TSR",
      explain: "ריבוע הופך ל־UTSR, עיגול מוריד אות ראשונה ונשאר TSR.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "FGHI" }, { token: "diamond" }, { text: "?" }],
      choices: ["FGHI", "FGHII", "FFGHI", "אף תשובה לא נכונה"],
      answer: "FGHII",
      explain: "המעוין משכפל את האות האחרונה.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "ABCD" }, { token: "circle" }, { text: "?" }],
      choices: ["BCD", "ABC", "DCBA", "ABDC"],
      answer: "BCD",
      explain: "העיגול מוריד את האות הראשונה.",
    },
    {
      diagram: "branch",
      prompt: [{ text: "LMNO" }, { token: "triangle" }, { text: "?" }],
      choices: ["ONML", "MNOL", "LMNO", "אף תשובה לא נכונה"],
      answer: "ONML",
      explain: "המשולש הופך את סדר האותיות.",
    },
    {
      diagram: "up",
      prompt: [{ text: "STUV" }, { token: "circle" }, { token: "triangle" }, { text: "?" }],
      choices: ["VUTS", "SUTV", "UTSV", "אף תשובה לא נכונה"],
      answer: "SUTV",
      explain: "העיגול מחליף קצוות: STUV הופך ל־VTUS. המשולש הופך את הסדר ל־SUTV.",
    },
  ],

  nabiya: [
    {
      prompt: "מתכון: מים 20, חנקן 20, זרחן 20, אשלגן 20, מגן 20. האם הקלט תקין?",
      choices: ["כן", "לא", "רק אם המשטח ריק", "רק במצב דחוף"],
      answer: "כן",
      explain: "כל הערכים ≥ 0 והסכום 100 ≤ 100 — קלט תקין.",
    },
    {
      prompt: "מתכון: מים 30, חנקן 25, זרחן 25, אשלגן 15, מגן 10. מה יוצג בלוח?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "30+25+25+15+10 = 105 > 100 → שגיאה.",
    },
    {
      prompt: "מתכון: מים 10, חנקן 10, זרחן 5, אשלגן 5, מגן 5. כל הצינורות פתוחים. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "אזהרה",
      explain: "סכום 35 < 40 → אזהרה, אבל המערכת עדיין מריצה.",
    },
    {
      prompt: "מתכון עם סכום 80, כל הצינורות פתוחים. כמה אחוזי אוויר יש במתכון?",
      choices: ["0", "20", "80", "100"],
      answer: "20",
      explain: "100 − 80 = 20% אוויר.",
    },
    {
      prompt: "המתכון דורש מגן 15, אבל צינור מגן סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקיעה",
      explain: "רכיב נדרש > 0 וצינור סגור → תקיעה.",
    },
    {
      prompt: "מים 0, חנקן 40, זרחן 30, אשלגן 20, מגן 10. צינור מים סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "מים = 0, אז סגירת צינור מים לא גורמת לתקיעה. סכום 100 → תקין.",
    },
    {
      prompt: "ערך אחד במתכון הוא 12.5. שאר הערכים שלמים והסכום 90. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "ערכים חייבים להיות מספרים שלמים.",
    },
    {
      prompt: "שתיל תופס 8 תאים. במשטח פנויים 6 תאים. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקיעה",
      explain: "אין מספיק תאים פנויים → תקיעה.",
    },
    {
      prompt: "שתיל מסודר כ־2×4 תאים. משנים ל־4×2 תאים. מה קורה לערכי המתכון?",
      choices: ["הם משתנים ביחס החדש", "הם נשארים זהים", "הם מתאפסים", "רק המגן משתנה"],
      answer: "הם נשארים זהים",
      explain: "יחס הבלוקים משפיע על סידור במשטח, לא על ערכי המתכון במעבד.",
    },
    {
      prompt: "שתיל מסודר כ־2×4. משנים ל־4×2. כמה תאים הוא תופס אחרי השינוי?",
      choices: ["4", "6", "8", "16"],
      answer: "8",
      explain: "2×4 = 8 וגם 4×2 = 8 — מספר התאים לא משתנה.",
    },
    {
      prompt: "משטח 4×6, 10 תאים תפוסים, שתיל חדש תופס 12 תאים. המתכון תקין והצינורות פתוחים. מה יקרה?",
      choices: ["המערכת תרוץ", "תקיעה בגלל מקום", "שגיאה", "אזהרה"],
      answer: "המערכת תרוץ",
      explain: "24 − 10 = 14 פנויים, ו־12 ≤ 14 → יש מקום.",
    },
    {
      prompt: "משטח 4×6, 14 תאים תפוסים, שתיל חדש תופס 12 תאים. מה יקרה?",
      choices: ["המערכת תרוץ", "תקיעה בגלל מקום", "שגיאה בגלל המתכון", "אזהרה בלבד"],
      answer: "תקיעה בגלל מקום",
      explain: "24 − 14 = 10 פנויים, ו־12 > 10 → תקיעה.",
    },
    {
      prompt: "מים −5, חנקן 30, זרחן 30, אשלגן 30, מגן 15. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "ערך שלילי אסור → שגיאה.",
    },
    {
      prompt: "סכום המתכון 55, כל הצינורות פתוחים, ויש מקום במשטח. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "55 ≥ 40 ו־≤ 100 → תקין (לא אזהרה).",
    },
    {
      prompt: "לפי המפרט, מה בודקים קודם כשמגיע מתכון?",
      choices: ["מקום במשטח", "תקינות המתכון", "מצב הצינורות", "צבע האזהרה"],
      answer: "תקינות המתכון",
      explain: "סדר הבדיקה: תקינות מתכון → צינורות → מקום במשטח.",
    },
    {
      prompt: "מתכון לא תקין (סכום 110) וגם אין מקום במשטח. מה יוצג?",
      choices: ["תקיעה", "שגיאה", "אזהרה", "תקין"],
      answer: "שגיאה",
      explain: "בדיקת המתכון קודמת — נעצרים בשגיאה ולא מגיעים לתקיעת מקום.",
    },
    {
      prompt: "כמה תאים יש במשטח שתילה לפי המפרט הבסיסי?",
      choices: ["12", "18", "24", "36"],
      answer: "24",
      explain: "משטח 4×6 = 24 תאים.",
    },
    {
      prompt: "איזה צינור מזין את רכיב המגן?",
      choices: ["צינור מים", "צינור דשן", "צינור מגן", "אף צינור — המעבד מייצר מגן"],
      answer: "צינור מגן",
      explain: "יש שלושה צינורות: מים, דשן, מגן. המגן מגיע מצינור המגן.",
    },
    {
      prompt: "חנקן, זרחן ואשלגן מגיעים מאיזה צינור?",
      choices: ["צינור מים", "צינור דשן", "צינור מגן", "כל אחד מצינור נפרד"],
      answer: "צינור דשן",
      explain: "שלושת הדשנים עוברים בצינור הדשן המשותף; המעבד מפריד לפי המתכון.",
    },
    {
      prompt: "שתיל היה 3×3. שינו ל־1×9. האם גודל השתיל במשטח (מספר תאים) השתנה?",
      choices: ["כן, קטן יותר", "כן, גדול יותר", "לא", "רק אם המתכון משתנה"],
      answer: "לא",
      explain: "3×3 = 9 ו־1×9 = 9 — אותו מספר תאים.",
    },
    {
      prompt: "מה תפקיד לוח החיווי?",
      choices: ["לערבב את המתכון", "להציג מצב הריצה", "לספור תאים פנויים בלבד", "לפתוח צינורות"],
      answer: "להציג מצב הריצה",
      explain: "הלוח מציג תקין / אזהרה / שגיאה / תקיעה לפי תוצאת הבדיקות.",
    },
    {
      prompt: "מים 40, חנקן 0, זרחן 0, אשלגן 0, מגן 0. צינור דשן סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "אין דשן נדרש (הכול 0) ולכן סגירת צינור דשן לא תוקעת. סכום 40 אינו קטן מ־40 → תקין.",
    },
    {
      prompt: "מים 25, חנקן 25, זרחן 25, אשלגן 25, מגן 0. סכום = 100. האם יש אוויר במתכון?",
      choices: ["כן, 25%", "כן, 0% זה אוויר", "לא", "רק אם צינור מגן סגור"],
      answer: "לא",
      explain: "סכום 100 → אין אחוזי אוויר.",
    },
    {
      prompt: "לפי המפרט, שינוי יחס הבלוקים של השתיל משפיע על:",
      choices: ["ערכי המתכון בלבד", "סידור התאים במשטח בלבד", "גם מתכון וגם מקום", "רק על לוח החיווי"],
      answer: "סידור התאים במשטח בלבד",
      explain: "המעבד קובע מתכון בנפרד; יחס הבלוקים רק מסדר איך התאים נתפסים.",
    },
    {
      prompt: "מתכון תקין עם סכום 38, צינורות פתוחים, יש מקום. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "אזהרה",
      explain: "סכום < 40 → אזהרה, והמערכת עדיין רצה.",
    },
    {
      prompt: "מים 22, חנקן 22, זרחן 22, אשלגן 22, מגן 11. מה הסכום ומה הסטטוס אם הצינורות פתוחים ויש מקום?",
      choices: ["99 — תקין", "99 — אזהרה", "100 — תקין", "101 — שגיאה"],
      answer: "99 — תקין",
      explain: "22×4+11=99, בין 40 ל־100 → תקין, ואוויר 1%.",
    },
    {
      prompt: "מים 15, חנקן 15, זרחן 5, אשלגן 5, מגן 0. צינור מגן סגור ויש מקום. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "מגן=0 ולכן סגירת צינור מגן לא תוקעת. סכום 40 → תקין.",
    },
  ],
};

const LEVELS = [
  { id: "easy", title: "רמה 1", bars: 1 },
  { id: "hard", title: "רמה 2", bars: 2 },
];

const DRAW = {
  easy: { examples: 2, test: 10 },
  hard: { examples: 2, test: 12 },
  exam: { examples: 0, test: 10 },
};

const EXAM_SECONDS = {
  syntax: 90,
  pairs: 75,
  numbers: 90,
  shapes: 100,
  boxes: 100,
  diagram: 100,
  nabiya: 360,
};

function expandQuestionBanks() {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const digits = "23456789";
  const mixed = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const hebrew = "אבגדהוזחטיכלמנסעפצקרשת";

  function randFrom(pool, len, seed) {
    let out = "";
    let x = seed;
    for (let i = 0; i < len; i += 1) {
      x = (x * 1664525 + 1013904223) >>> 0;
      out += pool[(x >>> 16) % pool.length];
    }
    return out;
  }

  function mutateOne(text, pool, seed) {
    const chars = text.split("");
    const idx = seed % chars.length;
    const current = chars[idx];
    const pos = pool.indexOf(current);
    chars[idx] = pool[(pos >= 0 ? pos + 1 : seed) % pool.length];
    return chars.join("");
  }

  function alternatingMixed(len, seed, startDigit) {
    let out = "";
    let x = seed;
    for (let i = 0; i < len; i += 1) {
      x = (x * 1664525 + 1013904223) >>> 0;
      const useDigit = startDigit ? i % 2 === 0 : i % 2 === 1;
      out += useDigit ? digits[(x >>> 16) % digits.length] : letters[(x >>> 16) % letters.length];
    }
    return out;
  }

  // pairs: level 1 = exactly 8 chars, level 2 = 10–12 chars.
  function hebrewMixed(len, seed) {
    let out = "";
    let x = seed;
    for (let j = 0; j < len; j += 1) {
      x = (x * 1664525 + 1013904223) >>> 0;
      out += j % 3 === 2 ? digits[(x >>> 16) % digits.length] : hebrew[(x >>> 16) % hebrew.length];
    }
    return out;
  }
  const pairKinds = [
    { make: (len, seed) => randFrom(letters, len, seed), pool: letters, same: "כל התווים זהים.", diff: "יש הבדל בתו אחד." },
    { make: (len, seed) => alternatingMixed(len, seed, seed % 2 === 0), pool: mixed, same: "אותיות ומספרים זהים לכל האורך.", diff: "יש הבדל בתו אחד (אות או ספרה)." },
    { make: (len, seed) => randFrom(mixed, len, seed), pool: mixed, same: "המחרוזות זהות.", diff: "יש הבדל בתו אחד." },
    { make: (len, seed) => hebrewMixed(len, seed), pool: hebrew + digits, same: "עברית ומספרים זהים.", diff: "יש הבדל בתו אחד." },
    { make: (len, seed) => randFrom("0123456789", len, seed), pool: "0123456789", same: "כל הספרות זהות.", diff: "יש הבדל בספרה אחת." },
    { make: (len, seed) => randFrom("0123456789", len, seed + 7), pool: "0123456789", same: "כל הספרות זהות.", diff: "יש הבדל בספרה אחת." },
  ];
  ["easy", "hard"].forEach((level, levelIndex) => {
    for (let i = 0; i < 72; i += 1) {
      const kind = pairKinds[i % pairKinds.length];
      const len = level === "easy" ? 8 : 10 + ((i + Math.floor(i / pairKinds.length)) % 3);
      const seed = 2000 + levelIndex * 50000 + i * 37;
      const left = kind.make(len, seed);
      const identical = Math.floor(i / pairKinds.length) % 2 === 0;
      let right = left;
      if (!identical) {
        // Spread the changed position across the whole string.
        const spot = (Math.imul(i + 1, 2654435761) >>> 0) >>> 8;
        right = mutateOne(left, kind.pool, spot + levelIndex * 5);
        if (right === left) continue;
      }
      QUESTIONS.pairs.push({
        left,
        right,
        level,
        answer: identical ? "זהה" : "שונה",
        explain: identical ? kind.same : kind.diff,
      });
    }
  });

  const extraNumbers = [
    { seq: [2, 4, 8, 16, 32], choices: ["48", "64", "60", "96"], answer: "64", explain: "כופלים ב־2." },
    { seq: [10, 20, 18, 36, 34], choices: ["68", "66", "70", "64"], answer: "68", explain: "כפול 2, פחות 2, חוזר." },
    { seq: [1, 1, 2, 3, 5, 8], choices: ["11", "12", "13", "14"], answer: "13", explain: "פיבונאצ׳י." },
    { seq: [90, 80, 71, 63, 56], choices: ["50", "49", "48", "51"], answer: "50", explain: "מחסירים 10, 9, 8, 7, ואז 6." },
    { seq: [3, 9, 27, 81], choices: ["162", "243", "324", "108"], answer: "243", explain: "כופלים ב־3." },
    { seq: [4, 5, 9, 14, 23], choices: ["37", "36", "38", "35"], answer: "37", explain: "סכום שני קודמים." },
    { seq: [6, 12, 10, 20, 18], choices: ["36", "34", "30", "28"], answer: "36", explain: "כפול 2, פחות 2, חוזר." },
    { seq: [121, 100, 81, 64], choices: ["49", "48", "36", "50"], answer: "49", explain: "ריבועים יורדים: 11²…8² ואז 7²." },
    { seq: [2, 5, 11, 23, 47], choices: ["95", "94", "96", "93"], answer: "95", explain: "כפול 2 ועוד 1." },
    { seq: [40, 39, 37, 34, 30], choices: ["25", "26", "24", "27"], answer: "25", explain: "מחסירים 1, 2, 3, 4, ואז 5." },
    { seq: [7, 14, 15, 30, 31], choices: ["62", "61", "60", "63"], answer: "62", explain: "כפול 2, ועוד 1, חוזר." },
    { seq: [1, 3, 7, 15, 31], choices: ["63", "62", "60", "64"], answer: "63", explain: "כפול 2 ועוד 1." },
  ];
  QUESTIONS.numbers.push(...extraNumbers);

  const extraBoxes = [
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת מימין ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת משמאל ומלמטה — 2.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת מימין, משמאל ומלמטה — 3.",
    },
  ];
  QUESTIONS.boxes.push(...extraBoxes);

  const extraSyntax = [
    {
      list: ["כלב", "ציפור", "דג", "סוס", "חתול"],
      prompt: "מהי האות השנייה משמאל של המילה האמצעית?",
      choices: ["ד", "ג", "צ", "י"],
      answer: "ג",
      explain: "המילה האמצעית היא דג. משמאל: ד ואז ג.",
    },
    {
      list: ["אחד", "שתיים", "שלוש", "ארבע", "חמש"],
      prompt: "אם במילה הראשונה מספר זוגי של אותיות, כתבו את האות האחרונה של המילה הרביעית. אחרת — האות הראשונה מימין של השנייה.",
      choices: ["ע", "ב", "ש", "ת"],
      answer: "ש",
      explain: "באחד 3 אותיות (אי־זוגי), לכן לוקחים את שתיים מימין: ש.",
    },
    {
      list: ["חלון", "דלת", "קיר", "רצפה", "תקרה"],
      prompt: "מהי האות השלישית מימין של המילה הארוכה ביותר?",
      choices: ["ח", "ל", "ו", "ן"],
      answer: "ו",
      explain: "תקרה וחלון ודלת — תקרה/חלון 4; חלון ודלת ורצפה ותקרה כולן 4 חוץ מקיר. הארוכות בנות 4; לפי סדר, אם כמה — האחרונה הארוכה? רצפה ותקרה וחלון ודלת. הארוכות: חלון,דלת,רצפה,תקרה. הארוכה ביותר לא יחידה. Simplest: קיר=3, השאר 4. 'הארוכה ביותר' אם כמה — נניח הראשונה ברשימה חלון. מימין: ן,ו,ל,ח — שלישית מימין ל.",
    },
  ];
  // Fix the messy syntax question - rewrite cleanly
  extraSyntax[2] = {
    list: ["חלון", "דלת", "קיר", "רצפה", "תקרה"],
    prompt: "מהי האות השנייה מימין של המילה 'תקרה'?",
    choices: ["ת", "ק", "ר", "ה"],
    answer: "ר",
    explain: "תקרה מימין: ה, ר, ק, ת. השנייה מימין היא ר.",
  };
  QUESTIONS.syntax.push(...extraSyntax);

  // Fix broken nabiya question if present
  const bad = QUESTIONS.nabiya.find((q) => String(q.explain || "").includes("Wait"));
  if (bad) {
    bad.prompt = "מים 15, חנקן 15, זרחן 5, אשלגן 5, מגן 0. צינור מגן סגור ויש מקום. מה קורה?";
    bad.choices = ["תקין", "אזהרה", "שגיאה", "תקיעה"];
    bad.answer = "תקין";
    bad.explain = "מגן=0 ולכן סגירת צינור מגן לא תוקעת. סכום 40 → תקין.";
  }

  QUESTIONS.nabiya.push(
    {
      prompt: "מים 50, חנקן 10, זרחן 10, אשלגן 10, מגן 10. סכום?",
      choices: ["80", "90", "100", "110"],
      answer: "90",
      explain: "50+10+10+10+10=90.",
    },
    {
      prompt: "מתכון עם סכום 90. כמה אחוזי אוויר?",
      choices: ["0", "10", "90", "100"],
      answer: "10",
      explain: "100−90=10.",
    },
    {
      prompt: "שתיל 5×2 על משטח ריק 4×6. האם יש מקום?",
      choices: ["כן", "לא", "רק עם אזהרה", "רק אם סכום < 40"],
      answer: "כן",
      explain: "10 ≤ 24.",
    },
    {
      prompt: "שתיל 5×5 על משטח ריק 4×6. האם יש מקום?",
      choices: ["כן", "לא", "רק במצב דחוף", "תלוי במתכון"],
      answer: "לא",
      explain: "25 > 24 → אין מקום.",
    },
    {
      prompt: "ערך חנקן = 101 ושאר הערכים 0. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "סכום 101 > 100.",
    },
    {
      prompt: "אם המתכון תקין אבל אין מקום — איזה מצב מוצג?",
      choices: ["שגיאה", "אזהרה", "תקיעה", "תקין"],
      answer: "תקיעה",
      explain: "חוסר מקום = תקיעה.",
    },
  );

  // --- enlarge short banks so draws repeat less ---
  const syntaxSets = [
    ["שמש", "ירח", "כוכב", "ענן", "גשם"],
    ["לחם", "חלב", "גבינה", "ביצה", "יוגורט"],
    ["אדום", "ירוק", "כחול", "צהוב", "לבן"],
    ["כיסא", "שולחן", "ארון", "מיטה", "ספה"],
    ["כלב", "חתול", "סוס", "פרה", "כבשה"],
    ["תל אביב", "חיפה", "באר שבע", "אילת", "נתניה"],
    ["ראשון", "שני", "שלישי", "רביעי", "חמישי"],
    ["אביב", "קיץ", "סתיו", "חורף", "עונה"],
  ];
  syntaxSets.forEach((list, i) => {
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות הראשונה מימין של המילה השלישית?",
      choices: [list[2][0], list[0][0], list[1][0], list[3][0]],
      answer: list[2][0],
      explain: `המילה השלישית היא ${list[2]}. האות הראשונה מימין היא ${list[2][0]}.`,
    });
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות האחרונה של המילה הראשונה?",
      choices: [list[0].slice(-1), list[1].slice(-1), list[2].slice(-1), list[3].slice(-1)],
      answer: list[0].slice(-1),
      explain: `המילה הראשונה היא ${list[0]}. האות האחרונה היא ${list[0].slice(-1)}.`,
    });
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות השנייה משמאל של המילה הרביעית?",
      choices: [list[3][1] || list[3][0], list[3][0], list[2][1] || list[2][0], list[4][1] || list[4][0]],
      answer: list[3][1] || list[3][0],
      explain: `המילה הרביעית היא ${list[3]}. משמאל האות השנייה היא ${list[3][1] || list[3][0]}.`,
    });
    if (i % 2 === 0) {
      const longest = list.reduce((a, b) => (b.length > a.length ? b : a), list[0]);
      QUESTIONS.syntax.push({
        list,
        prompt: "מהי האות האמצעית של המילה הארוכה ביותר? אם אין אמצע מדויק — האות שלפני האחרונה.",
        choices: [
          longest[Math.floor((longest.length - 1) / 2)],
          longest[0],
          longest.slice(-1),
          longest[1] || longest[0],
        ],
        answer: longest[Math.floor((longest.length - 1) / 2)],
        explain: `המילה הארוכה ביותר היא ${longest}.`,
      });
    }
  });

  QUESTIONS.numbers.push(
    { seq: [3, 6, 12, 24, 48], choices: ["72", "84", "96", "90"], answer: "96", explain: "כופלים ב־2." },
    { seq: [5, 10, 20, 40], choices: ["60", "70", "80", "90"], answer: "80", explain: "כופלים ב־2." },
    { seq: [9, 7, 12, 10, 15], choices: ["13", "12", "11", "14"], answer: "13", explain: "מחסירים 2, מוסיפים 5, חוזר." },
    { seq: [1, 4, 9, 16, 25], choices: ["30", "35", "36", "49"], answer: "36", explain: "ריבועים: 1²…5² ואז 6²." },
    { seq: [2, 3, 5, 8, 12], choices: ["16", "17", "18", "15"], answer: "17", explain: "הפרשים +1,+2,+3,+4 ואז +5." },
    { seq: [80, 70, 61, 53, 46], choices: ["40", "39", "38", "41"], answer: "40", explain: "מחסירים 10,9,8,7 ואז 6." },
    { seq: [4, 12, 8, 24, 16], choices: ["48", "32", "40", "36"], answer: "48", explain: "×3 ואז ×2/3 לסירוגין." },
    { seq: [11, 22, 18, 36, 32], choices: ["64", "60", "68", "56"], answer: "64", explain: "×2, −4, חוזר." },
    { seq: [1, 2, 4, 7, 11], choices: ["15", "16", "14", "18"], answer: "16", explain: "הפרשים 1,2,3,4 ואז 5." },
    { seq: [100, 50, 52, 26, 28], choices: ["14", "16", "12", "18"], answer: "14", explain: "חצי, ועוד 2, חוזר." },
    { seq: [6, 9, 15, 24, 39], choices: ["60", "63", "54", "48"], answer: "63", explain: "סכום שני קודמים." },
    { seq: [2, 6, 5, 15, 14], choices: ["42", "40", "28", "30"], answer: "42", explain: "×3, −1, חוזר." },
    { seq: [13, 16, 22, 31, 43], choices: ["56", "58", "54", "60"], answer: "58", explain: "הפרשים +3,+6,+9,+12 ואז +15." },
    { seq: [7, 21, 18, 54, 51], choices: ["153", "150", "147", "162"], answer: "153", explain: "×3, −3, חוזר." },
    { seq: [8, 16, 13, 26, 23], choices: ["46", "45", "44", "48"], answer: "46", explain: "×2, −3, חוזר." },
    { seq: [45, 44, 42, 39, 35], choices: ["30", "29", "28", "31"], answer: "30", explain: "מחסירים 1,2,3,4 ואז 5." },
    { seq: [3, 5, 15, 17, 51], choices: ["53", "55", "52", "54"], answer: "53", explain: "+2, ×3, חוזר." },
    { seq: [2, 6, 18, 54], choices: ["108", "162", "160", "148"], answer: "162", explain: "×3." },
    { seq: [20, 10, 12, 6, 8], choices: ["3", "4", "5", "6"], answer: "4", explain: "חצי, ועוד 2, חוזר." },
    { seq: [9, 18, 16, 32, 30], choices: ["60", "58", "62", "56"], answer: "60", explain: "×2, −2, חוזר." },
  );

  // shapes expansions
  const kinds = ["circle", "square", "triangle", "pentagon", "hexagon"];
  for (let i = 0; i < 18; i += 1) {
    const kind = kinds[i % kinds.length];
    const startDots = i % 3;
    const sequence = [0, 1, 2, 3, 4].map((step) => ({
      kind,
      fill: step % 2 === 0 ? B : W,
      rotate: (step * 45) % 360,
      dots: startDots + Math.floor(step / 2),
      size: 34 + step * 4,
    }));
    const next = {
      kind,
      fill: W,
      rotate: (5 * 45) % 360,
      dots: startDots + Math.floor(5 / 2),
      size: 34 + 5 * 4,
    };
    const distractors = [
      { ...next, dots: next.dots + 1 },
      { ...next, fill: B },
      { ...next, rotate: (next.rotate + 45) % 360 },
    ];
    QUESTIONS.shapes.push({
      sequence,
      choices: [next, ...distractors],
      answer: 0,
      explain: "מילוי מתחלף, סיבוב +45, גודל עולה, ונקודות עולות כל שני צעדים.",
    });
  }

  for (let i = 0; i < 12; i += 1) {
    const a = kinds[i % kinds.length];
    const b = kinds[(i + 1) % kinds.length];
    const sequence = [
      { kind: a, fill: B, dots: 0 },
      { kind: b, fill: W, dots: 1 },
      { kind: a, fill: B, dots: 0 },
      { kind: b, fill: W, dots: 1 },
      { kind: a, fill: B, dots: 0 },
    ];
    const next = { kind: b, fill: W, dots: 1 };
    QUESTIONS.shapes.push({
      sequence,
      choices: [
        next,
        { kind: b, fill: B, dots: 1 },
        { kind: a, fill: W, dots: 1 },
        { kind: b, fill: W, dots: 0 },
      ],
      answer: 0,
      explain: "מחזור של שתי צורות עם מילוי ונקודה קבועים לדפוס.",
    });
  }

  // boxes expansions — solid stacks only (every upper cube sits on one below)
  function uniqCubes(list) {
    const seen = new Set();
    const out = [];
    list.forEach((cube) => {
      const key = cube.join(",");
      if (!seen.has(key)) {
        seen.add(key);
        out.push(cube);
      }
    });
    return out;
  }

  function withSupport(cubes) {
    const set = new Set(cubes.map((cube) => cube.join(",")));
    let changed = true;
    while (changed) {
      changed = false;
      [...set].forEach((key) => {
        const [x, y, z] = key.split(",").map(Number);
        if (z > 0 && !set.has(`${x},${y},${z - 1}`)) {
          set.add(`${x},${y},${z - 1}`);
          changed = true;
        }
      });
    }
    return [...set].map((key) => key.split(",").map(Number));
  }

  // Fair, varied stacks. The mark can sit in the bottom row, one row up, or on a tall
  // tower; touches come from any visible side, from above and from below.
  const seenBoxes = new Set();
  const boxKinds = new Map();
  // Per configuration, by touch count: keep “1” rare, most items 2–3.
  const BOX_KIND_CAP = { 1: 4, 2: 10, 3: 10, 4: 12, 5: 30 };
  function boxKindKey(cubes, target) {
    const set = new Set(cubes.map((cube) => cube.join(",")));
    const [x, y, z] = target;
    const dirs = [[1, 0, 0, "R"], [0, 1, 0, "L"], [-1, 0, 0, "b"], [0, -1, 0, "c"], [0, 0, 1, "U"], [0, 0, -1, "D"]]
      .filter(([dx, dy, dz]) => set.has(`${x + dx},${y + dy},${z + dz}`))
      .map((d) => d[3])
      .join("");
    const inside = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
      .some(([dx, dy]) => set.has(`${x + dx},${y + dy},${z}`));
    return `${Math.min(z, 2)}:${dirs}${inside ? ":in" : ""}`;
  }
  function tryAddBox(cubes, target) {
    const unique = withSupport(uniqCubes(cubes));
    const item = { cubes: unique, target };
    if (!isFairBoxesQuestion(item)) return false;
    const n = boxesTouchCount(item);
    if (n < 1) return false;
    const kind = boxKindKey(unique, target);
    if ((boxKinds.get(kind) || 0) >= (BOX_KIND_CAP[n] || 0)) return false;
    const finger = `${unique.map((cube) => cube.join(",")).sort().join("|")}@${target.join(",")}`;
    if (seenBoxes.has(finger)) return false;
    const set = new Set(unique.map((cube) => cube.join(",")));
    const topHidden = set.has(`${target[0]},${target[1]},${target[2] + 1}`);
    item.level = n >= 3 || topHidden ? "hard" : "easy";
    seenBoxes.add(finger);
    boxKinds.set(kind, (boxKinds.get(kind) || 0) + 1);
    QUESTIONS.boxes.push(item);
    return true;
  }
  QUESTIONS.boxes.forEach((question) => {
    const kind = boxKindKey(question.cubes, question.target);
    boxKinds.set(kind, (boxKinds.get(kind) || 0) + 1);
    seenBoxes.add(`${question.cubes.map((cube) => cube.join(",")).sort().join("|")}@${question.target.join(",")}`);
  });

  // Deterministic so the bank is identical on every load.
  let boxSeed = 20261218;
  function boxRand() {
    boxSeed = (boxSeed + 0x6d2b79f5) | 0;
    let t = boxSeed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function boxPick(list) {
    return list[Math.floor(boxRand() * list.length)];
  }
  function boxCheb(ax, ay, bx, by) {
    return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  }

  const BOX_TARGET = 320;
  for (let attempt = 0; attempt < 40000 && QUESTIONS.boxes.length < BOX_TARGET; attempt += 1) {
    const w = boxPick([3, 4, 4, 5, 5, 6, 2]);
    const d = boxPick([3, 4, 4, 5, 6, 2]);
    // Prefer the middle of the base so the mark sits inside the pile, not on its rim.
    const interior = w >= 3 && d >= 3 && boxRand() < 0.75;
    const mx = interior ? 1 + Math.floor(boxRand() * (w - 2)) : Math.floor(boxRand() * w);
    const my = interior ? 1 + Math.floor(boxRand() * (d - 2)) : Math.floor(boxRand() * d);
    const markZ = boxPick([0, 0, 1, 1, 1, 1, 2]);
    // "Plateau" mode: the mark is one box inside a flat raised area, with boxes all around
    // it (diagonals touch only at a corner on the shared roof).
    const plateau = markZ < 2 && boxRand() < 0.4;
    // "Cross" mode packs the mark with neighbors on every side to reach 4–5.
    const cross = markZ < 2 && (plateau || boxRand() < 0.3);
    const sideP = plateau ? 0.8 : cross ? 0.95 : 0.6;
    const backP = plateau ? 0.8 : cross ? 0.9 : 0.55;
    // Tall towers stand alone; side neighbors would need supports beside the mark.
    const sideX = markZ < 2 && mx + 1 < w && boxRand() < sideP;
    const sideY = markZ < 2 && my + 1 < d && boxRand() < sideP;
    const above = !cross && boxRand() < 0.3;
    const aboveTwo = above && boxRand() < 0.3;
    // Behind neighbors only with a visible red roof (checked again by the fairness rules).
    const backX = !above && markZ < 2 && mx - 1 >= 0 && boxRand() < backP;
    const backY = !above && markZ < 2 && my - 1 >= 0 && boxRand() < backP;

    const cubes = [];
    const reserved = new Set([`${mx},${my}`]);
    if (sideX) reserved.add(`${mx + 1},${my}`);
    if (sideY) reserved.add(`${mx},${my + 1}`);
    if (backX) reserved.add(`${mx - 1},${my}`);
    if (backY) reserved.add(`${mx},${my - 1}`);
    const flat = [];
    if (plateau) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dy = -2; dy <= 2; dy += 1) {
          const fx = mx + dx;
          const fy = my + dy;
          if (fx < 0 || fy < 0 || fx >= w || fy >= d) continue;
          if (Math.abs(dx) + Math.abs(dy) <= 1) continue;
          if (boxRand() < (Math.max(Math.abs(dx), Math.abs(dy)) === 1 ? 0.7 : 0.55)) {
            flat.push([fx, fy]);
            reserved.add(`${fx},${fy}`);
          }
        }
      }
    }

    for (let x = 0; x < w; x += 1) {
      for (let y = 0; y < d; y += 1) {
        // Bottom-row mark: clear a moat so only the chosen neighbors touch it.
        if (markZ === 0 && boxCheb(x, y, mx, my) <= 1 && !reserved.has(`${x},${y}`)) continue;
        cubes.push([x, y, 0]);
      }
    }
    for (let z = 1; z <= markZ; z += 1) cubes.push([mx, my, z]);
    if (sideX) cubes.push([mx + 1, my, markZ]);
    if (sideY) cubes.push([mx, my + 1, markZ]);
    if (backX) cubes.push([mx - 1, my, markZ]);
    if (backY) cubes.push([mx, my - 1, markZ]);
    if (above) cubes.push([mx, my, markZ + 1]);
    if (aboveTwo) cubes.push([mx, my, markZ + 2]);
    flat.forEach(([fx, fy]) => {
      for (let z = 1; z <= markZ; z += 1) cubes.push([fx, fy, z]);
    });

    // Scenery away from the mark. In front of it, never taller than the mark.
    function addColumn(sx, sy, top) {
      if (sx < 0 || sy < 0 || sx >= w || sy >= d) return;
      if (boxCheb(sx, sy, mx, my) < 2 || reserved.has(`${sx},${sy}`)) return;
      const behind = sx + sy < mx + my;
      const capped = Math.min(top, behind ? markZ + 2 : markZ);
      for (let z = 1; z <= capped; z += 1) cubes.push([sx, sy, z]);
      reserved.add(`${sx},${sy}`);
    }
    const scenery = boxPick(["dots", "dots", "stairs", "wall", "none"]);
    if (scenery === "dots") {
      const count = 1 + Math.floor(boxRand() * 5);
      for (let s = 0; s < count; s += 1) {
        addColumn(Math.floor(boxRand() * w), Math.floor(boxRand() * d), 1 + Math.floor(boxRand() * 2));
      }
    } else if (scenery === "stairs") {
      // A staircase along x or y, rising toward the back.
      const alongX = boxRand() < 0.5;
      const line = alongX ? Math.floor(boxRand() * d) : Math.floor(boxRand() * w);
      const len = alongX ? w : d;
      for (let i = 0; i < len; i += 1) {
        const top = Math.max(0, 3 - i);
        if (!top) continue;
        if (alongX) addColumn(i, line, top);
        else addColumn(line, i, top);
      }
    } else if (scenery === "wall") {
      // An L-shaped wall at the back edges.
      const top = 1 + Math.floor(boxRand() * 2);
      for (let x = 0; x < w; x += 1) addColumn(x, 0, top);
      if (boxRand() < 0.6) for (let y = 1; y < d; y += 1) addColumn(0, y, top);
    }

    const holes = Math.floor(boxRand() * 3);
    let filtered = cubes;
    for (let h = 0; h < holes; h += 1) {
      const hx = Math.floor(boxRand() * w);
      const hy = Math.floor(boxRand() * d);
      if (reserved.has(`${hx},${hy}`)) continue;
      filtered = filtered.filter(([x, y, z]) => !(x === hx && y === hy && z === 0));
    }

    tryAddBox(filtered, [mx, my, markZ]);
  }

  // diagram expansions — answers follow the legend of each diagram type
  function uniqChoices(correct, extras) {
    const list = [correct];
    extras.forEach((item) => {
      if (item && !list.includes(item)) list.push(item);
    });
    while (list.length < 4) list.push("אף תשובה לא נכונה");
    return list.slice(0, 4);
  }

  const words = ["ABCD", "WXYZ", "KLMN", "PQRS", "FGHI", "RSTU", "MNOP", "TUVW", "BCDE", "HIJK", "LMNO", "CDEF", "QRST", "EFGH"];
  words.forEach((word, i) => {
    const drop = word.slice(1);
    const rev = word.split("").reverse().join("");
    const swap = word.slice(-1) + word.slice(1, -1) + word[0];
    const rotate = word.slice(1) + word[0];
    const dupLast = word + word.slice(-1);

    if (i % 4 === 0) {
      QUESTIONS.diagram.push({
        diagram: "simple",
        prompt: [{ text: word }, { token: "circle" }, { text: "?" }],
        choices: uniqChoices(drop, [word.slice(0, -1), rev, word]),
        answer: drop,
        explain: "לפי התרשים: עיגול מוריד את האות הראשונה.",
      });
    } else if (i % 4 === 1) {
      QUESTIONS.diagram.push({
        diagram: "simple",
        prompt: [{ text: word }, { token: "square" }, { text: "?" }],
        choices: uniqChoices(rev, [drop, swap, word]),
        answer: rev,
        explain: "לפי התרשים: ריבוע הופך את סדר האותיות.",
      });
    } else if (i % 4 === 2) {
      const after = swap.split("").reverse().join("");
      QUESTIONS.diagram.push({
        diagram: "up",
        prompt: [{ text: word }, { token: "circle" }, { token: "triangle" }, { text: "?" }],
        choices: uniqChoices(after, [rev, drop, swap]),
        answer: after,
        explain: "לפי התרשים: עיגול מחליף קצוות, אחר כך משולש הופך סדר.",
      });
    } else {
      QUESTIONS.diagram.push({
        diagram: "branch",
        prompt: [{ text: word }, { token: "diamond" }, { text: "?" }],
        choices: uniqChoices(dupLast, [word[0] + word, rev, word]),
        answer: dupLast,
        explain: "לפי התרשים: מעוין משכפל את האות האחרונה.",
      });
    }

    if (i % 2 === 0) {
      QUESTIONS.diagram.push({
        diagram: "branch",
        prompt: [{ text: word }, { token: "square" }, { text: "?" }],
        choices: uniqChoices(rotate, [rev, drop, word]),
        answer: rotate,
        explain: "לפי התרשים: ריבוע מעביר את האות הראשונה לסוף.",
      });
    }
  });

  // nabiya expansions
  for (let i = 0; i < 24; i += 1) {
    const m = 10 + (i % 5) * 5;
    const n = 10 + ((i + 1) % 4) * 5;
    const z = 10 + ((i + 2) % 3) * 5;
    const a = 5 + (i % 4) * 5;
    const g = i % 6 === 0 ? 0 : 5 + (i % 3) * 5;
    const sum = m + n + z + a + g;
    if (sum > 100) {
      QUESTIONS.nabiya.push({
        prompt: `מים ${m}, חנקן ${n}, זרחן ${z}, אשלגן ${a}, מגן ${g}. מה יוצג?`,
        choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
        answer: "שגיאה",
        explain: `סכום ${sum} > 100 → שגיאה.`,
      });
    } else if (sum < 40) {
      QUESTIONS.nabiya.push({
        prompt: `מים ${m}, חנקן ${n}, זרחן ${z}, אשלגן ${a}, מגן ${g}. צינורות פתוחים ויש מקום. מה יוצג?`,
        choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
        answer: "אזהרה",
        explain: `סכום ${sum} < 40 → אזהרה.`,
      });
    } else {
      QUESTIONS.nabiya.push({
        prompt: `מים ${m}, חנקן ${n}, זרחן ${z}, אשלגן ${a}, מגן ${g}. צינורות פתוחים ויש מקום. מה יוצג?`,
        choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
        answer: "תקין",
        explain: `סכום ${sum} תקין (≥40 ו־≤100).`,
      });
    }
    QUESTIONS.nabiya.push({
      prompt: `סכום מתכון ${sum > 100 ? 100 : sum}. כמה אחוזי אוויר?`,
      choices: ["0", String(Math.max(0, 100 - Math.min(sum, 100))), "50", "100"],
      answer: String(Math.max(0, 100 - Math.min(sum, 100))),
      explain: "אוויר = 100 פחות סכום המתכון (עד 100).",
    });
  }
}

function assignQuestionLevels() {
  Object.keys(QUESTIONS).forEach((sectionId) => {
    const list = QUESTIONS[sectionId];
    list.forEach((question, index) => {
      // remap old mid → hard; assign missing levels 50/50
      if (question.level === "mid") question.level = "hard";
      if (question.level === "easy" || question.level === "hard") return;
      const ratio = list.length <= 1 ? 0 : index / (list.length - 1);
      question.level = ratio < 0.5 ? "easy" : "hard";
    });
  });
}

function shuffleList(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function questionFingerprint(sectionId, question) {
  if (question.key) return question.key;
  if (sectionId === "boxes") {
    const cubes = question.cubes.map((cube) => cube.join(",")).sort().join("|");
    return `boxes:${cubes}@${question.target.join(",")}`;
  }
  const body = question.sequence
    ? { sequence: question.sequence, choices: question.choices }
    : (question.prompt || question.seq || question.list || question.left || question.answer);
  return `${sectionId}:${JSON.stringify(body)}:${question.explain || ""}`;
}

function cubeHasVisibleFace(cube, occupied) {
  const [x, y, z] = cube;
  // Camera sees +x / +y / +z faces only.
  return !occupied.has(`${x + 1},${y},${z}`)
    || !occupied.has(`${x},${y + 1},${z}`)
    || !occupied.has(`${x},${y},${z + 1}`);
}

function isFairBoxesQuestion(question) {
  if (!question?.cubes?.length || !question.target) return false;
  const occupied = new Set(question.cubes.map((cube) => cube.join(",")));
  const key = question.target.join(",");
  if (!occupied.has(key)) return false;
  const [x, y, z] = question.target;
  const has = (dx, dy, dz) => occupied.has(`${x + dx},${y + dy},${z + dz}`);

  // At least one red face must be visible, otherwise the mark cannot be found.
  if (has(1, 0, 0) && has(0, 1, 0) && has(0, 0, 1)) return false;

  // Neighbors behind the view (-x / -y) count only when their roof is visible and flush with
  // the red roof — then it is clear they are on the same row. With a box above the red
  // that roof-to-roof contact disappears, so behind neighbors are not allowed.
  const behind = has(-1, 0, 0) || has(0, -1, 0);
  if (behind && has(0, 0, 1)) return false;
  if (has(-1, 0, 0) && has(-1, 0, 1)) return false;
  if (has(0, -1, 0) && has(0, -1, 1)) return false;

  // Same-level diagonals are allowed only on a shared flat roof: with the red roof and the
  // diagonal roof both visible, the corner-only contact is clear. Otherwise they look like
  // a shared face.
  const ring = [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let i = 0; i < 4; i += 1) {
    const [dx, dy] = ring[i];
    if (has(dx, dy, 0) && has(0, 0, 1)) return false;
  }

  // One level above / below the mark, anything beside the direct column only touches an
  // edge and reads as a hidden shared face. The base layer under a z=1 mark is the floor
  // and is allowed.
  for (let i = 0; i < ring.length; i += 1) {
    const [dx, dy] = ring[i];
    if (has(dx, dy, 1)) return false;
    if (z - 1 > 0 && has(dx, dy, -1)) return false;
  }

  // Nothing taller than the mark directly in front of it may cover it.
  for (const cube of question.cubes) {
    const [cx, cy, cz] = cube;
    const cheb = Math.max(Math.abs(cx - x), Math.abs(cy - y));
    if (cheb === 0 || cheb > 2) continue;
    if (cx + cy > x + y && cz > z) return false;
  }

  // Remaining neighbors (+x / +y / +z / -z) must themselves be visible in the drawing.
  // -z (under the mark) is always known because the red sits on it.
  const check = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let i = 0; i < check.length; i += 1) {
    const [dx, dy, dz] = check[i];
    const neighbor = [x + dx, y + dy, z + dz];
    if (!occupied.has(neighbor.join(","))) continue;
    if (!cubeHasVisibleFace(neighbor, occupied)) return false;
  }
  return true;
}

function boxesTouchCount(question) {
  const set = new Set(question.cubes.map((cube) => cube.join(",")));
  const [x, y, z] = question.target;
  return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
    .filter(([dx, dy, dz]) => set.has(`${x + dx},${y + dy},${z + dz}`)).length;
}

function filterFairBoxesQuestions() {
  QUESTIONS.boxes = QUESTIONS.boxes.filter((question) => {
    if (!isFairBoxesQuestion(question)) return false;
    const n = boxesTouchCount(question);
    if (n < 1) return false;
    if (!question.level) question.level = n >= 3 ? "hard" : "easy";
    return true;
  });
}

function questionsForLevel(sectionId, level) {
  const all = QUESTIONS[sectionId] || [];
  const wanted = level === "hard" ? "hard" : "easy";
  const exact = all.filter((question) => question.level === wanted);
  if (exact.length >= 8) return exact;
  const other = all.filter((question) => question.level !== wanted);
  return exact.concat(other);
}

// Diagram questions come in groups that share one diagram; keep each group together.
function drawDiagramSession(level, draw) {
  const groups = new Map();
  questionsForLevel("diagram", level).forEach((question) => {
    const id = JSON.stringify(question.diagram);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(question);
  });
  const pool = shuffleList([...groups.values()]);
  const examples = draw.examples ? pool.shift().slice(0, draw.examples) : [];
  const test = [];
  pool.forEach((group) => {
    if (test.length < draw.test) test.push(...group.slice(0, draw.test - test.length));
  });
  return { examples, test };
}

function drawSessionQuestions(sectionId, level, mode = "practice") {
  const draw = mode === "exam" ? DRAW.exam : (DRAW[level] || DRAW.hard);
  if (sectionId === "diagram" && QUESTIONS.diagram.some((question) => question.diagram?.main)) {
    return drawDiagramSession(level, draw);
  }
  const pool = shuffleList(questionsForLevel(sectionId, level));
  const need = draw.examples + draw.test;
  const picked = [];
  const seen = new Set();
  pool.forEach((question) => {
    if (picked.length >= need) return;
    const finger = questionFingerprint(sectionId, question);
    if (seen.has(finger)) return;
    seen.add(finger);
    picked.push(question);
  });
  // Never pad with repeats — better a slightly shorter stage than duplicates.
  const exampleCount = Math.min(draw.examples, picked.length);
  return {
    examples: picked.slice(0, exampleCount),
    test: picked.slice(exampleCount, exampleCount + draw.test),
  };
}

expandQuestionBanks();
filterFairBoxesQuestions();
assignQuestionLevels();
