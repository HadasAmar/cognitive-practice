// The information pages: /privacy, /terms, /accessibility and /contact, as complete HTML.
// Adapted from Tamar's theory site and cooking game. They describe what this site really does: when the site starts
// to keep something new about a user, or keeps it somewhere else, update PRIVACY and UPDATED. Not legal advice.
const SITE = "TestTay";
const CONTACT_EMAIL = "tamardevelope@gmail.com"; // the same public address as on the theory site
const UPDATED = "18 בדצמבר 2026";
const FONTS =
  "https://fonts.googleapis.com/css2?family=Secular+One&family=Heebo:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap";

const PRIVACY = {
  title: "מדיניות פרטיות",
  updated: "22 בדצמבר 2026",
  intro: `ב"${SITE}" אנחנו שומרים רק את מה שהאתר באמת צריך כדי לעבוד. בעמוד הזה כתוב בפשטות איזה מידע נאסף, למה, ואיך אפשר לראות אותו, לתקן או למחוק.`,
  sections: [
    ["1. מי אחראי על המידע", [`האתר "${SITE}" פועל באופן עצמאי. בכל שאלה או בקשה בנושא פרטיות אפשר לכתוב לנו ל־${CONTACT_EMAIL} או דרך עמוד "צור קשר".`]],
    ["2. איזה מידע אנחנו אוספים", null, [
      "פרטי ההרשמה: שם מלא, גיל וכתובת מייל. הגיל עוזר לנו להכיר את מי שמתרגלת כאן.",
      "סיסמה: אנחנו שומרים רק גרסה מוצפנת שלה, כך שאף אחד לא יכול לקרוא את הסיסמה עצמה.",
      "כניסה עם Google: אנחנו מקבלים מ־Google רק את השם, כתובת המייל ומזהה החשבון. הסיסמה שלך ב־Google לא מגיעה אלינו.",
      "מנוי: תקופת המנוי, ומועד הבקשה עם הטלפון וההודעה אם נשלח טופס בקשה. בתשלום באשראי נשמרים גם מועד התשלום, הסכום ומזהי הלקוח, התשלום והקבלה ב־SUMIT.",
      "תשלום באשראי מתבצע בדף מאובטח של חברת SUMIT. לצורך התשלום והפקת הקבלה נמסרים לה השם, כתובת המייל ומזהה החשבון. פרטי הכרטיס לא עוברים דרך האתר ולא נשמרים בו.",
      "היסטוריית התרגול: הסבבים והמבחנים, הציונים והזמנים, ואילו שאלות כבר הופיעו לך.",
      "מועדי הרשמה וכניסה.",
      'פניות שנשלחות בעמוד "צור קשר": השם, המייל (אם נכתב) ותוכן הפנייה. כשהשולחת מחוברת, נשמר גם החשבון שממנו נשלחה.',
      "כתובת IP: משמשת לזמן קצר כדי לחסום ניסיונות פריצה והצפה, ולא נשמרת במסד הנתונים. חברת האחסון של האתר עשויה לשמור רישומים טכניים משלה.",
    ]],
    ["3. למה המידע משמש", null, [
      "לפתיחת החשבון, לשמירת ההתקדמות ולהצגת הגרפים.",
      "להצעות תרגול לפי מה שכבר תרגלת, ולבחירת שאלות שעוד לא ראית.",
      "לשליחת מייל אימות, מייל לאיפוס סיסמה והודעה על פתיחת מנוי.",
      "לגביית התשלום על המנוי, להפקת קבלה ולטיפול בבקשות מנוי.",
      "למענה לפניות.",
      "לאבטחה, לתפעול ולשיפור האתר.",
    ]],
    ["4. האם חייבים למסור מידע", ["אין חובה בחוק למסור מידע. אפשר לעשות מבחן לדוגמה בלי להירשם, אבל כדי לתרגל ולשמור התקדמות צריך חשבון ומנוי."]],
    ["5. עוגיות", [
      "האתר משתמש בעוגייה אחת, שזוכרת שאת מחוברת עד 30 יום. היסטוריית התרגול נשמרת בחשבון.",
      "את המבחן לדוגמה אנחנו סופרים בלי לשמור שום פרט מזהה: כמה התחילו אותו וכמה סיימו. כדי לא לספור את אותו דפדפן פעמיים, נשמר בדפדפן סימון קטן שהמבחן כבר נעשה בו. הסימון לא מזהה אותך, ואפשר למחוק אותו בניקוי נתוני האתר בדפדפן.",
      "באותה דרך אנחנו סופרים גם כניסות לאתר: כמה כניסות היו בכל יום, מאיזה אתר הגיעו (למשל גוגל או אינסטגרם) ומאיזה סוג מכשיר (טלפון, מחשב או טאבלט).",
      "אין באתר פרסומות, ואין עוגיות פרסום או מעקב. בלחיצה על כפתור הכניסה עם Google, חברת Google עשויה להשתמש בעוגיות משלה, לפי מדיניות הפרטיות שלה.",
    ]],
    ["6. מי עוד רואה את המידע", ["מפעילת האתר יכולה לראות, באזור ניהול שפתוח רק לה, את פרטי החשבון, את היסטוריית התרגול ואת הפניות שנשלחו. זה נועד לעזור למי שפונה, לטפל בתקלות ולשפר את האתר. סיסמאות אי אפשר לראות שם.", "אנחנו לא מוכרים מידע ולא מעבירים אותו למפרסמים. המידע נשמר אצל ספקי התשתית שמפעילים את האתר: מסד הנתונים (MongoDB), חברת האחסון, Google (כניסה עם Google והגופנים של האתר) ושירות המייל ששולח את מיילי האימות. ייתכן שהשרתים שלהם נמצאים מחוץ לישראל. מידע יימסר לגורם אחר רק אם החוק יחייב זאת."]],
    ["7. אבטחה", ["אנחנו מצפינים סיסמאות, מגבילים ניסיונות כניסה, שולחים את עוגיית הכניסה רק לאתר עצמו וחוסמים בקשות מאתרים אחרים. כמו בכל מערכת ברשת, אי אפשר להבטיח הגנה מוחלטת."]],
    ["8. כמה זמן המידע נשמר", ["פרטי החשבון וכל היסטוריית התרגול נשמרים כל עוד החשבון קיים. באתר עצמו מוצגים 200 הסבבים האחרונים. כניסה לחשבון פגה אחרי 30 יום, קישור אימות אחרי 24 שעות וקישור לאיפוס סיסמה אחרי שעה. פניות נשמרות כל עוד הן דרושות לטיפול. כדי למחוק חשבון או פנייה, כתבו לנו."]],
    ["9. הזכויות שלכם", ["לפי חוק הגנת הפרטיות, התשמ״א-1981, אפשר לבקש לעיין במידע שנשמר עליכם, לתקן אותו או למחוק אותו. כדי להגן על הפרטיות, נבקש לוודא שהפונה היא בעלת החשבון."]],
    ["10. גיל", ["האתר מיועד לבגירים. מתחת לגיל 18 אפשר להירשם רק באישור הורה או אפוטרופוס."]],
    ["11. שינויים במדיניות", ["אם המדיניות תשתנה, הנוסח החדש יפורסם בעמוד הזה עם תאריך העדכון."]],
  ],
};

