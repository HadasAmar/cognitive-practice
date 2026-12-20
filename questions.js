const SECTIONS = [
  {
    id: "nabiya",
    title: "מערכת השקייה",
    blurb: "קוראים מסמך חוקים על תחנת מינון והשקיה, ועונים רק לפי הכללים שכתובים בו.",
    instruction: "המסמך הוא כל מה שאת צריכה. סכמי לך על דף את החלקים, הגדלים והכללים, ועני אך ורק לפיהם. בשאלות שיש בהן כמה בעיות יחד, הסדר של הבדיקות קובע.",
    seconds: 480,
    hasManual: true,
  },
  {
    id: "numbers",
    title: "סדרות חשבוניות",
    blurb: "נחשי את המספר הבא בסדרה.",
    instruction: "לפעמים מסתתרים כאן שני חוקים יחד. שווה לבדוק הפרשים, כפל, או שתי סדרות שזורות.",
  },
  {
    id: "shapes",
    title: "סדרות של צורות",
    blurb: "מזהים את הצורה הבאה לפי כמה חוקים שפועלים במקביל.",
    instruction: "עקבי במקביל אחרי כמה תכונות: סוג הצורה, סיבוב, מילוי, גודל ומספר הנקודות בפנים, כי המסיחים דומים מאוד זה לזה.",
  },
  {
    id: "diagram",
    title: "הסקה מתרשים",
    blurb: "מפצחים מהתרשים מה כל צורה עושה למחרוזת האותיות.",
    instruction: "פצחי מהתרשים מה כל צורה עושה למילה, ועני בדיוק לפי הסדר שביקשו.",
  },
  {
    id: "syntax",
    title: "תחביר",
    blurb: "מיקום אותיות, מילים וחודשים לפי הוראה מדויקת.",
    instruction: "קראי את ההוראה עד המילה האחרונה. שימי לב לתנאי, לכיוון הספירה (ימין או שמאל) ולמילה המדויקת ברשימה.",
  },
  {
    id: "pairs",
    title: "זיהוי צמדים",
    blurb: "שתי מחרוזות ארוכות: זהות לגמרי או שיש הבדל?",
    instruction: "השווי בין שתי המחרוזות לכל אורכן. גם הבדל של תו אחד קטן הופך אותן לשונות.",
  },
  {
    id: "boxes",
    title: "תיבות",
    blurb: "מבנה תלת־ממדי. בכמה תיבות התיבה האדומה נוגעת?",
    instruction: "ספרי רק תיבות שחופפות פאה שלמה עם התיבה האדומה: מעל, מתחת, מימין, משמאל ומאחור. נגיעה בצלע או בפינה לא נחשבת. תיבה מאחור נספרת כשהגג שלה צמוד לגג האדום באותו גובה. אין הפתעות מוסתרות, רק מה שרואים.",
  },
];

const B = "#1c1b19";
const W = "#ffffff";
const O = "#e0573a";

