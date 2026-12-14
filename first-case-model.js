/* Serializable puzzle rules, shared by the game and dependency-free tests. */
const FirstCaseModel = (() => {
  const inkLines = ["vendor", "item"];
  function normalize(raw = {}, receiptFiled = false) {
    raw = raw && typeof raw === "object" ? raw : {};
    const inspected = receiptFiled || raw.inspected === true;
    const distracted = receiptFiled || (inspected && raw.distracted === true);
    const ink = !distracted || !Array.isArray(raw.ink) ? [] : inkLines.filter(id => raw.ink.includes(id));
    const restored = receiptFiled || (distracted && (raw.restored === true || ink.length === inkLines.length));
    return {
      agent: raw.agent === "david" ? "david" : "nik",
      inspected, distracted, restored,
      ink: restored ? [...inkLines] : ink,
      hints: Object.fromEntries(Object.entries(raw.hints || {}).filter(([key, value]) =>
        ["witness", "inspect", "distract", "scan", "file", "search"].includes(key) && Number.isInteger(value) && value >= 0 && value <= 3))
    };
  }
  function step(puzzle, witness, receiptFiled) {
    if (receiptFiled) return "search";
    if (!witness) return "witness";
    if (!puzzle.inspected) return "inspect";
    if (!puzzle.distracted) return "distract";
    return puzzle.restored ? "file" : "scan";
  }
  function canScan(puzzle, witness) {
    return puzzle.agent === "david" && puzzle.inspected && puzzle.distracted && witness;
  }
  function reveal(puzzle, witness, filter, id) {
    if (!canScan(puzzle, witness) || filter !== "uv" || puzzle.restored || !inkLines.includes(id) || puzzle.ink.includes(id)) return puzzle;
    return normalize({ ...puzzle, ink: [...puzzle.ink, id] });
  }
  return { normalize, step, canScan, reveal };
})();
if (typeof module !== "undefined") module.exports = FirstCaseModel;
