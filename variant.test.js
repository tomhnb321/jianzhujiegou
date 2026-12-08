/* node variant.test.js */
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var V = require("./variant.js");

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var data = JSON.parse(html.match(/window\.QUIZ_DATA = (\{.*?\});/)[1]);
var questions = data.questions;
var byId = {};
questions.forEach(function (q) {
  byId[q.id] = q;
});

var ids = questions.map(function (q) {
  return q.id;
});
assert.strictEqual(ids.length, 50);
assert.strictEqual(V.flipBudget(50, 11), 4, "full mock flips 4, the 2–4 cap");
assert.strictEqual(V.flipBudget(20, 11), 3);
assert.strictEqual(V.flipBudget(10, 2), 2);
assert.strictEqual(V.flipBudget(10, 0), 0);
assert.strictEqual(V.flipBudget(3, 1), 1, "do not invent flips past the eligible set");

var forbidden = [];
questions.forEach(function (q) {
  if (q.type === "fill" || q.type === "judge") forbidden.push(q.id);
});
["mock-05", "mock-06", "mock-10", "mock-12", "mock-13", "mock-15", "mock-16", "mock-17", "mock-19"].forEach(
  function (id) {
    forbidden.push(id);
  }
);
forbidden.forEach(function (id) {
  assert.ok(!V.FLIP_SPECS[id], id + " must not be force-flipped");
  assert.strictEqual(V.makeFlip(id, Math.random), null);
});

Object.keys(V.FLIP_SPECS).forEach(function (id) {
  var q = byId[id];
  var spec = V.FLIP_SPECS[id];
  assert.strictEqual(q.type, "single", id);
  assert.notStrictEqual(spec.stem, q.stem, id + " stem should actually change");
  assert.ok(spec.keep.length >= 1 && spec.distractors.length === 3, id);
  var keep = {};
  spec.keep.forEach(function (text) {
    assert.ok(!keep[text], id + " duplicate keep");
    keep[text] = 1;
  });
  spec.distractors.forEach(function (text) {
    assert.ok(!keep[text], id + " distractor is also a correct statement: " + text);
  });
  var seenCorrect = {};
  for (var s = 1; s <= 40; s++) {
    var flip = V.makeFlip(id, mulberry32(s * 97 + id.length));
    assert.ok(flip, id + " flip failed seed " + s);
    assert.strictEqual(flip.stem, spec.stem);
    var keys = Object.keys(flip.options);
    assert.strictEqual(keys.length, 4);
    assert.deepStrictEqual(flip.answer.length, 1);
    var correctText = flip.options[flip.answer[0]];
    assert.ok(keep[correctText], id + " answer not in keep");
    seenCorrect[correctText] = 1;
    var nCorrect = 0;
    var texts = {};
    keys.forEach(function (key) {
      var text = flip.options[key];
      assert.ok(!texts[text], "duplicate option");
      texts[text] = 1;
      if (keep[text]) nCorrect++;
      else assert.ok(spec.distractors.indexOf(text) >= 0);
    });
    assert.strictEqual(nCorrect, 1, id + " must stay single-answer");
    assert.ok(flip.explanation.indexOf(correctText) >= 0);
    assert.ok(flip.explanation.indexOf("{answer}") < 0);
  }
  assert.ok(Object.keys(seenCorrect).length >= 2, id + " should rotate the correct option");
});

var variedOrders = {};
for (var n = 0; n < 30; n++) {
  var built = V.buildVariants(ids, mulberry32(1000 + n));
  var flippedIds = Object.keys(built);
  assert.strictEqual(flippedIds.length, 4, "each full set flips 4");
  flippedIds.forEach(function (id) {
    assert.strictEqual(byId[id].type, "single");
    assert.ok(V.FLIP_SPECS[id]);
    if (byId[id].type === "fill") assert.fail("fill flipped");
  });
  variedOrders[flippedIds.slice().sort().join(",")] = 1;
}
assert.ok(Object.keys(variedOrders).length > 5, "which questions flip should change between sets");

var fills = questions.filter(function (q) {
  return q.type === "fill";
});
assert.strictEqual(fills.length, 10);
fills.forEach(function (q) {
  assert.ok(q.blanks && q.blanks[0].canonical);
  assert.ok(!V.FLIP_SPECS[q.id]);
});

console.log("variant.test.js ok");
console.log(
  "default: ratio " +
    V.FLIP_RATIO +
    ", clamp " +
    V.FLIP_MIN +
    "–" +
    V.FLIP_MAX +
    ", full set of 50 flips " +
    V.flipBudget(50, Object.keys(V.FLIP_SPECS).length)
);