const QUESTIONS = {
  syntax: [
    {
      list: ["ירושלים", "חיפה", "נתניה", "אשקלון", "טבריה"],
      prompt: "אם במילה השנייה יש יותר אותיות מאשר במילה הרביעית, כתבו את האות השלישית מימין של המילה הראשונה. אחרת, כתבו את האות השנייה משמאל של המילה השלישית.",
      choices: ["י", "ר", "ה", "נ"],
      answer: "י",
      explain: "בחיפה יש 4 אותיות ובאשקלון 6, אז התנאי לא מתקיים ועוברים ל„נתניה”. משמאל: ה, ואז י.",
    },
    {
      list: ["תשרי", "חשוון", "כסלו", "טבת", "שבט", "אדר"],
      prompt: "מהי האות השלישית משמאל של החודש השני, ואם אין כזו, האות האחרונה של החודש האחרון?",
      choices: ["ח", "ו", "ן", "ר"],
      answer: "ו",
      explain: "כשסופרים ב„חשוון” משמאל: ן, ו, ו. האות השלישית משמאל היא ו.",
    },
    {
      list: ["מחברת", "עיפרון", "מחק", "סרגל", "תיק", "צבע"],
      prompt: "מצאו את המילה עם מספר האותיות הגדול ביותר. מהי האות הרביעית מימין שלה?",
      choices: ["ע", "י", "פ", "ר"],
      answer: "ר",
      explain: "„עיפרון” היא המילה הארוכה ביותר. מימין: ע, י, פ, ר.",
    },
    {
      list: ["אדום", "כחול", "ירוק", "צהוב", "סגול", "כתום"],
      prompt: "אם המילה הרביעית מתחילה באותה אות כמו המילה הראשונה, כתבו את האות האחרונה של המילה החמישית. אחרת, כתבו את האות השנייה מימין של המילה השישית.",
      choices: ["א", "ל", "כ", "ת"],
      answer: "ת",
      explain: "„צהוב” לא מתחיל ב־א, אז עוברים ל„כתום”. מימין: כ, ואז ת.",
    },
    {
      list: ["ניסן", "אייר", "סיוון", "תמוז", "אב", "אלול"],
      prompt: "חברו את מספר האותיות של החודש השלישי ושל החודש החמישי. מהי ספרת האחדות של הסכום?",
      choices: ["5", "6", "7", "2"],
      answer: "7",
      explain: "בסיוון יש 5 אותיות ובאב 2, יחד זה 7.",
    },
    {
      list: ["בוקר", "צהריים", "ערב", "לילה", "חצות"],
      prompt: "קחו את המילה שאחרי המילה עם הכי מעט אותיות. מהי האות השלישית מימין שלה?",
      choices: ["ל", "י", "ר", "ה"],
      answer: "ל",
      explain: "המילה הכי קצרה היא „ערב”, ומיד אחריה מגיעה „לילה”. מימין: ל, י, ל. האות השלישית היא ל.",
    },
    {
      list: ["דלת", "חלון", "קיר", "גג", "מרפסת", "מסדרון"],
      prompt: "אם מספר האותיות במילה האחרונה זוגי, כתבו את האות הראשונה מימין של המילה שלפני האחרונה. אחרת, כתבו את האות האחרונה של המילה השלישית.",
      choices: ["מ", "ר", "ק", "ן"],
      answer: "מ",
      explain: "ב„מסדרון” יש 6 אותיות (מספר זוגי), אז בודקים את המילה שלפני האחרונה, „מרפסת”. האות הראשונה שלה מימין היא מ.",
    },
    {
      list: ["שני", "שלישי", "רביעי", "חמישי", "שישי"],
      prompt: "מהי האות שנמצאת מיד משמאל לאות האמצעית במילה הרביעית?",
      choices: ["ח", "מ", "י", "ש"],
      answer: "ש",
      explain: "המילה הרביעית היא „חמישי” (ח־מ־י־ש־י). האות האמצעית היא י, ומיד משמאלה נמצאת ש.",
    },
    {
      list: ["אוקטובר", "נובמבר", "דצמבר", "ינואר", "פברואר"],
      prompt: "אם בחודש השלישי יש יותר אותיות מאשר בראשון, כתבו את האות הרביעית משמאל של החודש השני. אחרת כתבו את האות הראשונה מימין של החודש הרביעי.",
      choices: ["מ", "ב", "ר", "י"],
      answer: "י",
      explain: "בדצמבר יש 5 אותיות ובאוקטובר 7, אז התנאי לא מתקיים. האות הראשונה מימין ב„ינואר” היא י.",
    },
    {
      list: ["ספר", "עיתונים", "חוברת", "דף", "אנציקלופדיה"],
      prompt: "סדרו את המילים לפי מספר אותיות עולה ובחרו את האות השנייה מימין של המילה האמצעית בסדר החדש.",
      choices: ["ע", "י", "ח", "ו"],
      answer: "ו",
      explain: "בסדר עולה: דף (2), ספר (3), חוברת (5), עיתונים (7), אנציקלופדיה (11). המילה האמצעית היא „חוברת”, ומימין: ח, ואז ו.",
    },
    {
      list: ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"],
      prompt: "מהי האות השנייה מימין של היום האחרון ברשימה?",
      choices: ["ש", "ב", "ת", "י"],
      answer: "ב",
      explain: "היום האחרון ברשימה הוא שבת. מימין: ש, ואז ב.",
    },
    {
      list: ["תפוח", "בננה", "אגס", "תות", "אבטיח", "שזיף"],
      prompt: "מצאו את המילה הארוכה ביותר. אם מספר האותיות שלה אי־זוגי, כתבו את האות האמצעית שלה. אחרת את האות האחרונה שלה.",
      choices: ["ב", "ט", "י", "ח"],
      answer: "ט",
      explain: "„אבטיח” היא הארוכה ביותר (5 אותיות, אי־זוגי), והאות האמצעית שלה היא ט.",
    },
    {
      list: ["כלב", "חתול", "ארנב", "סוס", "פרה", "כבשה"],
      prompt: "אם במילה השלישית יש מספר זוגי של אותיות, כתבו את האות השנייה משמאל של המילה החמישית. אחרת כתבו את האות הראשונה מימין של המילה השישית.",
      choices: ["פ", "ר", "כ", "ה"],
      answer: "ר",
      explain: "ב„ארנב” יש 4 אותיות (זוגי), אז מסתכלים על „פרה” משמאל: ה, ואז ר.",
    },
    {
      list: ["שולחן", "כיסא", "ארון", "מדף", "מיטה", "ספה"],
      prompt: "חברו את מספר האותיות של המילה הראשונה ושל המילה הרביעית. מהי האות במקום מספר הסכום מימין במילה השנייה? אם אין, כתבו את האות האחרונה של המילה השלישית.",
      choices: ["כ", "י", "ס", "ן"],
      answer: "ן",
      explain: "שולחן (5) + מדף (3) = 8. ב„כיסא” אין אות שמינית, אז עוברים לכלל החלופי: האות האחרונה של „ארון” היא ן.",
    },
    {
      list: ["אביב", "קיץ", "סתיו", "חורף"],
      prompt: "מהי האות השנייה מימין של העונה השלישית?",
      choices: ["ס", "ת", "י", "ו"],
      answer: "ת",
      explain: "העונה השלישית היא סתיו. מימין: ס, ואז ת.",
    },
    {
      list: ["פנס", "אור", "נר", "זרקור", "פנס רחוב"],
      prompt: "התעלמו מהמילה האחרונה. מבין הארבע הראשונות, בחרו את הארוכה ביותר וכתבו את האות השלישית מימין שלה.",
      choices: ["ז", "ר", "ק", "ו"],
      answer: "ק",
      explain: "בארבע המילים הראשונות, „זרקור” היא הארוכה ביותר. מימין: ז, ר, ק.",
    },
  ],

  pairs: [],

  numbers: [
    { seq: [3, 5, 9, 17, 33], choices: ["49", "57", "65", "66"], answer: "65", explain: "בכל צעד מכפילים את המספר הקודם ב־2 ומורידים 1." },
    { seq: [2, 3, 5, 9, 17], choices: ["25", "31", "33", "34"], answer: "33", explain: "ההפרשים מוכפלים בכל פעם: מוסיפים 1, אחר כך 2, 4, 8, ולבסוף 16." },
    { seq: [1, 2, 6, 24, 120], choices: ["240", "360", "600", "720"], answer: "720", explain: "מכפילים במספר שעולה בכל צעד: קודם ב־2, אחר כך ב־3, ב־4, ב־5, ולבסוף ב־6." },
    { seq: [2, 10, 4, 12, 6, 14], choices: ["8", "16", "7", "18"], answer: "8", explain: "מסתתרות כאן שתי סדרות שזורות: האחת עולה 2, 4, 6, 8, והשנייה עולה 10, 12, 14." },
    { seq: [81, 64, 49, 36], choices: ["25", "24", "30", "16"], answer: "25", explain: "אלה ריבועים של מספרים יורדים: 9², 8², 7², 6², והבא בתור הוא 5²." },
    { seq: [4, 7, 13, 25, 49], choices: ["73", "85", "97", "98"], answer: "97", explain: "בכל צעד מכפילים את המספר הקודם ב־2 ומורידים 1." },
    { seq: [5, 6, 8, 11, 15], choices: ["18", "19", "20", "21"], answer: "20", explain: "ההפרשים גדלים ב־1 בכל פעם: מוסיפים 1, 2, 3, 4, ובסוף 5." },
    { seq: [100, 96, 88, 76, 60], choices: ["44", "40", "48", "36"], answer: "40", explain: "מורידים בכל צעד כפולה של 4: פחות 4, 8, 12, 16, ולבסוף 20." },
    { seq: [7, 10, 16, 28, 52], choices: ["90", "100", "98", "104"], answer: "100", explain: "בכל צעד מכפילים את המספר הקודם ב־2 ומורידים 4." },
    { seq: [1, 4, 10, 22, 46], choices: ["92", "94", "90", "88"], answer: "94", explain: "בכל צעד מכפילים את המספר הקודם ב־2 ומוסיפים 2." },
    { seq: [3, 4, 7, 11, 18, 29], choices: ["46", "47", "48", "45"], answer: "47", explain: "כל מספר הוא הסכום של שני המספרים שלפניו." },
    { seq: [8, 6, 9, 5, 10, 4], choices: ["11", "12", "3", "7"], answer: "11", explain: "שתי סדרות שזורות: אחת עולה (8, 9, 10, 11) והשנייה יורדת (6, 5, 4)." },
    { seq: [64, 32, 16, 8], choices: ["2", "4", "6", "1"], answer: "4", explain: "בכל צעד מחלקים את המספר ב־2." },
    { seq: [2, 6, 12, 20, 30], choices: ["40", "42", "44", "36"], answer: "42", explain: "ההפרשים עולים בקפיצות של 2: מוסיפים 4, 6, 8, 10, ולבסוף 12." },
    { seq: [5, 15, 10, 30, 15, 45], choices: ["20", "25", "30", "60"], answer: "20", explain: "שתי סדרות שזורות: אחת בקפיצות של 5 (5, 10, 15, 20) והשנייה בקפיצות של 15 (15, 30, 45)." },
    { seq: [9, 16, 25, 36], choices: ["45", "49", "48", "64"], answer: "49", explain: "אלה ריבועים של מספרים עולים: 3², 4², 5², 6², והבא הוא 7²." },
    { seq: [1, 2, 2, 4, 8, 32], choices: ["64", "128", "256", "16"], answer: "256", explain: "כל מספר הוא המכפלה של שני המספרים שלפניו." },
    { seq: [50, 45, 39, 32, 24], choices: ["15", "16", "14", "17"], answer: "15", explain: "מורידים בכל צעד מספר שגדל ב־1: פחות 5, 6, 7, 8, ולבסוף 9." },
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
      explain: "הצורה מסתובבת ב־45° בכל צעד, המילוי מתחלף, והנקודות עולות אחת בכל שני צעדים. לכן הבאה היא צורה ריקה ב־225° עם 3 נקודות.",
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
      explain: "יש כאן מחזור של 4 צורות, ונקודה מופיעה רק בצורות שבמקומות הזוגיים. אחרי משולש מלא חוזר ריבוע ריק עם נקודה.",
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
      explain: "הגודל עולה תמיד, בעוד הצבע ומספר הנקודות משתנים כל שני צעדים. לכן הבאה היא צורה שחורה, גדולה יותר, עם 3 נקודות.",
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
      explain: "החץ מסתובב ב־90° בכל צעד, ונקודה מופיעה רק כשהוא ב־90° או ב־270°. הבא שוב ב־90° עם נקודה.",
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
      explain: "הגודל גדל בכל צעד, והצבע, הכיוון ומספר הנקודות מתחלפים יחד. הבאה היא כתומה, מופנית למעלה, גדולה יותר ועם נקודה אחת.",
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
      explain: "המשושה קטן בכל צעד, המילוי מתחלף, והנקודות עוברות בין 3 ל־2. הבא הוא משושה מלא, קטן יותר, עם 2 נקודות.",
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
      explain: "ריבוע ועיגול מתחלפים, והצבע משתנה כל שני צעדים. הריבוע מסתובב ב־45° בכל פעם שהוא מופיע, ולעיגול תמיד יש נקודה. הבא הוא עיגול כחול עם נקודה.",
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
      explain: "הגודל עולה, המילוי מתחלף, והנקודות עולות בכל שני צעדים. הבאה היא צורה מלאה עם 3 נקודות.",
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
      explain: "סיבוב של 90° בכל צעד, ומספר הנקודות מתחלף בין 2 ל־1. הבאה שוב כלפי מעלה, עם 2 נקודות.",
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
      explain: "הריבוע גדל בכל צעד, והנקודה מופיעה רק במקומות הזוגיים. הבא גדול יותר עם נקודה.",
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
      explain: "עיגול ואז ריבוע באותו צבע ובאותו מספר נקודות; בזוג הבא מוסיפים נקודה ומחליפים צבע. הבא הוא ריבוע כתום עם 2 נקודות.",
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
      explain: "הסיבוב קופץ ב־90° מאלכסון לאלכסון, ומספר הנקודות מתחלף. הבא חוזר ל־45° עם נקודה אחת.",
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
      explain: "מספר הצלעות יורד ב־1 בכל צעד, ובמקביל מתווספת נקודה. אחרי המשולש מגיע עיגול עם 5 נקודות.",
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
      explain: "הצורות באות בזוגות: גדולה עם 2 נקודות, ואחריה קטנה עם נקודה אחת באותה זווית, ובין זוג לזוג הזווית גדלה ב־45°. הבאה קטנה ב־90° עם נקודה אחת.",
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
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: מימין ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [2, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "hard",
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: מימין ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: משמאל ומלמטה.",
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
      explain: "עיגול נותן LMN, ואז ריבוע הופך את הסדר ל־NML.",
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
      explain: "אף אחד מהמסלולים שבאפשרויות לא מגיע ל־QRSQ.",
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
      explain: "משולש הופך את המילה ל־XY, ואז עיגול מחליף בין הקצוות ומחזיר YX.",
    },
    {
      diagram: "up",
      prompt: [{ text: "KLMN" }, { text: "?" }, { text: "NLKM" }],
      choices: ["עיגול", "משולש", "משולש → עיגול", "אף תשובה לא נכונה"],
      answer: "אף תשובה לא נכונה",
      explain: "אף אחת מהאפשרויות לא נותנת NLKM.",
    },
    {
      diagram: "simple",
      prompt: [{ text: "RSTU" }, { token: "square" }, { token: "circle" }, { text: "?" }],
      choices: ["UTSR", "TSR", "SRUT", "אף תשובה לא נכונה"],
      answer: "TSR",
      explain: "ריבוע הופך את המילה ל־UTSR, ועיגול מוריד את האות הראשונה, ונשאר TSR.",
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
      explain: "עיגול מחליף קצוות (STUV → VTUS), ואז משולש הופך את הסדר ל־SUTV.",
    },
  ],

  nabiya: [
    {
      prompt: "מתכון: מים 20, חנקן 20, זרחן 20, אשלגן 20, מגן 20. האם הקלט תקין?",
      choices: ["כן", "לא", "רק אם המשטח ריק", "רק במצב דחוף"],
      answer: "כן",
      explain: "כל הערכים חיוביים או אפס והסכום מגיע בדיוק ל־100, ולכן המתכון תקין לגמרי.",
    },
    {
      prompt: "מתכון: מים 30, חנקן 25, זרחן 25, אשלגן 15, מגן 10. מה יוצג בלוח?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "הסכום הוא 30 + 25 + 25 + 15 + 10 = 105, מעל 100, ולכן מתקבלת שגיאה.",
    },
    {
      prompt: "מתכון: מים 10, חנקן 10, זרחן 5, אשלגן 5, מגן 5. כל הצינורות פתוחים. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "אזהרה",
      explain: "הסכום הוא 35 (מתחת ל־40), אז מופיעה אזהרה, אבל המערכת עדיין רצה.",
    },
    {
      prompt: "מתכון עם סכום 80, כל הצינורות פתוחים. כמה אחוזי אוויר יש במתכון?",
      choices: ["0", "20", "80", "100"],
      answer: "20",
      explain: "100 פחות 80 משאיר 20% אוויר.",
    },
    {
      prompt: "המתכון דורש מגן 15, אבל צינור מגן סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקיעה",
      explain: "המתכון דורש רכיב שהצינור שלו סגור, ולכן המערכת נתקעת.",
    },
    {
      prompt: "מים 0, חנקן 40, זרחן 30, אשלגן 20, מגן 10. צינור מים סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "מכיוון שנדרשים 0 מים, סגירת צינור המים לא מפריעה. הסכום הוא 100, אז הכול תקין.",
    },
    {
      prompt: "ערך אחד במתכון הוא 12.5. שאר הערכים שלמים והסכום 90. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "לפי המפרט, כל ערך במתכון חייב להיות מספר שלם.",
    },
    {
      prompt: "שתיל תופס 8 תאים. במשטח פנויים 6 תאים. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקיעה",
      explain: "חסרים תאים פנויים במשטח, ולכן מתקבלת תקיעה.",
    },
    {
      prompt: "שתיל מסודר כ־2×4 תאים. משנים ל־4×2 תאים. מה קורה לערכי המתכון?",
      choices: ["הם משתנים ביחס החדש", "הם נשארים זהים", "הם מתאפסים", "רק המגן משתנה"],
      answer: "הם נשארים זהים",
      explain: "יחס הבלוקים משנה רק את צורת הסידור במשטח, ולא את ערכי המתכון במעבד.",
    },
    {
      prompt: "שתיל מסודר כ־2×4. משנים ל־4×2. כמה תאים הוא תופס אחרי השינוי?",
      choices: ["4", "6", "8", "16"],
      answer: "8",
      explain: "2×4 ו־4×2 שניהם 8 תאים, הכמות לא משתנה.",
    },
    {
      prompt: "משטח 4×6, 10 תאים תפוסים, שתיל חדש תופס 12 תאים. המתכון תקין והצינורות פתוחים. מה יקרה?",
      choices: ["המערכת תרוץ", "תקיעה בגלל מקום", "שגיאה", "אזהרה"],
      answer: "המערכת תרוץ",
      explain: "מתוך 24 תאים, 14 פנויים. השתיל דורש 12, אז יש מקום והמערכת תרוץ.",
    },
    {
      prompt: "משטח 4×6, 14 תאים תפוסים, שתיל חדש תופס 12 תאים. מה יקרה?",
      choices: ["המערכת תרוץ", "תקיעה בגלל מקום", "שגיאה בגלל המתכון", "אזהרה בלבד"],
      answer: "תקיעה בגלל מקום",
      explain: "מתוך 24 תאים, רק 10 פנויים. השתיל דורש 12, אז תהיה תקיעה בגלל חוסר מקום.",
    },
    {
      prompt: "מים −5, חנקן 30, זרחן 30, אשלגן 30, מגן 15. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "שגיאה",
      explain: "אסור להזין ערך שלילי, ולכן מופיעה שגיאה.",
    },
    {
      prompt: "סכום המתכון 55, כל הצינורות פתוחים, ויש מקום במשטח. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "הסכום 55 נמצא בדיוק בטווח התקין (בין 40 ל־100), בלי צורך באזהרה.",
    },
    {
      prompt: "לפי המפרט, מה בודקים קודם כשמגיע מתכון?",
      choices: ["מקום במשטח", "תקינות המתכון", "מצב הצינורות", "צבע האזהרה"],
      answer: "תקינות המתכון",
      explain: "הסדר הוא: קודם תקינות המתכון, אחר כך צינורות, ובסוף מקום במשטח.",
    },
    {
      prompt: "מתכון לא תקין (סכום 110) וגם אין מקום במשטח. מה יוצג?",
      choices: ["תקיעה", "שגיאה", "אזהרה", "תקין"],
      answer: "שגיאה",
      explain: "בדיקת המתכון קודמת לכול, עוצרים בשגיאה ובכלל לא מגיעים לבדוק מקום במשטח.",
    },
    {
      prompt: "כמה תאים יש במשטח שתילה לפי המפרט הבסיסי?",
      choices: ["12", "18", "24", "36"],
      answer: "24",
      explain: "במשטח 4×6 יש 24 תאים.",
    },
    {
      prompt: "איזה צינור מזין את רכיב המגן?",
      choices: ["צינור מים", "צינור דשן", "צינור מגן", "אף צינור, המעבד מייצר מגן"],
      answer: "צינור מגן",
      explain: "למערכת שלושה צינורות (מים, דשן ומגן), והמגן מגיע מצינור המגן.",
    },
    {
      prompt: "חנקן, זרחן ואשלגן מגיעים מאיזה צינור?",
      choices: ["צינור מים", "צינור דשן", "צינור מגן", "כל אחד מצינור נפרד"],
      answer: "צינור דשן",
      explain: "שלושת הדשנים זורמים יחד בצינור הדשן, והמעבד כבר מפריד ביניהם לפי המתכון.",
    },
    {
      prompt: "שתיל היה 3×3. שינו ל־1×9. האם גודל השתיל במשטח (מספר תאים) השתנה?",
      choices: ["כן, קטן יותר", "כן, גדול יותר", "לא", "רק אם המתכון משתנה"],
      answer: "לא",
      explain: "3×3 = 9 וגם 1×9 = 9, מספר התאים נשאר זהה.",
    },
    {
      prompt: "מה תפקיד לוח החיווי?",
      choices: ["לערבב את המתכון", "להציג מצב הריצה", "לספור תאים פנויים בלבד", "לפתוח צינורות"],
      answer: "להציג מצב הריצה",
      explain: "הלוח מציג את מצב הריצה (תקין, אזהרה, שגיאה או תקיעה) לפי תוצאות הבדיקות.",
    },
    {
      prompt: "מים 40, חנקן 0, זרחן 0, אשלגן 0, מגן 0. צינור דשן סגור. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "המתכון לא דורש דשן בכלל (הכול 0), אז סגירת צינור הדשן לא תוקעת את הריצה. הסכום הוא בדיוק 40, תקין.",
    },
    {
      prompt: "מים 25, חנקן 25, זרחן 25, אשלגן 25, מגן 0. סכום = 100. האם יש אוויר במתכון?",
      choices: ["כן, 25%", "כן, 0% זה אוויר", "לא", "רק אם צינור מגן סגור"],
      answer: "לא",
      explain: "כשהסכום מגיע בדיוק ל־100, לא נשאר מקום לאוויר.",
    },
    {
      prompt: "לפי המפרט, שינוי יחס הבלוקים של השתיל משפיע על:",
      choices: ["ערכי המתכון בלבד", "סידור התאים במשטח בלבד", "גם מתכון וגם מקום", "רק על לוח החיווי"],
      answer: "סידור התאים במשטח בלבד",
      explain: "המעבד קובע את המתכון בנפרד; יחס הבלוקים רק משנה איך התאים מסתדרים במשטח.",
    },
    {
      prompt: "מתכון תקין עם סכום 38, צינורות פתוחים, יש מקום. מה יוצג?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "אזהרה",
      explain: "הסכום מתחת ל־40, אז מופיעה אזהרה, אבל המערכת ממשיכה לרוץ.",
    },
    {
      prompt: "מים 22, חנקן 22, זרחן 22, אשלגן 22, מגן 11. מה הסכום ומה הסטטוס אם הצינורות פתוחים ויש מקום?",
      choices: ["99, תקין", "99, אזהרה", "100, תקין", "101, שגיאה"],
      answer: "99, תקין",
      explain: "22×4 + 11 = 99, בטווח התקין (בין 40 ל־100), ועם 1% אוויר.",
    },
    {
      prompt: "מים 15, חנקן 15, זרחן 5, אשלגן 5, מגן 0. צינור מגן סגור ויש מקום. מה קורה?",
      choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
      answer: "תקין",
      explain: "אין דרישה למגן (0), אז סגירת צינור המגן לא תוקעת את המערכת. הסכום בדיוק 40, תקין.",
    },
  {
    prompt: "מים 50, חנקן 10, זרחן 10, אשלגן 10, מגן 10. סכום?",
    choices: ["80", "90", "100", "110"],
    answer: "90",
    explain: "50 + 10 + 10 + 10 + 10 = 90.",
  },
  {
    prompt: "מתכון עם סכום 90. כמה אחוזי אוויר?",
    choices: ["0", "10", "90", "100"],
    answer: "10",
    explain: "100 פחות 90 משאיר 10% אוויר.",
  },
  {
    prompt: "שתיל 5×2 על משטח ריק 4×6. האם יש מקום?",
    choices: ["כן", "לא", "רק עם אזהרה", "רק אם סכום < 40"],
    answer: "כן",
    explain: "שתיל 5×2 תופס 10 תאים, ובמשטח ריק יש 24, אז יש מקום.",
  },
  {
    prompt: "שתיל 5×5 על משטח ריק 4×6. האם יש מקום?",
    choices: ["כן", "לא", "רק במצב דחוף", "תלוי במתכון"],
    answer: "לא",
    explain: "שתיל 5×5 דורש 25 תאים, ובמשטח יש רק 24, אין מקום.",
  },
  {
    prompt: "ערך חנקן = 101 ושאר הערכים 0. מה יוצג?",
    choices: ["תקין", "אזהרה", "שגיאה", "תקיעה"],
    answer: "שגיאה",
    explain: "הסכום 101 עובר את ה־100 המותר.",
  },
  {
    prompt: "אם המתכון תקין אבל אין מקום, איזה מצב מוצג?",
    choices: ["שגיאה", "אזהרה", "תקיעה", "תקין"],
    answer: "תקיעה",
    explain: "חוסר מקום במשטח נחשב לתקיעה.",
  },
  ],
};

