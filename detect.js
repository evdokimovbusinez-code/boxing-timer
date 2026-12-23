/* Детектор ударов (топота) — чистая логика без браузерных API, чтобы её можно было тестировать.
 *
 * Как работает:
 *  - floor  — шумовой фон. Следит за минимумом: вниз быстро, вверх медленно (шум зала поднимает его за ~10 с,
 *             а короткий топот почти не сдвигает).
 *  - slow   — огибающая последних ~110 мс. Удар засчитывается, только если сигнал резко вырос относительно неё
 *             (атака), поэтому длинный громкий звук не даёт серию ложных ударов, а повторный топот
 *             ловится даже если зал ещё гудит после первого.
 */
(function (root) {
  'use strict';

  function OnsetDetector(o) {
    o = o || {};
    this.tau = o.tau || 110;            // мс, огибающая
    this.rise = o.rise || 1.8;          // во сколько раз сигнал должен превысить огибающую
    this.refractory = o.refractory || 120;
    this.floorMult = o.floorMult || 3;  // порог никогда не ниже floor × 3
    this.floorDown = o.floorDown || 0.02;
    this.floorUp = o.floorUp || 0.0015;
    this.minFloor = o.minFloor || 0.0005;
    this.dtNominal = o.dt || 12;
    this.reset(o.floor0 || 0.01);
  }
  OnsetDetector.prototype.reset = function (floor0) {
    this.slow = 0; this.floor = floor0 || this.floor || 0.01;
    this.last = -1e9; this.lastT = null;
  };
  /** v — уровень (пик за окно), t — время мс, thr — абсолютный порог. Возвращает true на ударе. */
  OnsetDetector.prototype.push = function (v, t, thr) {
    var dt = this.lastT == null ? this.dtNominal : Math.max(1, Math.min(250, t - this.lastT));
    this.lastT = t;
    var k = dt / this.dtNominal;
    var prevSlow = this.slow;
    var T = Math.max(thr, this.floor * this.floorMult);
    var hit = v > T && v > prevSlow * this.rise && t - this.last >= this.refractory;
    if (hit) this.last = t;
    this.slow += (v - this.slow) * (1 - Math.exp(-dt / this.tau));
    var rate = v < this.floor ? this.floorDown : this.floorUp;
    this.floor += (v - this.floor) * Math.min(1, rate * k);
    if (this.floor < this.minFloor) this.floor = this.minFloor;
    return hit;
  };

  /** Сборщик ударов: окно ≈ 10,7 мс → событие «был удар» с настоящим пиком.
   *  Топот — не один щелчок: пятка, потом стопа, иногда шорох перед ними. Поэтому после начала удара ждём, пока
   *  уровень растёт (до 150 мс), и отдаём один удар с моментом пика, а не слабое начало.
   *  push(low, raw, t): low — пик окна после фильтра 400 Гц; raw — { low, all } энергии окна или null. */
  function HitTracker(o) {
    o = o || {};
    this.det = new OnsetDetector({ floor0: o.floor0 || 0.005, dt: o.dt || 10.7, refractory: 110, minFloor: o.minFloor });
    this.hold = o.hold || 55; this.grow = o.grow || 30; this.maxLen = o.maxLen || 150;
    this.ev = null; this.lastPeak = 0; this.lastAt = -1e9;
  }
  HitTracker.prototype.push = function (v, raw, t) {
    var d = this.det, e = this.ev, slow = d.slow, out = null;
    var hit = d.push(v, t, 0);
    // Слабый шорох прямо перед топом не должен заслонить сам топ на время «отскока».
    if (!hit && !e && t - this.lastAt < 110 && v > this.lastPeak * 2.5 && v > slow * d.rise && v > d.floor * d.floorMult) hit = true;
    if (e) {
      if (v > e.peak) { e.peak = v; e.at = t; }
      if (raw) { e.low += raw.low; e.all += raw.all; }
      if ((t - e.t0 >= this.hold && t - e.at >= this.grow) || t - e.t0 >= this.maxLen) {
        out = { at: e.at, peak: e.peak, floor: e.floor, lowHigh: e.all > 0 ? e.low / (Math.max(0, e.all - e.low) + 1e-20) : null };
        this.lastPeak = e.peak; this.lastAt = e.at; this.ev = null;
      }
    } else if (hit) this.ev = { t0: t, at: t, peak: v, floor: d.floor, low: raw ? raw.low : 0, all: raw ? raw.all : 0 };
    return out;
  };

  /** Судья: два похожих удара и тишина вокруг = двойной топ. «Тишина» — относительно силы самой пары: разговор,
   *  отскок и далёкая груша тише топота у телефона и паре не мешают, а равные удары рядом (музыка, шаги) — отменяют.
   *  hit({ t, peak, floor, lowHigh, score, felt }) → почему удар принят или нет:
   *  'quiet' тихо · 'thin' нет низа · 'other' модель: не топот · 'unfelt' корпус не дрогнул · 'bounce' отскок
   *  'first' · 'second' (ждём тишину confirmDelay(), потом confirm) · 'rhythm' третий равный — это ритм. */
  function StompJudge(o) {
    this.sens = 0.55; this.cal = null; this.strict = false; this.single = false; this.needFelt = false;
    this.min = 160; this.max = 850; this.before = 700; this.after = 380; this.like = 0.35;
    this.known = 0; this.since = 0; // сила последнего сработавшего топа; с какого момента слушаем раунд
    this.absHi = 0.05; this.absLo = 0.003; this.low = LOW_MIN;
    for (var k in o || {}) this[k] = o[k];
    this.clear();
  }
  StompJudge.prototype.clear = function () { this.log = []; this.first = null; this.second = null; };
  // В раунде рядом бьют по груше и лапам: «двойка» — те же два удара и тишина. Отличие одно — топают у самого телефона.
  // Поэтому в раунде оба топа должны быть в 1,5 раза громче обычного удара вокруг (80-й процентиль за 2,5 минуты;
  // не максимум — иначе свой же неудачный топ заглушил бы следующий) и не вдвое тише топа, который уже срабатывал.
  StompJudge.prototype.loudEnough = function (lo, t, felt) {
    if (!this.strict || felt) return true; // корпус дрогнул на обоих — точно топ рядом, а не груша
    if (lo < (this.cal || this.known) * 0.5) return false;
    var a = this.log.filter(function (h) { return t - h.t < 150000; }).map(function (h) { return h.peak; }).sort(function (x, y) { return x - y; });
    // Сравнивать не с чем: сила топа знакома, прошло 20 с и вокруг тихо (не груша) или топ просто громкий.
    if (a.length < 8) return !!(this.cal || this.known) || t - this.since > 20000 || lo >= this.absHi * 1.6;
    return lo >= a[Math.floor(a.length * 0.8)] * 1.5;
  };
  StompJudge.prototype.thr = function (t, floor) {
    var wait = !!this.first && !this.second && t - this.first.t <= this.max;
    return threshold({ sens: this.sens, cal: this.cal, floor: floor, second: wait, absHi: this.absHi, absLo: this.absLo }) * (this.strict ? 1.4 : 1);
  };
  /** Был ли в (from, to) удар, сравнимый по силе с level. */
  StompJudge.prototype.busy = function (from, to, level) {
    var like = this.strict ? 0.65 : this.like;
    return this.log.some(function (h) { return h.t >= from && h.t < to && h.peak >= level * like; });
  };
  StompJudge.prototype.quietFor = function (base) { return Math.max(base, (this.gap || 0) * 1.35) * (this.strict ? 1.5 : 1); };
  StompJudge.prototype.hit = function (h) {
    var f = this.first, s = this.second, wait = !!f && !s && h.t - f.t <= this.max;
    if (h.peak < this.thr(h.t, h.floor)) return 'quiet';
    if (h.lowHigh != null && h.lowHigh < this.low * (wait ? 0.6 : 1)) return 'thin';
    // Модель учится на пяти топах — громкому удару с сильным низом верим и при слабой её уверенности.
    if (h.score != null && h.score < (wait || (this.cal && h.peak >= this.cal * 0.6) ? 0.25 : 0.5)) return 'other';
    if (this.needFelt && !h.felt) return 'unfelt';
    var prev = s || f;
    // Отскок и перекат стопы — часть того же топа; если он сильнее — это и был топ.
    if (prev && h.t - prev.t < this.min) { prev.peak = Math.max(prev.peak, h.peak); return 'bounce'; }
    this.log.push(h); if (this.log.length > 200) this.log.shift();
    if (s) {
      if (h.t - s.t > this.quietFor(this.after)) this.second = null;
      else if (h.peak < Math.min(f.peak, s.peak) * (this.strict ? 0.65 : this.like)) return 'bounce';
      else { this.first = this.second = null; return 'rhythm'; }
    } else if (wait && !this.single) {
      var lo = Math.min(f.peak, h.peak), hi = Math.max(f.peak, h.peak);
      this.gap = h.t - f.t;
      if (lo >= hi * 0.25 && this.loudEnough(lo, h.t, f.felt && h.felt) && !this.busy(f.t - this.quietFor(this.before), f.t, lo)) { this.second = h; return 'second'; }
    }
    this.gap = 0;
    this.first = h; this.second = null;
    if (this.single) {
      if (this.busy(h.t - 900, h.t, h.peak) || !this.loudEnough(h.peak, h.t, h.felt)) { this.first = null; return 'rhythm'; }
      this.second = h; return 'second';
    }
    return 'first';
  };
  /** Сколько ждать тишины после последнего удара, прежде чем подтвердить. */
  StompJudge.prototype.confirmDelay = function () { return this.quietFor(this.single ? 700 : this.after); };
  StompJudge.prototype.confirm = function (t) {
    if (!this.second || t - this.second.t < this.confirmDelay() - 1) return false;
    this.known = this.second.peak;
    this.first = this.second = null; return true;
  };

  /** Касание экрана и вибрация самого телефона (хаптика) дают «тук» в корпусе — для микрофона и датчика
   *  он неотличим от топота. touch(t) — палец коснулся/отпустил или телефон завибрировал;
   *  blocks(t) — удар в пределах ms до или после этого (звук в корпусе может опередить событие касания). */
  function TouchGuard(ms) { this.ms = ms || 450; this.last = -1e9; }
  TouchGuard.prototype.touch = function (t) { this.last = t; };
  TouchGuard.prototype.blocks = function (t) { return Math.abs(t - this.last) < this.ms; };

  /** Сборщик пиков для калибровки: каждое событие — максимум за 90 мс после атаки. */
  function PeakCollector(floorMult) { this.floorMult = floorMult || 4; this.events = []; this.ev = null; this.lastEnd = -1e9; }
  PeakCollector.prototype.push = function (v, t, floor, prevSlow) {
    if (this.ev) {
      if (v > this.ev.max) this.ev.max = v;
      if (t - this.ev.t > 90) { this.events.push(this.ev.max); this.lastEnd = t; this.ev = null; }
    } else if (v > floor * this.floorMult && v > prevSlow * 1.8 && t - this.lastEnd > 150) {
      this.ev = { t: t, max: v };
    }
  };
  /** Типичная сила удара: медиана самых сильных событий (не больше 6). */
  PeakCollector.prototype.level = function () {
    var e = this.events.slice().sort(function (a, b) { return b - a; }).slice(0, 6);
    if (e.length < 3) return null;
    e.sort(function (a, b) { return a - b; });
    return e[Math.floor(e.length / 2)];
  };

  function lerp(a, b, t) { return a + (b - a) * t; }

  /** Порог: по калибровке, если она есть, иначе — по чувствительности. second — для второго топа (тише).
   *  Чувствительность — по логарифму: громкость так и слышится, а линейно середина шкалы была глухой. */
  function threshold(opts) {
    var sens = opts.sens, base, log = function (hi, lo) { return hi * Math.pow(lo / hi, sens); };
    if (opts.cal) base = opts.cal * lerp(0.7, 0.2, sens);
    else base = Math.max(log(opts.absHi, opts.absLo), opts.floor * log(14, 3.2));
    return opts.second ? base * 0.65 : base;
  }

  /* ---------- Локальная модель «топот / не топот» ----------
   * Признаки — форма спектра в момент удара (8 полос) и как быстро звук затух.
   * Модель — логистическая регрессия: обучается на телефоне за миллисекунды на примерах из калибровки
   * (топы = «да», шаги, прыжки, удары по лапам = «нет») и весит пару сотен байт.
   */
  var BANDS = [20, 80, 160, 320, 640, 1280, 2560, 5120, 10000];

  /** db — Float32Array из AnalyserNode.getFloatFrequencyData, decayDb — насколько упал уровень через 80 мс. */
  function features(db, sampleRate, fftSize, decayDb) {
    var binHz = sampleRate / fftSize, pw = new Array(BANDS.length - 1), total = 0, i, b;
    for (b = 0; b < pw.length; b++) pw[b] = 0;
    for (i = 1; i < db.length; i++) {
      var f = i * binHz;
      if (f < BANDS[0] || f >= BANDS[BANDS.length - 1]) continue;
      var v = db[i]; if (!(v > -200)) continue;
      var p = Math.pow(10, v / 10);
      for (b = 0; b < pw.length; b++) if (f < BANDS[b + 1]) { pw[b] += p; break; }
      total += p;
    }
    var out = [];
    for (b = 0; b < pw.length; b++) out.push(Math.log(pw[b] / (total + 1e-20) + 1e-6) / Math.LN10);
    out.push(Math.max(-40, Math.min(5, decayDb || 0)) / 10);
    return out;
  }
  function levelDb(db) {
    var t = 0;
    for (var i = 1; i < db.length; i++) { var v = db[i]; if (v > -200) t += Math.pow(10, v / 10); }
    return 10 * Math.log(t + 1e-20) / Math.LN10;
  }

  var LOW_MIN = 0.2; // энергия низа к остальному: ниже — точно не топот

  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }

  /** X — массив векторов признаков, y — 1/0. Возвращает модель или null, если примеров мало. */
  function trainModel(X, y, opt) {
    opt = opt || {};
    var n = X.length; if (!n) return null;
    var pos = y.filter(function (v) { return v === 1; }).length, neg = n - pos;
    if (pos < 3 || neg < 3) return null;
    var d = X[0].length, mean = [], std = [], j, i;
    for (j = 0; j < d; j++) {
      var m = 0; for (i = 0; i < n; i++) m += X[i][j]; m /= n;
      var v = 0; for (i = 0; i < n; i++) v += (X[i][j] - m) * (X[i][j] - m); v = Math.sqrt(v / n) || 1;
      mean.push(m); std.push(Math.max(v, 0.05));
    }
    var Z = X.map(function (x) { return x.map(function (val, k) { return (val - mean[k]) / std[k]; }); });
    var w = new Array(d).fill(0), bias = 0;
    var lr = opt.lr || 0.3, lambda = opt.lambda == null ? 0.05 : opt.lambda, iters = opt.iters || 500;
    var wp = n / (2 * pos), wn = n / (2 * neg); // баланс классов
    for (var it = 0; it < iters; it++) {
      var gw = new Array(d).fill(0), gb = 0;
      for (i = 0; i < n; i++) {
        var z = bias; for (j = 0; j < d; j++) z += w[j] * Z[i][j];
        var e = (sigmoid(z) - y[i]) * (y[i] ? wp : wn);
        for (j = 0; j < d; j++) gw[j] += e * Z[i][j];
        gb += e;
      }
      for (j = 0; j < d; j++) w[j] -= lr * (gw[j] / n + lambda * w[j]);
      bias -= lr * gb / n;
    }
    var model = { mean: mean, std: std, w: w, b: bias };
    var correct = 0;
    for (i = 0; i < n; i++) if ((predict(model, X[i]) >= 0.5) === (y[i] === 1)) correct++;
    model.acc = correct / n; model.n = [pos, neg];
    return model;
  }
  function predict(model, x) {
    var z = model.b;
    for (var j = 0; j < model.w.length; j++) z += model.w[j] * (x[j] - model.mean[j]) / model.std[j];
    return sigmoid(z);
  }

  var api = { OnsetDetector: OnsetDetector, HitTracker: HitTracker, StompJudge: StompJudge, TouchGuard: TouchGuard, PeakCollector: PeakCollector, threshold: threshold, lerp: lerp,
    features: features, levelDb: levelDb, LOW_MIN: LOW_MIN, trainModel: trainModel, predict: predict, BANDS: BANDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BoxDetect = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