const TERMS = {
  title: "תנאי שימוש",
  updated: "22 בדצמבר 2026",
  intro: `ברוכים הבאים ל"${SITE}". השימוש באתר כפוף לתנאים שכאן. התנאים כתובים בלשון רבים ופונים לכולם.`,
  sections: [
    ["1. האתר", [`"${SITE}" הוא אתר לתרגול עצמי של שאלות בסגנון מבחנים קוגניטיביים: סדרות, צורות, תחביר, קריאת מסמך חוקים ועוד, עם מעקב התקדמות אישי. מבחן לדוגמה פתוח לכולם, ושאר האתר פתוח לבעלות מנוי.`]],
    ["2. לא גוף רשמי, ובלי הבטחה להצלחה", ["האתר אינו קשור לאף מכון בחינות, מעסיק או גוף רשמי, ואינו פועל מטעמם. השאלות נכתבו לתרגול בלבד ואינן לקוחות ממבחן אמיתי. הציונים באתר לא מנבאים ציון במבחן אמיתי, ואין באתר הבטחה להצלחה."]],
    ["3. חשבון", ["יש למסור פרטים נכונים, לשמור על הסיסמה ולא להתחזות למישהו אחר. כל חשבון הוא לשימוש אישי של בעלת החשבון."]],
    ["4. מנוי", ["המנוי עולה 49.90 ₪, מחיר היכרות, בתשלום אחד, תקף ל־90 יום ופותח את כל תוכן האתר. הוא אישי, למשתמשת אחת, ואין להעביר אותו או לשתף את פרטי הכניסה. אפשר להיות מחוברים לחשבון ממקום אחד בכל פעם: התחברות ממקום נוסף מנתקת את הקודם. התשלום באשראי מתבצע בדף מאובטח של חברת SUMIT, והמנוי נפתח מיד אחרי אישור התשלום. אפשר גם לבקש מנוי בטופס שבאתר ולתאם תשלום מול מנהלות האתר, ואז המנוי נפתח ידנית. אין ביטול לאחר פתיחת המנוי, למעט תקלה שמונעת שימוש בשירות. המנוי לא מתחדש מעצמו, ואין חיוב נוסף בסופו."]],
    ["5. מה אסור לעשות", null, [
      "להעתיק, לשכפל או להפיץ את השאלות, ההסברים, הקוד, העיצוב, האיורים או הדמות טיי בלי רשות.",
      "לאסוף את תוכן האתר באופן אוטומטי (scraping), או להשתמש בו כדי לבנות שירות אחר.",
      "לנסות לפרוץ לאתר, לעקוף את ההגנות שלו, להעמיס עליו או להיכנס לחשבון של מישהו אחר.",
      "לשלוח פניות פוגעות או להציף את המערכת.",
    ]],
    ["6. זכויות יוצרים", ["כל הזכויות באתר שמורות למפעילת האתר, כולל השאלות, ההסברים, הקוד, העיצוב, האיורים והדמות טיי, אלא אם צוין אחרת. שימוש בהם מחייב אישור מראש ובכתב. מותר לשתף קישור לאתר."]],
    ["7. אחריות", ["האתר מוצע כמו שהוא. אנחנו משתדלים שהוא יעבוד חלק ושהשאלות יהיו מדויקות, אבל ייתכנו טעויות, תקלות, הפסקות או אובדן היסטוריה. בכפוף לחוק, מפעילת האתר לא אחראית לנזק שנגרם משימוש באתר או מהסתמכות על התכנים שבו."]],
    ["8. שינויים והפסקה", ["אנחנו רשאים לעדכן את האתר והשאלות, להפסיק את פעילותו או לסגור חשבון שמפר את התנאים האלה."]],
    ["9. שינויים בתנאים", ["אם התנאים ישתנו, הנוסח החדש יפורסם בעמוד הזה עם תאריך העדכון."]],
    ["10. הדין החל", ["על התנאים חל הדין הישראלי, וסמכות השיפוט נתונה לבתי המשפט המוסמכים בישראל."]],
    ["11. יצירת קשר", [`לשאלות על התנאים אפשר לפנות בכתובת ${CONTACT_EMAIL} או דרך עמוד "צור קשר".`]],
  ],
};

