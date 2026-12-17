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
    blurb: "מבנה תלת־ממדי. בכמה תיבות התיבה המסומנת ב־X נוגעת.",
    instruction: "ספרו תיבות שנוגעות בפאה של התיבה עם ה־X: מעל, מתחת, מלפנים, מאחור ומהצדדים. נגיעה במקצוע או בפינה בלבד לא נספרת. תיבה שמוסתרת עדיין נספרת אם היא נוגעת בפאה.",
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

  pairs: [
    { left: "K7M2Q9AB4T8H3P", right: "K7M2Q9AB4T8H3P", answer: "זהה" },
    { left: "R4N8W1LC6Y2KD9", right: "R4N8W1LC6Y2KD9", answer: "זהה" },
    { left: "B8H3M6QZ1T5W9A", right: "B8H3M6QZ1T5W9A", answer: "זהה" },
    { left: "P2L9C4V7N1X6R8", right: "P2L9C4V7N1X6R8", answer: "זהה" },
    { left: "משהדקלנוףאבגד", right: "משהדקלנוףאבגד", answer: "זהה" },
    { left: "T6W3K9P1M8Q4B7", right: "T6W3K9P1M8Q4B7", answer: "זהה" },
    { left: "H5J2R8D4F7N1C6", right: "H5J2R8D4F7N1C9", answer: "שונה" },
    { left: "Q9A3L6V2M8T5K1", right: "Q9A3L6W2M8T5K1", answer: "שונה" },
    { left: "Z4C7B1N9P3H6R2", right: "Z4C7B1M9P3H6R2", answer: "שונה" },
    { left: "שלוםעולםאבגדהו", right: "שלוםעולמאבגדהו", answer: "שונה" },
    { left: "8F3K9D2W6T1M4Q", right: "8F3K9D2W6T1M4O", answer: "שונה" },
    { left: "N1P7X4C8V2B6M9", right: "N1P7X4C8V2B5M9", answer: "שונה" },
    { left: "L5R2H8Q3W7K1D6", right: "L5R2H8Q3M7K1D6", answer: "שונה" },
    { left: "4T9B2N7C5V1X8K", right: "4T9B2N7C5V1X8K", answer: "זהה" },
    { left: "G8D1V5N9K3P6W2", right: "G8D1V5N9K3P6W2", answer: "זהה" },
    { left: "Y3M7Q2L8C4B1R6", right: "Y3M7Q2L8C4B1R5", answer: "שונה" },
    { left: "ספרותאותיותמספר", right: "ספרותאותיותמספר", answer: "זהה" },
    { left: "ספרותאותיותמספר", right: "ספרותאותייותמספר", answer: "שונה" },
    { left: "9W2H7K4P1N8C3", right: "9W2H7K4P1N8C3", answer: "זהה" },
    { left: "9W2H7K4P1M8C3", right: "9W2H7K4P1N8C3", answer: "שונה" },
    { left: "A1B2C3D4E5F6G7", right: "A1B2C3D4E5F6G7", answer: "זהה" },
    { left: "A1B2C3D4E5F6G8", right: "A1B2C3D4E5F6G7", answer: "שונה" },
    { left: "TR7KM2QX9PL4HN", right: "TR7KM2QX9PL4HN", answer: "זהה" },
    { left: "TR7KM2QX9PL4HM", right: "TR7KM2QX9PL4HN", answer: "שונה" },
    { left: "5Q8L2N9W3C7B1", right: "5Q8L2N9W3C7B1", answer: "זהה" },
    { left: "5Q8L2N9W3C7D1", right: "5Q8L2N9W3C7B1", answer: "שונה" },
    { left: "מבניםומחשבותאר", right: "מבניםומחשבותאר", answer: "זהה" },
    { left: "מבניםומחשבותאר", right: "מבניםומחשכוותאר", answer: "שונה" },
  ],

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
    {
      cubes: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]],
      target: [0, 0, 1],
      explain: "התיבה העליונה נוגעת בשתי התיבות שלידה ובתיבה שמתחתיה.",
    },
    {
      cubes: [[1, 1, 0], [0, 1, 0], [2, 1, 0], [1, 0, 0], [1, 2, 0], [1, 1, 1]],
      target: [1, 1, 1],
      explain: "התיבה העליונה נוגעת רק בתיבה שמתחתיה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [1, 1, 0], [2, 0, 1]],
      target: [1, 0, 0],
      explain: "התיבה המסומנת נוגעת בתיבה משמאל, בתיבה מימין ובתיבה שמאחוריה.",
    },
    {
      cubes: [[0, 1, 0], [1, 0, 0], [1, 1, 0], [1, 2, 0], [2, 1, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1], [1, 2, 1], [2, 1, 1]],
      target: [1, 1, 1],
      explain: "התיבה המסומנת נוגעת בארבע התיבות שסביבה באותו גובה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [0, 1, 1], [1, 1, 1]],
      target: [0, 1, 1],
      explain: "התיבה המסומנת נוגעת בתיבה שמתחתיה, בתיבה שלפניה ובתיבה מימין.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [1, 0, 1], [1, 1, 1], [2, 1, 1]],
      target: [1, 1, 0],
      explain: "התיבה המסומנת נוגעת בתיבה משמאל, בתיבה מימין, בתיבה שלפניה ובתיבה שמעליה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [0, 0, 1], [1, 0, 1], [2, 0, 1]],
      target: [1, 0, 1],
      explain: "התיבה נוגעת משמאל, מימין ומלמטה. מאחור אין תיבה בגובה שלה.",
    },
    {
      cubes: [[1, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [1, 2, 0], [1, 1, 1], [1, 1, 2]],
      target: [1, 1, 1],
      explain: "התיבה המסומנת נוגעת רק בתיבה שמתחתיה ובתיבה שמעליה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1], [0, 0, 2]],
      target: [0, 0, 1],
      explain: "התיבה נוגעת למטה, למעלה, מימין ומאחור.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]],
      target: [1, 0, 1],
      explain: "התיבה נוגעת למטה ולמשמאל בלבד. מאחור אין תיבה בגובה שלה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 2, 0], [1, 2, 0], [0, 2, 0], [0, 1, 0], [1, 1, 0], [1, 1, 1]],
      target: [1, 1, 1],
      explain: "התיבה העליונה נוגעת רק בתיבה שמתחתיה.",
    },
    {
      cubes: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0], [1, 0, 1], [1, 1, 1], [2, 1, 1]],
      target: [1, 1, 1],
      explain: "התיבה נוגעת למטה, מלפנים, מימין.",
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
      choices: ["עיגול ואז ריבוע", "ריבוע ואז עיגול", "ריבוע", "אף תשובה לא נכונה"],
      answer: "עיגול ואז ריבוע",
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
      choices: ["ריבוע ואז מעוין", "עיגול", "משולש", "אף תשובה לא נכונה"],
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
      choices: ["עיגול", "משולש", "משולש ואז עיגול", "אף תשובה לא נכונה"],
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
      out += pool[x % pool.length];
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
      out += useDigit ? digits[x % digits.length] : letters[x % letters.length];
    }
    return out;
  }

  // pairs: letters only, digits heavy, and letter+number mixed
  for (let i = 0; i < 20; i += 1) {
    const left = randFrom(letters, 12 + (i % 5), 2000 + i * 19);
    const identical = i % 2 === 0;
    QUESTIONS.pairs.push({
      left,
      right: identical ? left : mutateOne(left, letters, 3 + i * 5),
      answer: identical ? "זהה" : "שונה",
      explain: identical ? "כל התווים זהים." : "יש הבדל בתו אחד לפחות.",
    });
  }

  for (let i = 0; i < 24; i += 1) {
    const left = alternatingMixed(14 + (i % 4), 4000 + i * 23, i % 2 === 0);
    const identical = i % 2 === 0;
    QUESTIONS.pairs.push({
      left,
      right: identical ? left : mutateOne(left, mixed, 7 + i * 11),
      answer: identical ? "זהה" : "שונה",
      explain: identical
        ? "אותיות ומספרים זהים לכל האורך."
        : "יש הבדל בתו אחד (אות או ספרה).",
    });
  }

  for (let i = 0; i < 16; i += 1) {
    const left = randFrom(mixed, 15 + (i % 3), 8000 + i * 29);
    const identical = i % 3 !== 0;
    QUESTIONS.pairs.push({
      left,
      right: identical ? left : mutateOne(left, mixed, 13 + i * 9),
      answer: identical ? "זהה" : "שונה",
      explain: identical ? "המחרוזות זהות." : "יש הבדל בתו אחד לפחות.",
    });
  }

  for (let i = 0; i < 10; i += 1) {
    let left = "";
    let x = 12000 + i * 41;
    for (let j = 0; j < 12; j += 1) {
      x = (x * 1664525 + 1013904223) >>> 0;
      if (j % 3 === 2) left += digits[x % digits.length];
      else left += hebrew[x % hebrew.length];
    }
    const identical = i % 2 === 0;
    QUESTIONS.pairs.push({
      left,
      right: identical ? left : mutateOne(left, hebrew + digits, 17 + i * 7),
      answer: identical ? "זהה" : "שונה",
      explain: identical ? "עברית ומספרים זהים." : "יש הבדל בתו אחד.",
    });
  }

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
    { cubes: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]], target: [0, 0, 0], explain: "נוגעת מימין, מאחור ומלמעלה." },
    { cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 0, 1], [1, 0, 1]], target: [1, 0, 1], explain: "נוגעת משמאל, מימין ומלמטה." },
    { cubes: [[0, 0, 0], [0, 1, 0], [0, 2, 0], [0, 1, 1], [1, 1, 0]], target: [0, 1, 0], explain: "נוגעת מלפנים, מאחור, מימין ומלמעלה." },
    { cubes: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 1, 2]], target: [1, 1, 1], explain: "נוגעת למטה, למעלה ולפניה (ב־y)." },
    { cubes: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 1, 0], [0, 0, 1], [2, 0, 1]], target: [0, 0, 0], explain: "נוגעת מימין, מאחור ומלמעלה." },
    { cubes: [[1, 1, 0], [0, 1, 0], [2, 1, 0], [1, 0, 0], [1, 2, 0], [1, 1, 1], [0, 1, 1], [2, 1, 1]], target: [1, 1, 1], explain: "נוגעת למטה ולצדדים באותו גובה." },
    { cubes: [[0, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 1]], target: [0, 0, 1], explain: "נוגעת למטה, למעלה ומימין." },
    { cubes: [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]], target: [1, 1, 0], explain: "נוגעת משמאל, מלפנים ומלמעלה אין — רק שכנים בפאה." },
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

  // boxes expansions
  for (let i = 0; i < 20; i += 1) {
    const base = [[0, 0, 0], [1, 0, 0], [0, 1, 0]];
    if (i % 2 === 0) base.push([0, 0, 1]);
    if (i % 3 === 0) base.push([1, 1, 0]);
    if (i % 4 === 0) base.push([1, 0, 1]);
    if (i % 5 === 0) base.push([0, 1, 1]);
    if (i > 8) base.push([2, 0, 0]);
    if (i > 12) base.push([2, 1, 0]);
    if (i > 15) base.push([1, 1, 1]);
    const target = base[i % base.length];
    QUESTIONS.boxes.push({
      cubes: base,
      target,
      explain: "ספרו רק נגיעות בפאה של התיבה עם X.",
    });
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
        explain: "לפי מקרא simple: עיגול מוריד את האות הראשונה.",
      });
    } else if (i % 4 === 1) {
      QUESTIONS.diagram.push({
        diagram: "simple",
        prompt: [{ text: word }, { token: "square" }, { text: "?" }],
        choices: uniqChoices(rev, [drop, swap, word]),
        answer: rev,
        explain: "לפי מקרא simple: ריבוע הופך את סדר האותיות.",
      });
    } else if (i % 4 === 2) {
      const after = swap.split("").reverse().join("");
      QUESTIONS.diagram.push({
        diagram: "up",
        prompt: [{ text: word }, { token: "circle" }, { token: "triangle" }, { text: "?" }],
        choices: uniqChoices(after, [rev, drop, swap]),
        answer: after,
        explain: "לפי מקרא up: עיגול מחליף קצוות, אחר כך משולש הופך סדר.",
      });
    } else {
      QUESTIONS.diagram.push({
        diagram: "branch",
        prompt: [{ text: word }, { token: "diamond" }, { text: "?" }],
        choices: uniqChoices(dupLast, [word[0] + word, rev, word]),
        answer: dupLast,
        explain: "לפי מקרא branch: מעוין משכפל את האות האחרונה.",
      });
    }

    if (i % 2 === 0) {
      QUESTIONS.diagram.push({
        diagram: "branch",
        prompt: [{ text: word }, { token: "square" }, { text: "?" }],
        choices: uniqChoices(rotate, [rev, drop, word]),
        answer: rotate,
        explain: "לפי מקרא branch: ריבוע מעביר את האות הראשונה לסוף.",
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

function questionsForLevel(sectionId, level) {
  const all = QUESTIONS[sectionId] || [];
  const wanted = level === "hard" ? "hard" : "easy";
  const exact = all.filter((question) => question.level === wanted);
  if (exact.length >= 8) return exact;
  const other = all.filter((question) => question.level !== wanted);
  return exact.concat(other);
}

function drawSessionQuestions(sectionId, level, mode = "practice") {
  const draw = mode === "exam" ? DRAW.exam : (DRAW[level] || DRAW.hard);
  const pool = shuffleList(questionsForLevel(sectionId, mode === "exam" ? "hard" : level));
  const need = draw.examples + draw.test;
  const picked = pool.slice(0, Math.min(need, pool.length));
  while (picked.length < need && pool.length) {
    picked.push(...shuffleList(pool).slice(0, need - picked.length));
  }
  return {
    examples: picked.slice(0, draw.examples),
    test: picked.slice(draw.examples, draw.examples + draw.test),
  };
}

expandQuestionBanks();
assignQuestionLevels();
