/* 变形新套：只对「不属于 / 不包括 / 不是 / 不正确」这类对错设问对调问法。
   填空不改原词。优点、跨度、名称这类题干不是对错设问，不放进名单。
   对调后仍是单选：只留一项符合新问法，其余选项都是不符合的，避免多项都对。
   默认按本套题量的约 15% 取整，再限制在 2–4 道。整套 50 题时是 4 道。 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.QuizVariant = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  var FLIP_RATIO = 0.15;
  var FLIP_MIN = 2;
  var FLIP_MAX = 4;

  var FLIP_SPECS = {
    "mock-01": {
      stem: "属于剪力墙结构体系的是",
      keep: ["框支剪力墙结构", "筒式结构", "框架-剪力墙结构"],
      distractors: ["梁板式结构", "砌体结构", "屋面折板"],
      explanation:
        "本套把「不属于……的是」对调成「属于……的是」，只留一项符合新问法。应选「{answer}」。梁板式结构是楼盖体系，砌体结构、屋面折板也不是剪力墙结构体系。框支剪力墙、筒式结构、框架-剪力墙都属于或涉及剪力墙体系。"
    },
    "mock-02": {
      stem: "网架的支承形式包括",
      keep: ["点支承网架", "三边支承网架", "两边支承网架"],
      distractors: ["面支承网架", "刚接节点", "螺栓球节点"],
      explanation:
        "本套把「不包括」对调成「包括」，只留一种真正的支承形式。应选「{answer}」。网架常用支承有周边支承、点支承、三边支承、两边支承等，没有“面支承网架”。刚接节点、螺栓球节点是节点，不是支承形式。"
    },
    "mock-03": {
      stem: "对薄壳结构的描述，正确的是",
      keep: ["材料省、经济", "曲面多样化、造型丰富", "自重小"],
      distractors: ["施工方便", "自重大", "费材料、不经济"],
      explanation:
        "本套把「不属于对其描述的是」对调成「描述正确的是」，只留一项正确描述。应选「{answer}」。薄壳自重小、省材料、造型丰富；曲面施工并不方便，也不是自重大、费材料。"
    },
    "mock-04": {
      stem: "属于悬索屋盖基本组成的是",
      keep: ["边缘构件", "索网", "支承结构"],
      distractors: ["屋面折板", "焊接空心球节点", "砌体墙"],
      explanation:
        "本套把「不属于……的是」对调成「属于……的是」，只留一项基本组成。应选「{answer}」。悬索屋盖基本组成是索网、边缘构件、支承结构。屋面折板、焊接空心球节点、砌体墙都不是它的基本组成。"
    },
    "mock-07": {
      stem: "属于网壳结构特点的是",
      keep: ["平面适应性差", "安全度高", "空间刚度大，整体性好"],
      distractors: ["稳定性好", "平面适应性强", "空间刚度小"],
      explanation:
        "本套把「不属于……特点的是」对调成「属于……特点的是」，只留一项真正的特点。应选「{answer}」。单层网壳容易失稳，所以“稳定性好”不是它的特点；空间刚度大、整体性好才是。"
    },
    "mock-08": {
      stem: "关于屋架结构，正确的是",
      keep: [
        "屋架结构的主要尺寸包括矢高、坡度和节间距。",
        "从屋架结构的受力来看，抛物线状的拱式结构受力最为合理，其次是折线形屋架、再则是梯形屋架。",
        "屋架支撑包括设置在屋架之间的垂直支撑、水平系杆及设置在上、下弦平面内的横向支撑和通常设置在下弦平面内的纵向水平支撑。"
      ],
      distractors: [
        "在竖向荷载作用下，平行弦屋架上弦杆受拉、下弦杆受压。",
        "在竖向荷载作用下，平行弦屋架上弦杆和下弦杆都受拉。",
        "屋架结构的主要尺寸不包括矢高、坡度和节间距。"
      ],
      explanation:
        "本套把「不正确的是」对调成「正确的是」，只保留一项正确说法。应选「{answer}」。平行弦屋架在竖向荷载下是上弦受压、下弦受拉；主要尺寸包括矢高、坡度和节间距。"
    },
    "mock-09": {
      stem: "网架结构中常用的节点形式包括",
      keep: ["螺栓球节点", "焊接空心球节点", "焊接钢板节点"],
      distractors: ["刚接节点", "面支承网架", "屋面折板"],
      explanation:
        "本套把「不包括」对调成「包括」，只留一种常用节点。应选「{answer}」。网架常用螺栓球、焊接空心球、焊接钢板等节点，一般按铰接考虑，不是刚接。面支承网架、屋面折板不是节点形式。"
    },
    "mock-11": {
      stem: "以下现代屋盖结构所用结构型式中，属于平面结构体系的是",
      keep: ["桁架结构", "门式刚架结构", "拱结构"],
      distractors: ["悬索结构", "网架结构", "网壳结构"],
      explanation:
        "本套把「不是平面结构体系的是」对调成「属于平面结构体系的是」，只留一种平面结构。应选「{answer}」。桁架、门式刚架、拱是平面结构体系；悬索、网架、网壳是空间结构。原题里“悬索”写成了“悬索结”。"
    },
    "mock-14": {
      stem: "悬索结构的优点包括",
      keep: ["自重轻", "施工方便", "充分利用材料性能"],
      distractors: ["稳定性好", "自重大", "稳定性差"],
      explanation:
        "本套把「优点不包括」对调成「优点包括」，只留一项优点。应选「{answer}」。悬索自重轻，能发挥钢索受拉性能，但稳定性差，稳定性好不是它的优点。"
    },
    "mock-18": {
      stem: "关于张弦结构，正确的是",
      keep: [
        "空间张弦结构以平面张弦结构为基本组成单元，主要有单向张弦结构、双向张弦结构、多向张弦结构和辐射式张弦结构等。",
        "张弦结构具有承载能力高、结构刚度大、稳定性强、支座推力小、建筑造型适应性强、制作、运输、施工方便等优点。",
        "张弦结构有三部分结构单元组成：作为上弦的梁、拱或桁架结构，作为下弦的拉索，位于上下弦之间的竖直撑杆。"
      ],
      distractors: [
        "张弦结构中不存在预应力，张弦结构的抗风性能是设计时的关键问题，主要包括抗风吸收和抗风振两个方面。",
        "张弦结构没有下弦拉索，也没有上下弦之间的竖直撑杆。",
        "张弦结构支座推力大，不能适应建筑造型。"
      ],
      explanation:
        "本套把「不正确的是」对调成「正确的是」，只保留一项正确说法。应选「{answer}」。张弦结构里有预应力，“不存在预应力”是错的。它由上弦、下弦拉索和竖直撑杆组成，支座推力小。"
    },
    "mock-20": {
      stem: "高层建筑结构常用的竖向承重结构体系包括",
      keep: ["剪力墙结构", "框架结构体系", "筒体结构体系"],
      distractors: ["砌体结构", "梁板式结构", "网架结构"],
      explanation:
        "本套把「不包括」对调成「包括」，只留一种高层常用竖向体系。应选「{answer}」。高层常用框架、剪力墙、筒体等。砌体不是高层常用体系；梁板式是楼盖，网架是屋盖，都不是竖向承重体系。"
    }
  };

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function flipBudget(setSize, eligibleCount) {
    if (!setSize || !eligibleCount || eligibleCount < 0) return 0;
    var target = Math.round(setSize * FLIP_RATIO);
    if (target < FLIP_MIN) target = FLIP_MIN;
    if (target > FLIP_MAX) target = FLIP_MAX;
    if (target > setSize) target = setSize;
    if (target > eligibleCount) target = eligibleCount;
    return target < 0 ? 0 : target;
  }

  function makeFlip(id, rng) {
    var spec = FLIP_SPECS[id];
    if (!spec) return null;
    rng = rng || Math.random;
    var correctText = spec.keep[Math.floor(rng() * spec.keep.length)];
    var texts = shuffle([correctText].concat(spec.distractors), rng);
    var seen = {};
    for (var i = 0; i < texts.length; i++) {
      if (!texts[i] || seen[texts[i]]) return null;
      seen[texts[i]] = 1;
    }
    if (texts.length !== spec.distractors.length + 1) return null;
    var keepMap = {};
    for (var k = 0; k < spec.keep.length; k++) keepMap[spec.keep[k]] = 1;
    var letters = ["A", "B", "C", "D", "E", "F"];
    var options = {};
    var correctKey = null;
    var correctCount = 0;
    for (var j = 0; j < texts.length; j++) {
      var letter = letters[j];
      options[letter] = texts[j];
      if (texts[j] === correctText) correctKey = letter;
      if (keepMap[texts[j]]) correctCount++;
    }
    if (correctCount !== 1 || !correctKey) return null;
    return {
      stem: spec.stem,
      options: options,
      answer: [correctKey],
      explanation: spec.explanation.replace(/\{answer\}/g, correctText)
    };
  }

  function buildVariants(ids, rng) {
    rng = rng || Math.random;
    var eligible = [];
    for (var i = 0; i < ids.length; i++) {
      if (FLIP_SPECS[ids[i]]) eligible.push(ids[i]);
    }
    eligible = shuffle(eligible, rng);
    var n = flipBudget(ids.length, eligible.length);
    var map = {};
    for (var j = 0; j < n; j++) {
      var flip = makeFlip(eligible[j], rng);
      if (flip) map[eligible[j]] = flip;
    }
    return map;
  }

  return {
    FLIP_RATIO: FLIP_RATIO,
    FLIP_MIN: FLIP_MIN,
    FLIP_MAX: FLIP_MAX,
    FLIP_SPECS: FLIP_SPECS,
    flipBudget: flipBudget,
    makeFlip: makeFlip,
    buildVariants: buildVariants
  };
});