const ACCESSIBILITY = {
  title: "הצהרת נגישות",
  intro: `חשוב לנו שכמה שיותר אנשים יוכלו לתרגל ב"${SITE}". כאן מפורט מה כבר נגיש היום ומה עדיין לא. האתר שואף לעמוד בתקן הישראלי ת״י 5568 (מבוסס על WCAG ברמה AA).`,
  sections: [
    ["מה נגיש", null, [
      "העמודים בנויים עם כותרות, ולשדות ולכפתורים יש תוויות שקוראי מסך יכולים לקרוא.",
      "אפשר להשתמש באתר במקלדת: לבחור תשובות, ולעבור בין שאלות בחיצים.",
      'יש קישור "דילוג לתוכן המרכזי" בראש העמוד.',
      "האתר כתוב מימין לשמאל, וחשבונות ומספרים מוצגים בכיוון הנכון.",
      "הצבעים נבחרו בניגודיות גבוהה, והאתר מתאים את עצמו למסך של טלפון.",
      "כשבמכשיר מוגדרת הפחתת תנועה, האתר מבטל את האנימציות.",
    ]],
    ["מה עדיין לא נגיש", null, [
      "חלק מהשאלות מבוססות על ציור (סדרות של צורות, פריסות קובייה, מטריצות, תיבות ותרשימים), ולכן קורא מסך לא יכול לתאר אותן.",
      "התרגול והמבחנים מוגבלים בזמן, ואין כרגע אפשרות להאריך אותו.",
      "אין כרגע תפריט נגישות להגדלת טקסט או לשינוי ניגודיות. אפשר להגדיל את הטקסט בהגדרות הדפדפן.",
    ]],
    ["נתקלתם בבעיה?", [`כתבו לנו ל־${CONTACT_EMAIL} או דרך עמוד "צור קשר" וספרו מה ניסיתם לעשות, באיזה מסך ובאיזה מכשיר או תוכנת עזר. נשתדל לתקן ולעזור בהקדם.`]],
    ["עדכון ההצהרה", [`ההצהרה עודכנה לאחרונה ב־${UPDATED}.`]],
  ],
};

const DOCS = { privacy: PRIVACY, terms: TERMS, accessibility: ACCESSIBILITY };
const PAGES = ["privacy", "terms", "accessibility", "contact"];
const LINKS = [["privacy", "פרטיות"], ["terms", "תנאי שימוש"], ["accessibility", "נגישות"], ["contact", "צור קשר"]];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Plain text → HTML, with the email and the contact page as links.
const rich = (s) =>
  esc(s)
    .replaceAll(CONTACT_EMAIL, `<a href="mailto:${CONTACT_EMAIL}" dir="ltr">${CONTACT_EMAIL}</a>`)
    .replaceAll("&quot;צור קשר&quot;", '<a href="/contact">צור קשר</a>');