const LEVELS = [
  { id: "easy", title: "סבב קצר", bars: 1 },
  { id: "hard", title: "סבב ארוך", bars: 2 },
];

const DRAW = {
  easy: { examples: 2, test: 10 },
  hard: { examples: 2, test: 12 },
  exam: { examples: 0, test: 20 },
};

// Time for a whole exam part (20 questions).
const EXAM_SECONDS = {
  syntax: 180,
  pairs: 150,
  numbers: 180,
  shapes: 200,
  boxes: 200,
  diagram: 200,
  nabiya: 720,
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

  // pairs: level 1 = exactly 8 chars, level 2 = 10-12 chars.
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
    { make: (len, seed) => randFrom(letters, len, seed), pool: letters, same: "זהה לגמרי, כל התווים במקום.", diff: "יש כאן הבדל בתו אחד." },
    { make: (len, seed) => alternatingMixed(len, seed, seed % 2 === 0), pool: mixed, same: "האותיות והמספרים זהים לכל האורך.", diff: "יש כאן הבדל באות או בספרה אחת." },
    { make: (len, seed) => randFrom(mixed, len, seed), pool: mixed, same: "המחרוזות זהות לגמרי.", diff: "יש כאן הבדל בתו אחד." },
    { make: (len, seed) => hebrewMixed(len, seed), pool: hebrew + digits, same: "האותיות והספרות זהות לגמרי.", diff: "יש כאן הבדל בתו אחד." },
    { make: (len, seed) => randFrom("0123456789", len, seed), pool: "0123456789", same: "כל הספרות זהות.", diff: "יש כאן הבדל בספרה אחת." },
    { make: (len, seed) => randFrom("0123456789", len, seed + 7), pool: "0123456789", same: "כל הספרות זהות.", diff: "יש כאן הבדל בספרה אחת." },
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
    { seq: [2, 4, 8, 16, 32], choices: ["48", "64", "60", "96"], answer: "64", explain: "פשוט מכפילים ב־2 בכל צעד." },
    { seq: [10, 20, 18, 36, 34], choices: ["68", "66", "70", "64"], answer: "68", explain: "שני צעדים שחוזרים על עצמם: מכפילים ב־2, ואז מורידים 2." },
    { seq: [1, 1, 2, 3, 5, 8], choices: ["11", "12", "13", "14"], answer: "13", explain: "סדרת פיבונאצ׳י: כל מספר הוא הסכום של שני המספרים שלפניו." },
    { seq: [90, 80, 71, 63, 56], choices: ["50", "49", "48", "51"], answer: "50", explain: "מורידים בכל פעם 1 פחות: פחות 10, 9, 8, 7, ובסוף 6." },
    { seq: [3, 9, 27, 81], choices: ["162", "243", "324", "108"], answer: "243", explain: "פשוט מכפילים ב־3 בכל צעד." },
    { seq: [4, 5, 9, 14, 23], choices: ["37", "36", "38", "35"], answer: "37", explain: "כל מספר הוא הסכום של שני המספרים שלפניו." },
    { seq: [6, 12, 10, 20, 18], choices: ["36", "34", "30", "28"], answer: "36", explain: "שני צעדים שחוזרים על עצמם: מכפילים ב־2, ואז מורידים 2." },
    { seq: [121, 100, 81, 64], choices: ["49", "48", "36", "50"], answer: "49", explain: "ריבועים של מספרים יורדים: מ־11² עד 8², ולכן הבא הוא 7²." },
    { seq: [2, 5, 11, 23, 47], choices: ["95", "94", "96", "93"], answer: "95", explain: "בכל צעד מכפילים ב־2 ומוסיפים 1." },
    { seq: [40, 39, 37, 34, 30], choices: ["25", "26", "24", "27"], answer: "25", explain: "מורידים בכל צעד מספר שגדל ב־1: פחות 1, 2, 3, 4, ובסוף 5." },
    { seq: [7, 14, 15, 30, 31], choices: ["62", "61", "60", "63"], answer: "62", explain: "שני צעדים שחוזרים על עצמם: מכפילים ב־2, ואז מוסיפים 1." },
    { seq: [1, 3, 7, 15, 31], choices: ["63", "62", "60", "64"], answer: "63", explain: "בכל צעד מכפילים ב־2 ומוסיפים 1." },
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
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [1, 1, 1], [2, 1, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: מימין ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0],
        [1, 1, 1], [1, 2, 1],
      ],
      target: [1, 1, 1],
      level: "easy",
      explain: "נוגעת בפאה שלמה ב־2 תיבות: משמאל ומלמטה.",
    },
    {
      cubes: [
        [0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [3, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 0], [3, 2, 0],
        [2, 1, 1], [3, 1, 1], [2, 2, 1],
      ],
      target: [2, 1, 1],
      level: "hard",
      explain: "נוגעת בפאה שלמה ב־3 תיבות: מימין, משמאל ומלמטה.",
    },
  ];
  QUESTIONS.boxes.push(...extraBoxes);

  const extraSyntax = [
    {
      list: ["כלב", "ציפור", "דג", "סוס", "חתול"],
      prompt: "מהי האות השנייה משמאל של המילה האמצעית?",
      choices: ["ד", "ג", "צ", "י"],
      answer: "ד",
      explain: "המילה האמצעית היא „דג”. משמאל: ג, ואז ד.",
    },
    {
      list: ["אחד", "שתיים", "שלוש", "ארבע", "חמש"],
      prompt: "אם במילה הראשונה מספר זוגי של אותיות, כתבו את האות האחרונה של המילה הרביעית. אחרת, האות הראשונה מימין של השנייה.",
      choices: ["ע", "ב", "ש", "ת"],
      answer: "ש",
      explain: "ב„אחד” יש 3 אותיות (אי־זוגי), אז לוקחים את האות הראשונה מימין של „שתיים”: ש.",
    },
    {
      list: ["חלון", "דלת", "קיר", "רצפה", "תקרה"],
      prompt: "מהי האות השלישית מימין של המילה הארוכה ביותר?",
      choices: ["ח", "ל", "ו", "ן"],
      answer: "ו",
      explain: "המילים הארוכות ברשימה הן בנות 4 אותיות (חלון, רצפה, תקרה). אם לוקחים את הראשונה מביניהן, „חלון”, האות השלישית מימין היא ו.",
    },
  ];
  // Fix the messy syntax question - rewrite cleanly
  extraSyntax[2] = {
    list: ["חלון", "דלת", "קיר", "רצפה", "תקרה"],
    prompt: "מהי האות השנייה מימין של המילה 'תקרה'?",
    choices: ["ת", "ק", "ר", "ה"],
    answer: "ק",
    explain: "„תקרה” מימין: ת, ק, ר, ה. האות השנייה מימין היא ק.",
  };
  QUESTIONS.syntax.push(...extraSyntax);

  // --- enlarge short banks so draws repeat less ---
  const syntaxSets = [
    ["שמש", "ירח", "כוכב", "ענן", "גשם"],
    ["לחם", "חלב", "גבינה", "ביצה", "יוגורט"],
    ["אדום", "ירוק", "כחול", "צהוב", "לבן"],
    ["כיסא", "שולחן", "ארון", "מיטה", "ספה"],
    ["כלב", "חתול", "סוס", "פרה", "כבשה"],
    ["ירושלים", "חיפה", "אשדוד", "אילת", "נתניה"],
    ["ראשון", "שני", "שלישי", "רביעי", "חמישי"],
    ["אביב", "קיץ", "סתיו", "חורף", "עונה"],
  ];
  // Four different letters with the answer among them, in a fixed order that moves the answer around
  // (the same order on every load, so the sample exam stays fixed).
  const FILL_LETTERS = "אבגדהוזחטיכלמנסעפצקרשת";
  const letterChoices = (answer, candidates, seed) => {
    const out = [answer];
    for (const c of [...candidates, ...FILL_LETTERS]) {
      if (out.length === 4) break;
      if (c && c !== " " && !out.includes(c)) out.push(c);
    }
    const shift = seed % 4;
    return out.slice(shift).concat(out.slice(0, shift));
  };
  syntaxSets.forEach((list, i) => {
    const third = list[2];
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות הראשונה מימין של המילה השלישית?",
      choices: letterChoices(third[0], [list[0][0], list[1][0], list[3][0], third[1]], i),
      answer: third[0],
      explain: `המילה השלישית היא „${third}”. האות הראשונה מימין היא ${third[0]}.`,
    });
    const first = list[0];
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות האחרונה של המילה הראשונה?",
      choices: letterChoices(first.slice(-1), [list[1].slice(-1), list[2].slice(-1), list[3].slice(-1), first[0]], i + 1),
      answer: first.slice(-1),
      explain: `המילה הראשונה היא „${first}”. האות האחרונה שלה היא ${first.slice(-1)}.`,
    });
    // Second from the left = the letter before the last one.
    const fourth = list[3];
    const secondFromLeft = fourth[fourth.length - 2];
    QUESTIONS.syntax.push({
      list,
      prompt: "מהי האות השנייה משמאל של המילה הרביעית?",
      choices: letterChoices(secondFromLeft, [fourth[1], fourth[0], fourth.slice(-1), list[4][list[4].length - 2]], i + 2),
      answer: secondFromLeft,
      explain: `המילה הרביעית היא „${fourth}”. משמאל: ${fourth.slice(-1)}, ואז ${secondFromLeft}.`,
    });
    // Only when one word is clearly the longest.
    const max = Math.max(...list.map((w) => w.length));
    const longestWords = list.filter((w) => w.length === max);
    if (longestWords.length === 1) {
      const longest = longestWords[0];
      const odd = longest.length % 2 === 1;
      const answer = odd ? longest[(longest.length - 1) / 2] : longest[longest.length - 2];
      QUESTIONS.syntax.push({
        list,
        prompt: "מהי האות האמצעית של המילה הארוכה ביותר? אם אין אמצע מדויק, האות שלפני האחרונה.",
        choices: letterChoices(answer, [longest[0], longest.slice(-1), longest[1]], i + 3),
        answer,
        explain: odd
          ? `המילה הארוכה ביותר היא „${longest}” (${longest.length} אותיות), והאות האמצעית שלה היא ${answer}.`
          : `המילה הארוכה ביותר היא „${longest}”. יש בה ${longest.length} אותיות, אז אין אמצע מדויק, והאות שלפני האחרונה היא ${answer}.`,
      });
    }
  });

  QUESTIONS.numbers.push(
    { seq: [3, 6, 12, 24, 48], choices: ["72", "84", "96", "90"], answer: "96", explain: "מכפילים ב־2 בכל צעד." },
    { seq: [5, 10, 20, 40], choices: ["60", "70", "80", "90"], answer: "80", explain: "מכפילים ב־2 בכל צעד." },
    { seq: [9, 7, 12, 10, 15], choices: ["13", "12", "11", "14"], answer: "13", explain: "חוזרים על דפוס של שני צעדים: מורידים 2, ואז מוסיפים 5." },
    { seq: [1, 4, 9, 16, 25], choices: ["30", "35", "36", "49"], answer: "36", explain: "אלה ריבועים עולים מ־1² עד 5², ולכן הבא הוא 6²." },
    { seq: [2, 3, 5, 8, 12], choices: ["16", "17", "18", "15"], answer: "17", explain: "ההפרשים גדלים ב־1 בכל צעד: מוסיפים 1, 2, 3, 4, ובסוף 5." },
    { seq: [80, 70, 61, 53, 46], choices: ["40", "39", "38", "41"], answer: "40", explain: "מורידים בכל פעם 1 פחות: פחות 10, 9, 8, 7, ובסוף 6." },
    { seq: [4, 12, 8, 24, 16], choices: ["48", "32", "40", "36"], answer: "48", explain: "לסירוגין: מכפילים ב־3, ואז מכפילים בשני שליש (×2/3)." },
    { seq: [11, 22, 18, 36, 32], choices: ["64", "60", "68", "56"], answer: "64", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־2, ואז מורידים 4." },
    { seq: [1, 2, 4, 7, 11], choices: ["15", "16", "14", "18"], answer: "16", explain: "ההפרשים גדלים ב־1 בכל צעד: 1, 2, 3, 4, ובסוף 5." },
    { seq: [100, 50, 52, 26, 28], choices: ["14", "16", "12", "18"], answer: "14", explain: "חוזרים על דפוס של שני צעדים: מחלקים ב־2, ואז מוסיפים 2." },
    { seq: [6, 9, 15, 24, 39], choices: ["60", "63", "54", "48"], answer: "63", explain: "כל מספר הוא הסכום של שני המספרים שלפניו." },
    { seq: [2, 6, 5, 15, 14], choices: ["42", "40", "28", "30"], answer: "42", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־3, ואז מורידים 1." },
    { seq: [13, 16, 22, 31, 43], choices: ["56", "58", "54", "60"], answer: "58", explain: "ההפרשים קופצים ב־3 בכל צעד: מוסיפים 3, 6, 9, 12, ובסוף 15." },
    { seq: [7, 21, 18, 54, 51], choices: ["153", "150", "147", "162"], answer: "153", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־3, ואז מורידים 3." },
    { seq: [8, 16, 13, 26, 23], choices: ["46", "45", "44", "48"], answer: "46", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־2, ואז מורידים 3." },
    { seq: [45, 44, 42, 39, 35], choices: ["30", "29", "28", "31"], answer: "30", explain: "מורידים בכל צעד מספר שגדל ב־1: פחות 1, 2, 3, 4, ובסוף 5." },
    { seq: [3, 5, 15, 17, 51], choices: ["53", "55", "52", "54"], answer: "53", explain: "חוזרים על דפוס של שני צעדים: מוסיפים 2, ואז מכפילים ב־3." },
    { seq: [2, 6, 18, 54], choices: ["108", "162", "160", "148"], answer: "162", explain: "×3." },
    { seq: [20, 10, 12, 6, 8], choices: ["3", "4", "5", "6"], answer: "4", explain: "חוזרים על דפוס של שני צעדים: מחלקים ב־2, ואז מוסיפים 2." },
    { seq: [9, 18, 16, 32, 30], choices: ["60", "58", "62", "56"], answer: "60", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־2, ואז מורידים 2." },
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
      explain: "המילוי מתחלף, הסיבוב גדל ב־45°, הגודל עולה, והנקודות עולות בכל שני צעדים.",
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
      explain: "מחזור של שתי צורות, כשלכל אחת מילוי ונקודה קבועים משלה.",
    });
  }

  // boxes expansions, solid stacks only (every upper cube sits on one below)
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
  // Per configuration, by touch count: keep “1” rare, most items 2-3.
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
    // "Cross" mode packs the mark with neighbors on every side to reach 4-5.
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

  // diagram expansions, answers follow the legend of each diagram type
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
  // the red roof, then it is clear they are on the same row. With a box above the red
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

// A short, stable name for a question (a 32-bit hash of its content). An edited question counts as a new one.
const questionKeys = new WeakMap();
function questionKey(sectionId, question) {
  if (question.seenKey) return question.seenKey;
  if (!questionKeys.has(question)) {
    const text = questionFingerprint(sectionId, question);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    questionKeys.set(question, (hash >>> 0).toString(36));
  }
  return questionKeys.get(question);
}

// Random order, but new items first, and then the ones met longest ago.
// rank: -1 = never met, otherwise the place in the list of met questions (higher = more recent).
function freshFirst(list, rank) {
  return shuffleList(list)
    .map((item) => ({ item, rank: rank(item) }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ item }) => item);
}

function seenRank(sectionId) {
  const places = new Map(seenIn(sectionId).map((key, index) => [key, index]));
  return (question) => places.get(questionKey(sectionId, question)) ?? -1;
}

// In these topics the answers are a fixed list (line א to ה, the states of the panel), so their order stays.
const FIXED_CHOICES = new Set(["instructions", "nabiya"]);
const LAST_CHOICE = "אף תשובה לא נכונה";

// Explanations that go over the answers one by one ("באפשרות 2 …") follow the new order, with the letters on the buttons.
function explainInOrder(explain, order) {
  const sentence = /באפשרות (\d)([^.]*\.)/g;
  const about = [...String(explain || "").matchAll(sentence)]
    .map((match) => ({ place: order.indexOf(Number(match[1]) - 1), rest: match[2] }))
    .sort((a, b) => a.place - b.place);
  if (!about.length) return explain;
  return String(explain).replace(sentence, () => {
    const { place, rest } = about.shift();
    return `באפשרות ${"אבגדהוזח"[place]}׳${rest}`;
  });
}

// A copy of the question with its answers in a new order. The answer is either the text itself or its place.
function shuffleChoices(sectionId, question) {
  if (!Array.isArray(question.choices) || FIXED_CHOICES.has(sectionId)) return question;
  const places = question.choices.map((_, index) => index);
  const isLast = (index) => question.choices[index] === LAST_CHOICE;
  const order = shuffleList(places.filter((index) => !isLast(index))).concat(places.filter(isLast));
  return {
    ...question,
    seenKey: questionKey(sectionId, question),
    choices: order.map((index) => question.choices[index]),
    explain: explainInOrder(question.explain, order),
    answer: typeof question.answer === "number" ? order.indexOf(question.answer) : question.answer,
  };
}

// Diagram questions come in groups that share one diagram; keep each group together.
function drawDiagramSession(level, draw) {
  const groups = new Map();
  questionsForLevel("diagram", level).forEach((question) => {
    const id = JSON.stringify(question.diagram);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(question);
  });
  const rank = seenRank("diagram");
  const pool = freshFirst([...groups.values()], (group) => Math.max(...group.map(rank)));
  const examples = draw.examples ? pool.shift().slice(0, draw.examples) : [];
  const picked = [];
  let left = draw.test;
  pool.forEach((group) => {
    if (left <= 0) return;
    picked.push(group.slice(0, left));
    left -= group.length;
  });
  return { examples, test: shuffleList(picked).flat() };
}

function sessionDraw(sectionId, level, mode) {
  const section = SECTIONS.find((item) => item.id === sectionId);
  if (section?.session) return mode === "exam" ? section.session.exam : section.session[level === "hard" ? "hard" : "easy"];
  return mode === "exam" ? DRAW.exam : (DRAW[level] || DRAW.hard);
}

function drawSessionQuestions(sectionId, level, mode = "practice") {
  const { examples, test } = pickSessionQuestions(sectionId, level, mode);
  const ready = (list) => list.map((question) => shuffleChoices(sectionId, question));
  return { examples: ready(examples), test: ready(test) };
}

function pickSessionQuestions(sectionId, level, mode) {
  const draw = sessionDraw(sectionId, level, mode);
  if (sectionId === "diagram" && QUESTIONS.diagram.some((question) => question.diagram?.main)) {
    return drawDiagramSession(level, draw);
  }
  const rank = seenRank(sectionId);
  const pool = freshFirst(questionsForLevel(sectionId, level), rank);
  // An exam part is long: when the level's own bank is too small, the other level fills in.
  if (mode === "exam") {
    const own = new Set(pool);
    pool.push(...freshFirst((QUESTIONS[sectionId] || []).filter((question) => !own.has(question)), rank));
  }
  // Code examples can run step by step, so the ones that have steps come first.
  if (sectionId === "csharp" && draw.examples) {
    const shown = pool.filter((question) => question.steps).slice(0, draw.examples);
    pool.splice(0, pool.length, ...shown, ...pool.filter((question) => !shown.includes(question)));
  }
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
  // Never pad with repeats, better a slightly shorter stage than duplicates.
  const exampleCount = Math.min(draw.examples, picked.length);
  return {
    examples: picked.slice(0, exampleCount),
    test: shuffleList(picked.slice(exampleCount, exampleCount + draw.test)),
  };
}

expandQuestionBanks();
filterFairBoxesQuestions();
assignQuestionLevels();

// More hard series. Added after the levels were set, so the older series keep theirs.
QUESTIONS.numbers.push(
  { level: "hard", seq: [4, 12, 7, 21, 16, 48], choices: ["39", "43", "48", "53"], answer: "43", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־3, ואז מורידים 5." },
  { level: "hard", seq: [5, 10, 13, 26, 29, 58], choices: ["58", "61", "64", "67"], answer: "61", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־2, ואז מוסיפים 3." },
  { level: "hard", seq: [96, 48, 56, 28, 36], choices: ["14", "18", "22", "26"], answer: "18", explain: "חוזרים על דפוס של שני צעדים: מחלקים ב־2, ואז מוסיפים 8." },
  { level: "hard", seq: [6, 10, 20, 24, 48, 52], choices: ["100", "104", "108", "164"], answer: "104", explain: "חוזרים על דפוס של שני צעדים: מוסיפים 4, ואז מכפילים ב־2." },
  { level: "hard", seq: [3, 12, 6, 24, 18], choices: ["66", "72", "74", "78"], answer: "72", explain: "חוזרים על דפוס של שני צעדים: מכפילים ב־4, ואז מורידים 6." },
  { level: "hard", seq: [120, 60, 56, 28, 24], choices: ["10", "12", "14", "16"], answer: "12", explain: "חוזרים על דפוס של שני צעדים: מחלקים ב־2, ואז מורידים 4." },
  { level: "hard", seq: [2, 5, 14, 41, 122], choices: ["355", "364", "365", "366"], answer: "365", explain: "בכל צעד מכפילים ב־3 ומורידים 1." },
  { level: "hard", seq: [1, 5, 17, 53, 161], choices: ["479", "483", "485", "487"], answer: "485", explain: "בכל צעד מכפילים ב־3 ומוסיפים 2." },
  { level: "hard", seq: [6, 7, 9, 13, 21, 37], choices: ["64", "69", "70", "74"], answer: "69", explain: "בכל צעד מכפילים ב־2 ומורידים 5." },
  { level: "hard", seq: [3, 10, 24, 52, 108], choices: ["216", "220", "224", "226"], answer: "220", explain: "בכל צעד מכפילים ב־2 ומוסיפים 4." },
  { level: "hard", seq: [5, 9, 17, 29, 45], choices: ["61", "63", "65", "69"], answer: "65", explain: "ההפרשים קופצים ב־4 בכל צעד: מוסיפים 4, 8, 12, 16, ובסוף 20." },
  { level: "hard", seq: [90, 87, 82, 75, 66, 55], choices: ["40", "42", "44", "45"], answer: "42", explain: "מורידים בכל צעד מספר שגדל ב־2: פחות 3, 5, 7, 9, 11, ובסוף 13." },
  { level: "hard", seq: [9, 12, 18, 30, 54], choices: ["90", "98", "102", "114"], answer: "102", explain: "ההפרשים מוכפלים ב־2: מוסיפים 3, 6, 12, 24, ובסוף 48." },
  { level: "hard", seq: [4, 6, 12, 30, 84], choices: ["192", "242", "246", "254"], answer: "246", explain: "ההפרשים מוכפלים ב־3: מוסיפים 2, 6, 18, 54, ובסוף 162." },
  { level: "hard", seq: [200, 194, 182, 158, 110], choices: ["10", "14", "18", "24"], answer: "14", explain: "ההפרשים מוכפלים ב־2: מורידים 6, 12, 24, 48, ובסוף 96." },
  { level: "hard", seq: [2, 3, 7, 22, 89], choices: ["441", "445", "446", "450"], answer: "446", explain: "בכל צעד מכפילים במספר שגדל ב־1 ומוסיפים 1: קודם כפול 1, אחר כך כפול 2, 3, 4, ובסוף כפול 5." },
  { level: "hard", seq: [720, 120, 24, 6], choices: ["0", "2", "4", "6"], answer: "2", explain: "מחלקים במספר שקטן בכל צעד: קודם ב־6, אחר כך ב־5, ב־4, ובסוף ב־3." },
  { level: "hard", seq: [2, 7, 4, 14, 8, 21, 16], choices: ["24", "28", "32", "35"], answer: "28", explain: "שתי סדרות שזורות: אחת מוכפלת ב־2 (2, 4, 8, 16) והשנייה עולה ב־7 (7, 14, 21, 28)." },
  { level: "hard", seq: [60, 3, 52, 6, 44, 12, 36], choices: ["18", "24", "28", "30"], answer: "24", explain: "שתי סדרות שזורות: אחת יורדת ב־8 (60, 52, 44, 36) והשנייה מוכפלת ב־2 (3, 6, 12, 24)." },
  { level: "hard", seq: [1, 50, 3, 45, 9, 40, 27], choices: ["30", "35", "36", "81"], answer: "35", explain: "שתי סדרות שזורות: אחת מוכפלת ב־3 (1, 3, 9, 27) והשנייה יורדת ב־5 (50, 45, 40, 35)." },
  { level: "hard", seq: [4, 5, 9, 11, 14, 17, 19], choices: ["21", "23", "24", "25"], answer: "23", explain: "שתי סדרות שזורות: אחת עולה ב־5 (4, 9, 14, 19) והשנייה עולה ב־6 (5, 11, 17, 23)." },
  { level: "hard", seq: [1, 30, 4, 27, 9, 24, 16], choices: ["20", "21", "22", "25"], answer: "21", explain: "שתי סדרות שזורות: אחת היא ריבועים (1², 2², 3², 4²) והשנייה יורדת ב־3 (30, 27, 24, 21)." },
  { level: "hard", seq: [2, 5, 10, 17, 26, 37], choices: ["48", "49", "50", "52"], answer: "50", explain: "אלה ריבועים ועוד 1: 1² ועוד 1, 2² ועוד 1, וכן הלאה. הבא הוא 7² ועוד 1, כלומר 50." },
  { level: "hard", seq: [3, 8, 15, 24, 35], choices: ["45", "46", "48", "49"], answer: "48", explain: "אלה ריבועים פחות 1: 2² פחות 1, 3² פחות 1, וכן הלאה. הבא הוא 7² פחות 1, כלומר 48." },
  { level: "hard", seq: [1, 8, 27, 64], choices: ["81", "100", "125", "128"], answer: "125", explain: "כל מספר הוא מספר עולה בחזקת 3: 1, 2, 3, 4, והבא הוא 5 × 5 × 5 = 125." },
  { level: "hard", seq: [2, 3, 5, 7, 11, 13], choices: ["15", "16", "17", "19"], answer: "17", explain: "אלה המספרים הראשוניים לפי הסדר, כאלה שמתחלקים רק בעצמם וב־1. אחרי 13 מגיע 17." },
  { level: "hard", seq: [2, 3, 6, 10, 17, 28], choices: ["45", "46", "47", "49"], answer: "46", explain: "כל מספר הוא הסכום של שני המספרים שלפניו, ועוד 1." },
  { level: "hard", seq: [1, 1, 2, 4, 7, 13, 24], choices: ["37", "43", "44", "48"], answer: "44", explain: "כל מספר הוא הסכום של שלושת המספרים שלפניו." },
  { level: "hard", seq: [10, 14, 12, 18, 16, 24, 22], choices: ["28", "30", "32", "34"], answer: "32", explain: "לסירוגין: מוסיפים מספר שגדל ב־2 (4, 6, 8, 10), ובין לבין מורידים 2." },
  { level: "hard", seq: [1, 2, 5, 10, 14, 28], choices: ["32", "33", "34", "37"], answer: "33", explain: "לסירוגין: מכפילים ב־2, ואז מוסיפים מספר שגדל ב־1 (3, 4, ובסוף 5)." },
);

// Spreads the right answer evenly over the four places, so its place gives nothing away.
function spreadAnswers(questions) {
  questions.forEach((question, index) => {
    const others = question.choices.filter((choice) => choice !== question.answer).sort((a, b) => a - b);
    others.splice((index + Math.floor(index / 4)) % (others.length + 1), 0, question.answer);
    question.choices = others;
  });
}
spreadAnswers(QUESTIONS.numbers);
