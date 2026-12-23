/* Живое приложение с топотом в «микрофоне»: настоящий AudioWorklet, судья и таймер, обычные часы (~25 с).
 * Запуск: node tests/live.js (нужен Playwright с Chromium; сервер не нужен — файлы отдаются из репо). */
var fs = require('fs'), path = require('path');
var pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
var ROOT = path.join(__dirname, '..'), ORIGIN = 'https://live.local/'; // https: без него нет микрофона
var TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', mp3: 'audio/mpeg', json: 'application/json', png: 'image/png' };

(async function () {
  var browser = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  var ctx = await browser.newContext({ viewport: { width: 852, height: 393 }, serviceWorkers: 'block' });
  await ctx.route(ORIGIN + '**', function (route) {
    var rel = decodeURIComponent(new URL(route.request().url()).pathname).slice(1) || 'index.html', file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, body: fs.readFileSync(file), contentType: TYPES[rel.split('.').pop()] || 'application/octet-stream' });
  });
  var page = await ctx.newPage(), fail = 0;
  page.on('pageerror', function (e) { fail++; console.log('FAIL ошибка страницы: ' + e.message); });
  await page.addInitScript(function () {
    // Настройки со старых версий: топот в тренировке был выключен — после обновления должен работать.
    localStorage.setItem('boxing-timer.settings.v1', JSON.stringify({ rev: 5, stompMode: 'mic', loudRounds: true, stompInRound: false, prepSec: 5 }));
    var ac, mic;
    navigator.mediaDevices.getUserMedia = async function () {
      ac = ac || new AudioContext(); mic = ac.createMediaStreamDestination();
      var n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), x = b.getChannelData(0);
      for (var i = 0; i < x.length; i++) x[i] = (Math.random() - 0.5) * 0.004;
      n.buffer = b; n.loop = true; n.connect(mic); n.start();
      return mic.stream;
    };
    window.stomp = function (gaps, level) { // глухой удар: 110 Гц, затухает за ~60 мс
      var t = ac.currentTime + 0.05;
      gaps.forEach(function (g) {
        t += g; var o = ac.createOscillator(), k = ac.createGain();
        o.frequency.value = 110; k.gain.setValueAtTime(level, t); k.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        o.connect(k); k.connect(mic); o.start(t); o.stop(t + 0.31);
      });
    };
  });
  await page.goto(ORIGIN); await page.waitForTimeout(700);
  await page.mouse.click(426, 250);
  await page.waitForFunction(function () { return BoxTimer.Stomp.node; }, null, { timeout: 8000 }); await page.waitForTimeout(700);
  async function step(name, gaps, level, want) {
    await page.evaluate(function (a) { window.stomp(a[0], a[1]); }, [gaps, level]);
    await page.waitForTimeout(gaps.reduce(function (a, b) { return a + b; }, 0) * 1000 + 1600);
    var got = await page.evaluate(function () { return BoxTimer.Timer.phase + (BoxTimer.Timer.paused ? ' пауза' : ''); });
    if (got !== want) fail++;
    console.log((got === want ? 'OK   ' : 'FAIL ') + name + ' → ' + got);
  }
  await step('один топ — не старт', [0], 0.1, 'idle');
  await step('двойной топ — старт', [0, 0.4], 0.1, 'prep');
  await page.waitForFunction(function () { return BoxTimer.Timer.phase === 'round' && performance.now() > BoxTimer.Stomp.muteUntil; }, null, { timeout: 15000 }); await page.waitForTimeout(3500);
  await step('раунд: двойной топ — пауза', [0, 0.38], 0.12, 'round пауза');
  await step('пауза: двойной топ — дальше', [0, 0.45], 0.1, 'round');
  await step('раунд: ритм — не пауза', [0, 0.5, 0.5, 0.5, 0.5], 0.12, 'round');
  await browser.close();
  console.log(fail ? 'упало: ' + fail : 'всё прошло');
  process.exit(fail ? 1 : 0);
})();