// The strip at the bottom: the same on the site (index.html) and on these pages. In the site the links open in a new
// tab, so a running exam is never lost.
function footerHtml(current, newTab) {
  const target = newTab ? ' target="_blank"' : "";
  const links = LINKS.map(
    ([slug, label]) => `<a href="/${slug}"${target}${slug === current ? ' aria-current="page"' : ""}>${label}</a>`,
  ).join("\n        ");
  return `<footer class="site-footer" id="site-footer">
      <span class="site-footer-brand"><b>${SITE}</b> · כלי תרגול עצמאי לקראת מבחנים קוגניטיביים</span>
      <nav aria-label="מידע על האתר">
        ${links}
      </nav>
      <span class="rights">כל הזכויות שמורות © 2026</span>
    </footer>`;
}

function docBody(doc) {
  return `<h1>${esc(doc.title)}</h1>
      <p class="updated">עודכן לאחרונה: ${doc.updated || UPDATED}</p>
      <article class="card">
        <p class="intro">${rich(doc.intro)}</p>
${doc.sections
  .map(
    ([heading, paragraphs, bullets]) => `        <section>
          <h2>${esc(heading)}</h2>
${(paragraphs || []).map((p) => `          <p>${rich(p)}</p>\n`).join("")}${
      bullets ? `          <ul>\n${bullets.map((b) => `            <li>${rich(b)}</li>`).join("\n")}\n          </ul>\n` : ""
    }        </section>`,
  )
  .join("\n")}
      </article>`;
}

const contactBody = `<h1>צור קשר</h1>
      <p class="updated">יש לך שאלה, רעיון, מצאת טעות או נתקלת בתקלה? אפשר לכתוב לנו גם בלי להירשם.</p>
      <form class="card" id="contact" novalidate>
        <label for="c-name">שם <span class="opt">(לא חובה)</span></label>
        <input id="c-name" name="name" maxlength="60" autocomplete="name">
        <label for="c-email">כתובת מייל <span class="opt">(כדי שנוכל לחזור אלייך)</span></label>
        <input id="c-email" name="email" type="email" maxlength="254" autocomplete="email" dir="ltr">
        <label for="c-message">מה רצית לספר לנו?</label>
        <textarea id="c-message" name="message" rows="7" maxlength="3000" required aria-describedby="c-note"></textarea>
        <div class="trap" aria-hidden="true"><label for="c-website">לא למלא</label><input id="c-website" name="website" tabindex="-1" autocomplete="off"></div>
        <p class="hint" id="c-note">אם מצאת טעות בשאלה, כתבי באיזה נושא ומה כתוב בה, כדי שנוכל לתפוס ולתקן אותה מהר.</p>
        <p class="error" id="c-error" role="alert"></p>
        <button type="submit" class="btn">שליחה</button>
      </form>
      <div class="card done" id="sent" tabindex="-1" hidden>
        <img src="/assets/tai/cheer.svg" alt="">
        <h2>הפנייה נשלחה, תודה!</h2>
        <p>אם השארת מייל, נחזור אלייך בהקדם.</p>
        <button type="button" class="btn" id="again">פנייה נוספת</button>
      </div>`;

function renderPage(slug) {
  const doc = DOCS[slug];
  const title = doc ? doc.title : "צור קשר";
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#F7F3EC">
    <meta name="color-scheme" content="only light">
    <title>${title} · ${SITE}</title>
    <meta name="description" content="${title} של ${SITE}.">
    <link rel="icon" type="image/png" sizes="64x64" href="/assets/favicon.png">
    <link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="${FONTS}">
    <link rel="stylesheet" href="/pages.css?v=32">
    <link rel="stylesheet" href="/footer.css?v=32">
    <link rel="stylesheet" href="/share.css?v=43">
    <script src="/share.js?v=43" defer></script>
${slug === "contact" ? '    <script src="/contact.js" defer></script>\n' : ""}  </head>
  <body>
    <a class="skip-link" href="#main">דילוג לתוכן המרכזי</a>
    <header class="top">
      <a class="brand" href="/"><img class="brand-mark" src="/assets/logo.png" alt="" />${SITE}</a>
      <a class="btn small" href="/">לאתר</a>
    </header>
    <main id="main" tabindex="-1">
      ${doc ? docBody(doc) : contactBody}
    </main>
    ${footerHtml(slug, false)}
  </body>
</html>
`;
}

module.exports = { PAGES, renderPage, footerHtml };
