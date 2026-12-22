// The practice code (questions and generators) comes from the server, and only to a running subscription:
// GET /api/practice.js (tools/practice.js). Until it is here, the functions below have nothing to call.
let practiceApi = null;
let practiceLoading = null;

// Loads the practice code once. Resolves to true when it is here, false when the server refused or the network failed.
function ensurePractice() {
  if (practiceApi) return Promise.resolve(true);
  if (practiceLoading) return practiceLoading;
  practiceLoading = new Promise((resolve) => {
    const script = document.createElement("script");
    const done = (ok) => {
      window.__tayPractice = undefined;
      script.remove();
      if (!ok) practiceLoading = null; // a later try may work (offline, or the subscription opened since)
      resolve(ok);
    };
    window.__tayPractice = (factory) => {
      practiceApi = factory({ SECTIONS, LEVELS, DRAW, EXAM_SECONDS, seenIn, escapeXml, isolateMath, STATION_TANK, cupsText, V3, VIEW_NORMALS, inFaceDirs, cubeSymbolMarkup, renderCubeNet, renderCubeView, MATRIX_INK, FRAME_SPOTS, LINE_SEGS, matrixPatternId, renderMatrixCell, renderMatrixGrid, FLOW_SHAPE_NAMES });
    };
    script.src = "/api/practice.js";
    script.onload = () => done(Boolean(practiceApi));
    script.onerror = () => done(false);
    document.head.appendChild(script);
  });
  return practiceLoading;
}

const practiceReady = () => Boolean(practiceApi);

const practiceCall = (name) => (...args) => {
  if (!practiceApi) throw new Error(`practice code not loaded (${name})`);
  return practiceApi[name](...args);
};
const questionFingerprint = practiceCall("questionFingerprint");
const questionsForLevel = practiceCall("questionsForLevel");
const questionKey = practiceCall("questionKey");
const shuffleChoices = practiceCall("shuffleChoices");
const sessionDraw = practiceCall("sessionDraw");
const drawSessionQuestions = practiceCall("drawSessionQuestions");
const renderNumberGrid = practiceCall("renderNumberGrid");
const pcText = practiceCall("pcText");
const isOutput = practiceCall("isOutput");
const pcChoiceHtml = practiceCall("pcChoiceHtml");
const pcAnswerHtml = practiceCall("pcAnswerHtml");
const codeStepHtml = practiceCall("codeStepHtml");
const pcFigure = practiceCall("pcFigure");
const studySheetHtml = practiceCall("studySheetHtml");
