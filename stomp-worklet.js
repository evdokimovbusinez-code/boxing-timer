/* Детектор топота в аудиопотоке (AudioWorklet).
 * Работает в отдельном аудиопотоке: главный поток спит и не греет телефон,
 * а сюда приходит только событие «был удар» (и уровень — пока открыт индикатор в настройках).
 * Перед этим файлом загружается detect.js (BoxDetect).
 */
class StompProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.win = Math.max(1, Math.round(sampleRate * 0.0107 / 128)); // окно ≈ 10,7 мс
    this.hits = new globalThis.BoxDetect.HitTracker();
    this.n = 0; this.peak = 0; this.low = 0; this.all = 0;
    this.alive = 0;
    this.meter = false; this.meterN = 0; this.meterMax = 0;
    this.port.onmessage = (e) => { if ('meter' in e.data) this.meter = !!e.data.meter; };
  }
  // Вход 0 — низ (до 400 Гц), вход 1 — весь звук: по их энергии видно, глухой удар или звонкий.
  process(inputs) {
    const ch = inputs[0] && inputs[0][0], full = inputs[1] && inputs[1][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      const v = ch[i], a = v < 0 ? -v : v;
      if (a > this.peak) this.peak = a;
      this.low += v * v;
      if (full) this.all += full[i] * full[i];
    }
    if (++this.n < this.win) return true;
    const t = currentTime * 1000, v = this.peak;
    const hit = this.hits.push(v, full ? { low: this.low, all: this.all } : null, t);
    const ev = this.hits.ev;
    if (ev && !ev.told && t - ev.t0 >= 20) { ev.told = true; this.port.postMessage({ type: 'onset' }); } // пора снять спектр удара
    if (t - this.alive > 4000) { this.alive = t; this.port.postMessage({ type: 'alive' }); } // «слышу» — иначе главный поток перезапустит микрофон
    this.n = 0; this.peak = 0; this.low = 0; this.all = 0;
    // ago — сколько мс назад был пик: у аудиопотока свои часы, главный поток вычтет это из своих.
    if (hit) this.port.postMessage({ type: 'hit', peak: hit.peak, floor: hit.floor, lowHigh: hit.lowHigh, ago: t - hit.at });
    if (this.meter) {
      if (v > this.meterMax) this.meterMax = v;
      if (++this.meterN >= 5) {
        this.port.postMessage({ type: 'level', level: this.meterMax, floor: this.hits.det.floor });
        this.meterN = 0; this.meterMax = 0;
      }
    }
    return true;
  }
}
registerProcessor('stomp', StompProcessor);
