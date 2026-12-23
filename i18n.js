/* Тексты интерфейса на двух языках. t(lang, key, vars): «{n}» в строке подменяется на vars.n,
 * массив — формы множественного числа по vars.n (ru: 1 / 2–4 / 5+, en: 1 / остальные). */
(function (root) {
  'use strict';

  var DICT = {
    ru: {
      'app.title': 'Боксёрский таймер',
      'preset.spar': 'Спарринг', 'preset.pro': 'Проф', 'preset.amateur': 'Любители', 'preset.tabata': 'Табата',
      'presets.aria': 'Готовые тренировки',
      'chip.voice': 'Голосом', 'settings': 'Настройки',

      'w.rounds': 'Раунды', 'w.round': 'Раунд', 'w.rest': 'Отдых', 'w.prep': 'До старта', 'w.warn': 'Сигнал до конца',
      'none': 'нет', 'unit.s': 'с',

      'ph.prep': 'ГОТОВЬСЯ', 'ph.round': 'БОКС', 'ph.rest': 'ОТДЫХ', 'ph.pause': 'ПАУЗА',
      'round.n': 'РАУНД <b>{n}</b><span>/{total}</span>', 'round.last': 'ПОСЛЕДНИЙ РАУНД', 'round.next': 'дальше', 'round.nextLast': 'ПОСЛЕДНИЙ',

      'finish': 'ФИНИШ',
      'n.rounds': ['{n} раунд', '{n} раунда', '{n} раундов'],
      'summary': '{rounds} по {len} · {min} мин бокса',
      'btn.resume': 'Продолжить', 'btn.done': 'Готово',
      'skip.finish': 'К финишу', 'skip.rest': 'К отдыху', 'skip.last': 'К последнему раунду', 'skip.round': 'К раунду {n}',
      'reset': 'Сброс', 'reset.confirm': 'Точно сбросить?',
      'pause.stomp': '{how} или коснись экрана — продолжить', 'pause.tap': 'Коснись экрана — продолжить',

      'how.double': 'топни дважды', 'how.single': 'топни',
      'total': 'тренировка ≈ {min} мин',
      'st.start': '{how} — старт', 'st.deaf': 'Топот не слышит — включить',
      'plan.rest': 'отдых {t}', 'plan.noRest': 'без отдыха',
      'mode.spar': 'Спарринг', 'mode.bag': 'Груша', 'bag.goal': 'Что качаем', 'bag.level': 'Уровень',
      'goal.power': 'Сила', 'goal.endurance': 'Выносливость', 'goal.speed': 'Скорость', 'goal.burst': 'Взрывная', 'goal.technique': 'Техника', 'goal.cardio': 'Кардио',
      'gsub.power': 'удар в полную силу', 'gsub.endurance': 'держать темп весь бой', 'gsub.speed': 'быстрые руки', 'gsub.burst': 'спокойно — и взрыв',
      'gsub.technique': 'серии, защита, ноги', 'gsub.cardio': 'плотные интервалы',
      'level.beginner': 'Новичок', 'level.amateur': 'Любитель', 'level.advanced': 'Продвинутый', 'level.pro': 'Профи',
      'plan.bag': '{goal} · {level} · {min} мин',
      'bag.desc': '{rounds} × {len} · отдых {rest} · {min} мин',
      'bag.warm': 'Разминка',
      'leg.calm': 'спокойно · колокол', 'leg.hard': 'сильно · свисток', 'leg.max': 'максимум · горн',
      'ready.unlock': 'Коснись экрана — включить звук', 'ready.unlockStomp': 'Коснись экрана — включить звук и топот',
      'ready.tap': 'Коснись экрана — старт', 'ready.tapStomp': 'Коснись или {how} — старт',
      'ready.done': 'Коснись — к началу', 'ready.doneStomp': '{how} — ещё раз · коснись — к началу',
      'ready.home': 'Совет: «Поделиться» → «На экран „Домой“» — таймер на весь экран, без панелей Safari.',
      'dim.tap': 'коснись экрана',

      'meter.try': 'топни дважды', 'meter.hits': 'Сработало: {n}',
      'mt.first': '1-й топ… давай второй', 'mt.second': '2-й… жду тишину', 'mt.quiet': 'слышу, но тихо',
      'mt.thin': 'звонко — не топот', 'mt.other': 'не похоже на твой топ', 'mt.unfelt': 'датчик не почувствовал', 'mt.rhythm': 'ударов больше двух',

      'don.title': 'Поддержать разработчика', 'don.sub': 'без рекламы — на кофе автору',
      'tab.progress': 'Прогресс', 'pr.week': 'Эта неделя', 'pr.weekSub': '{n} из {goal} тренировок', 'pr.goalN': 'цель {n}',
      'pr.streak': 'Серия', 'pr.streakSub': 'недель подряд с целью', 'pr.best': 'рекорд {n}',
      'pr.heat': 'Последние 12 недель', 'pr.month': 'Этот месяц', 'pr.total': 'Всего',
      'pr.line': '{rounds} · {time}', 'pr.weeks': '{n} нед.', 'pr.weekDone': '{w} — цель ✓', 'n.workouts': ['{n} тренировка', '{n} тренировки', '{n} тренировок'], 'st.weekDone': 'цель недели ✓', 'pr.h': '{h} ч {m} мин', 'pr.m': '{m} мин',
      'rem.on': 'Напоминания', 'rem.sub': 'в выбранные дни и время', 'rem.title': 'Пора на тренировку 🥊',
      'rem.go': 'Пара раундов — и неделя ближе к цели', 'rem.streak': 'Серия {n} нед. — не прерывай',
      'rem.denied': 'Разреши уведомления: Настройки iPhone → Раунды', 'wd.short': 'Пн,Вт,Ср,Чт,Пт,Сб,Вс',
      'st.week': 'неделя {n} из {goal}', 'st.streak': '🔥 {n} нед. подряд',
      'done.met': 'Цель недели выполнена!', 'wg.streak': 'недель подряд с целью', 'wg.week': 'Неделя', 'done.week': 'Неделя: {n} из {goal}',
      'tab.workout': 'Тренировка', 'tab.sound': 'Звук',
      'tab.hands': 'Без рук', 'tab.general': 'Общее',

      'opt.voice': 'Голосовой помощник', 'opt.voice.sub': 'номер раунда, «10 секунд», «отдых»',
      'opt.count': 'Счёт 5…1 вслух', 'opt.count.sub': 'в конце раунда и отдыха', 'grp.voice': 'Голос', 'opt.half': 'Сигнал «Половина»', 'opt.half.sub': 'в середине раунда', 'opt.volume': 'Громкость',
      'snd.title': 'Сигналы', 'snd.start': 'Начало раунда', 'snd.end': 'Конец раунда', 'snd.warn': 'Перед концом',
      'snd.bell': 'Звонок', 'snd.ding': 'Колокол', 'snd.gong': 'Гонг', 'snd.whistle': 'Свисток', 'snd.horn': 'Гудок', 'snd.clapper': 'Трещотка', 'snd.beeps': 'Бипы', 'snd.none': 'Нет',
      'snd.r_start': 'Звонок старта', 'snd.r_end': 'Звонок финиша', 'snd.r_bell': 'Ринг · запись', 'snd.r_gong': 'Гонг · запись', 'snd.r_whistle': 'Свисток · запись', 'snd.r_horn': 'Горн · запись', 'snd.r_sticks': 'Палочки · запись',
      'tick.title': 'Тиканье в конце', 'tick.0': 'Нет', 'tick.5': '5 с', 'tick.10': '10 с',
      'vs.loading': 'Загружаю голос…',
      'vs.missing': 'Файлы голоса не найдены — пока говорю голосом iPhone.',
      'vs.download': 'Загружаю голос {p}%…', 'vs.prepare': 'Готовлю голос {p}%…',

      'hands.stomp': 'Старт и пауза топотом', 'sp.title': 'Топ',
      'sm.off': 'Выкл', 'sm.mic': 'Микрофон', 'sm.motion': 'Датчик', 'sm.both': 'Оба',
      'smh.off': 'Старт и пауза — касанием экрана.',
      'smh.mic': 'Слышит глухой удар ногой по полу рядом с телефоном.',
      'smh.motion': 'Телефон лежит на полу или помосте — ловит вибрацию от топота. Звуки зала не мешают.',
      'smh.both': 'Срабатывает, только когда удар и слышно, и чувствуется. Меньше ложных стартов, телефон на полу.',
      'sp.single': 'Один', 'sp.double': 'Двойной',
      'during': 'Пауза топотом в тренировке', 'du.none': 'Нет', 'du.rest': 'В отдыхе', 'du.all': 'Всегда',
      'duh.noneMic': 'Микрофон выключается до конца тренировки — iPhone играет громче. Топот работает до старта и на паузе.',
      'duh.none': 'Во время тренировки топот не ставит паузу.',
      'duh.rest': 'В раунде топот не мешает, в отдыхе двойной топ — пауза.',
      'duh.all': 'В раунде топай у самого телефона.',
      'duh.quieter': ' Звук с микрофоном чуть тише.',
      'cal.title': 'Обучить под свой топот', 'cal.btn': 'Обучить', 'cal.off': 'Топот выключен',
      'cal.none': 'Топни 5 раз и подвигайся 10 секунд', 'cal.model': 'модель ✓ ({p}%)', 'cal.thr': 'порог ✓', 'cal.motion': 'датчик ✓',
      'cal.offline': '{parts} — работает офлайн',
      'opt.sens': 'Чувствительность',
      'opt.cmd': 'Голосовые команды', 'beta': 'бета',
      'opt.cmd.sub': '«старт», «пауза», «дальше», «сброс». Микрофон один — топот тогда работает через датчик',

      'opt.lang': 'Язык',
      'opt.font': 'Шрифт цифр', 'font.rounded': 'Скруглённый', 'font.classic': 'Обычный', 'font.din': 'Узкий', 'font.serif': 'Засечки', 'font.mono': 'Моно', 'font.lcd': 'Табло', 'font.sport': 'Спорт', 'font.heavy': 'Плотный', 'font.slab': 'Брусковый', 'font.chalk': 'Мел', 'font.marker': 'Маркер', 'font.typewriter': 'Машинка', 'font.elegant': 'Элегант', 'font.engraved': 'Гравюра',
      'opt.flip': 'Перевернуть на 180°', 'opt.flip.sub': 'если картинка вверх ногами',
      'opt.eco': 'Экономный экран', 'opt.eco.sub': 'чёрный фон, цветные цифры',
      'opt.dim': 'Гасить в ожидании через 2 мин', 'opt.dim.sub': 'экран не выключается, топот работает',

      'gate.btn': 'Включить',
      'gate.rot': 'Включи блокировку поворота в Пункте управления — таймер сам останется горизонтальным.',
      'gate.back': 'Нажми, чтобы вернуть звук — iPhone выключил его, пока таймер был в фоне.',

      'vl.prompt': 'Говори: «10 раундов по 2 минуты, отдых минута»',
      'vl.noAccess': 'Нет доступа к микрофону/речи', 'vl.again': 'Не расслышал, попробуй ещё раз',
      'vl.notUnderstood': 'Не понял. Пример: «12 раундов по 3 минуты, отдых минута»',
      'vl.unsupported': 'Распознавание речи не поддерживается. Обнови iOS или открой в Safari.',

      'cl.step1': 'Шаг 1 из 2', 'cl.setup': 'Настройка', 'cl.title1': 'Топни 5 раз',
      'cl.sub1': 'По одному, с паузой около секунды, как будешь запускать таймер. Телефон — там, где он обычно лежит.',
      'cl.step2': 'Шаг 2 из 2',
      'cl.sub2': 'Теперь НЕ топай: походи, попрыгай, побей по лапам или мешку рядом, поговори. Модель запомнит, что это не топот.',
      'cl.move': 'Двигайся: {n} с', 'cl.next': 'Дальше', 'cl.cancel': 'Отмена',
      'cl.needMode': 'Сначала выбери микрофон или датчик', 'cl.deaf': 'Топот не слушается — проверь разрешения',
      'cl.trained': 'модель обучена: {pos} топов, {neg} «не топов», точность {acc}%',
      'cl.thrOnly': 'порог настроен (для модели не хватило примеров «не топа» — подвигайся активнее на шаге 2)',
      'cl.motionOk': 'датчик настроен', 'cl.motionNo': 'датчик не почувствовал топот',
      'cl.done': 'Готово: {msg}', 'cl.fail': 'Не поймал топот — попробуй ещё раз', 'cl.reset': 'Обучение сброшено',

      't.loudOff': 'iPhone каждый раз спрашивал микрофон — теперь он не выключается на тренировку',
      't.noMicApi': 'Микрофон недоступен в этом браузере',
      't.noMic': 'Нет доступа к микрофону — разреши в Настройках iPhone или выбери «Датчик»',
      't.noMotion': 'Нет доступа к датчику движения', 't.motionAgain': 'Датчик: нажми «Включить» ещё раз',
      't.motionNA': 'Датчик движения недоступен',
      't.cmdOff': 'Голосовые команды выключены: микрофон отдан топоту',
      't.toMotion': 'Топот переключён на датчик: микрофон слушает команды',
      't.noSR': 'iPhone не дал доступ к распознаванию речи',
      't.update': 'Вышла новая версия — перезапусти таймер, когда закончишь',

      'say.prep': 'Приготовиться. {rounds}',
      'describe': '{rounds} по {len}, отдых {rest}'
    },

    en: {
      'app.title': 'Boxing Timer',
      'preset.spar': 'Sparring', 'preset.pro': 'Pro', 'preset.amateur': 'Amateur', 'preset.tabata': 'Tabata',
      'presets.aria': 'Workout presets',
      'chip.voice': 'Voice', 'settings': 'Settings',

      'w.rounds': 'Rounds', 'w.round': 'Round', 'w.rest': 'Rest', 'w.prep': 'Countdown', 'w.warn': 'Warning before end',
      'none': 'off', 'unit.s': 's',

      'ph.prep': 'GET READY', 'ph.round': 'BOX', 'ph.rest': 'REST', 'ph.pause': 'PAUSED',
      'round.n': 'ROUND <b>{n}</b><span>/{total}</span>', 'round.last': 'LAST ROUND', 'round.next': 'next', 'round.nextLast': 'LAST ROUND',

      'finish': 'DONE',
      'n.rounds': ['{n} round', '{n} rounds'],
      'summary': '{rounds} × {len} · {min} min of boxing',
      'btn.resume': 'Resume', 'btn.done': 'Done',
      'skip.finish': 'Finish', 'skip.rest': 'To rest', 'skip.last': 'To last round', 'skip.round': 'To round {n}',
      'reset': 'Reset', 'reset.confirm': 'Really reset?',
      'pause.stomp': '{how} or tap the screen to resume', 'pause.tap': 'Tap the screen to resume',

      'how.double': 'stomp twice', 'how.single': 'stomp',
      'total': 'workout ≈ {min} min',
      'st.start': '{how} to start', 'st.deaf': 'Stomp can’t hear — turn on',
      'plan.rest': 'rest {t}', 'plan.noRest': 'no rest',
      'mode.spar': 'Sparring', 'mode.bag': 'Heavy bag', 'bag.goal': 'What to train', 'bag.level': 'Level',
      'goal.power': 'Power', 'goal.endurance': 'Endurance', 'goal.speed': 'Speed', 'goal.burst': 'Explosive', 'goal.technique': 'Technique', 'goal.cardio': 'Cardio',
      'gsub.power': 'full-power shots', 'gsub.endurance': 'hold the pace all fight', 'gsub.speed': 'fast hands', 'gsub.burst': 'steady, then explode',
      'gsub.technique': 'combos, defense, feet', 'gsub.cardio': 'dense intervals',
      'level.beginner': 'Beginner', 'level.amateur': 'Amateur', 'level.advanced': 'Advanced', 'level.pro': 'Pro',
      'plan.bag': '{goal} · {level} · {min} min',
      'bag.desc': '{rounds} × {len} · rest {rest} · {min} min',
      'bag.warm': 'Warm-up',
      'leg.calm': 'steady · bell', 'leg.hard': 'hard · whistle', 'leg.max': 'all out · horn',
      'ready.unlock': 'Tap the screen to turn on sound', 'ready.unlockStomp': 'Tap the screen to turn on sound and stomp',
      'ready.tap': 'Tap the screen to start', 'ready.tapStomp': 'Tap or {how} to start',
      'ready.done': 'Tap to go back', 'ready.doneStomp': '{how} to go again · tap to go back',
      'ready.home': 'Tip: Share → Add to Home Screen — full screen, no Safari bars.',
      'dim.tap': 'tap the screen',

      'meter.try': 'stomp twice', 'meter.hits': 'Triggered: {n}',
      'mt.first': '1st stomp… now the second', 'mt.second': '2nd… waiting for quiet', 'mt.quiet': 'heard it, too quiet',
      'mt.thin': 'sharp, not a stomp', 'mt.other': 'doesn’t match your stomp', 'mt.unfelt': 'sensor didn’t feel it', 'mt.rhythm': 'more than two hits',

      'don.title': 'Support the developer', 'don.sub': 'free, no ads — buy me a coffee',
      'tab.progress': 'Progress', 'pr.week': 'This week', 'pr.weekSub': '{n} of {goal} workouts', 'pr.goalN': 'goal {n}',
      'pr.streak': 'Streak', 'pr.streakSub': 'weeks in a row with the goal met', 'pr.best': 'best {n}',
      'pr.heat': 'Last 12 weeks', 'pr.month': 'This month', 'pr.total': 'All time',
      'pr.line': '{rounds} · {time}', 'pr.weeks': '{n} wk', 'pr.weekDone': '{w} — goal done ✓', 'n.workouts': ['{n} workout', '{n} workouts'], 'st.weekDone': 'weekly goal ✓', 'pr.h': '{h} h {m} min', 'pr.m': '{m} min',
      'rem.on': 'Reminders', 'rem.sub': 'on the days and time you pick', 'rem.title': 'Time to train 🥊',
      'rem.go': 'A few rounds and your week is closer to the goal', 'rem.streak': '{n}-week streak — keep it going',
      'rem.denied': 'Allow notifications: iPhone Settings → Rounds', 'wd.short': 'Mo,Tu,We,Th,Fr,Sa,Su',
      'st.week': 'week {n}/{goal}', 'st.streak': '🔥 {n}-week streak',
      'done.met': 'Weekly goal done!', 'wg.streak': 'weeks in a row', 'wg.week': 'Week', 'done.week': 'This week: {n} of {goal}',
      'tab.workout': 'Workout', 'tab.sound': 'Sound',
      'tab.hands': 'Hands-free', 'tab.general': 'General',

      'opt.voice': 'Voice coach', 'opt.voice.sub': 'round number, “ten seconds”, “rest”',
      'opt.count': 'Count 5…1 out loud', 'opt.count.sub': 'at the end of round and rest', 'grp.voice': 'Voice', 'opt.half': '“Halfway” signal', 'opt.half.sub': 'mid-round', 'opt.volume': 'Volume',
      'snd.title': 'Signals', 'snd.start': 'Round start', 'snd.end': 'Round end', 'snd.warn': 'Before the end',
      'snd.bell': 'Bell', 'snd.ding': 'Ding', 'snd.gong': 'Gong', 'snd.whistle': 'Whistle', 'snd.horn': 'Horn', 'snd.clapper': 'Clapper', 'snd.beeps': 'Beeps', 'snd.none': 'None',
      'snd.r_start': 'Start bell', 'snd.r_end': 'End bell', 'snd.r_bell': 'Ring bell · rec', 'snd.r_gong': 'Gong · rec', 'snd.r_whistle': 'Whistle · rec', 'snd.r_horn': 'Air horn · rec', 'snd.r_sticks': 'Sticks · rec',
      'tick.title': 'Ticking at the end', 'tick.0': 'Off', 'tick.5': '5 s', 'tick.10': '10 s',
      'vs.loading': 'Loading voice…',
      'vs.missing': 'Voice files not found — using the iPhone voice for now.',
      'vs.download': 'Downloading voice {p}%…', 'vs.prepare': 'Preparing voice {p}%…',

      'hands.stomp': 'Start and pause by stomping', 'sp.title': 'Stomp',
      'sm.off': 'Off', 'sm.mic': 'Mic', 'sm.motion': 'Motion', 'sm.both': 'Both',
      'smh.off': 'Start and pause by tapping the screen.',
      'smh.mic': 'Hears a dull stomp on the floor near the phone.',
      'smh.motion': 'Phone lies on the floor or ring — feels the stomp vibration. Gym noise doesn’t matter.',
      'smh.both': 'Fires only when the stomp is both heard and felt. Fewer false starts; phone on the floor.',
      'sp.single': 'Single', 'sp.double': 'Double',
      'during': 'Pause by stomping mid-workout', 'du.none': 'Never', 'du.rest': 'During rest', 'du.all': 'Always',
      'duh.noneMic': 'The mic turns off for the workout so the iPhone plays louder. Stomp works before the start and while paused.',
      'duh.none': 'Stomping doesn’t pause the workout.',
      'duh.rest': 'Ignored during rounds; during rest a double stomp pauses.',
      'duh.all': 'Mid-round, stomp right by the phone.',
      'duh.quieter': ' Sound is a bit quieter with the mic on.',
      'cal.title': 'Train it on your stomp', 'cal.btn': 'Train', 'cal.off': 'Stomp is off',
      'cal.none': 'Stomp 5 times, then move around for 10 seconds', 'cal.model': 'model ✓ ({p}%)', 'cal.thr': 'threshold ✓', 'cal.motion': 'motion ✓',
      'cal.offline': '{parts} — works offline',
      'opt.sens': 'Sensitivity',
      'opt.cmd': 'Voice commands', 'beta': 'beta',
      'opt.cmd.sub': '“start”, “pause”, “next”, “reset”. One mic — stomp then uses the motion sensor',

      'opt.lang': 'Language',
      'opt.font': 'Digit font', 'font.rounded': 'Rounded', 'font.classic': 'Classic', 'font.din': 'Condensed', 'font.serif': 'Serif', 'font.mono': 'Mono', 'font.lcd': 'Scoreboard', 'font.sport': 'Sport', 'font.heavy': 'Heavy', 'font.slab': 'Slab', 'font.chalk': 'Chalk', 'font.marker': 'Marker', 'font.typewriter': 'Typewriter', 'font.elegant': 'Elegant', 'font.engraved': 'Engraved',
      'opt.flip': 'Rotate 180°', 'opt.flip.sub': 'if the picture is upside down',
      'opt.eco': 'Battery saver screen', 'opt.eco.sub': 'black background, colored digits',
      'opt.dim': 'Dim when idle after 2 min', 'opt.dim.sub': 'screen stays on, stomp keeps working',

      'gate.btn': 'Enable',
      'gate.rot': 'Turn on Rotation Lock in Control Center — the timer stays in landscape on its own.',
      'gate.back': 'Tap to bring the sound back — iOS muted it while the timer was in the background.',

      'vl.prompt': 'Say: “10 rounds of 2 minutes, rest 1 minute”',
      'vl.noAccess': 'No access to the microphone or speech', 'vl.again': 'Didn’t catch that, try again',
      'vl.notUnderstood': 'Didn’t get it. Example: “12 rounds of 3 minutes, rest 1 minute”',
      'vl.unsupported': 'Speech recognition isn’t supported. Update iOS or open in Safari.',

      'cl.step1': 'Step 1 of 2', 'cl.setup': 'Setup', 'cl.title1': 'Stomp 5 times',
      'cl.sub1': 'One at a time, about a second apart, the way you’ll start the timer. Phone where it usually lies.',
      'cl.step2': 'Step 2 of 2',
      'cl.sub2': 'Now DON’T stomp: walk, jump, hit pads or the bag nearby, talk. The model learns this is not a stomp.',
      'cl.move': 'Move: {n} s', 'cl.next': 'Next', 'cl.cancel': 'Cancel',
      'cl.needMode': 'Pick microphone or motion sensor first', 'cl.deaf': 'Stomp isn’t listening — check permissions',
      'cl.trained': 'model trained: {pos} stomps, {neg} non-stomps, accuracy {acc}%',
      'cl.thrOnly': 'threshold set (not enough non-stomp examples for the model — move more in step 2)',
      'cl.motionOk': 'motion sensor tuned', 'cl.motionNo': 'motion sensor didn’t feel the stomp',
      'cl.done': 'Done: {msg}', 'cl.fail': 'Didn’t catch the stomp — try again', 'cl.reset': 'Training reset',

      't.loudOff': 'iOS kept asking for the mic — it now stays on during the workout',
      't.noMicApi': 'The microphone isn’t available in this browser',
      't.noMic': 'No microphone access — allow it in iPhone Settings or pick “Motion”',
      't.noMotion': 'No access to the motion sensor', 't.motionAgain': 'Motion sensor: tap “Enable” again',
      't.motionNA': 'Motion sensor not available',
      't.cmdOff': 'Voice commands off: the mic is used for stomping',
      't.toMotion': 'Stomp switched to the motion sensor: the mic listens for commands',
      't.noSR': 'iOS denied speech recognition',
      't.update': 'A new version is ready — restart the timer when you’re done',

      'say.prep': 'Get ready. {rounds}',
      'describe': '{rounds} of {len}, rest {rest}'
    }
  };

  function pluralIdx(lang, n) {
    n = Math.abs(Math.floor(n));
    if (lang === 'en') return n === 1 ? 0 : 1;
    var a = n % 100, b = n % 10;
    if (a > 10 && a < 20) return 2;
    if (b === 1) return 0;
    if (b >= 2 && b <= 4) return 1;
    return 2;
  }

  function t(lang, key, vars) {
    var d = DICT[lang] || DICT.ru, s = d.hasOwnProperty(key) ? d[key] : DICT.ru.hasOwnProperty(key) ? DICT.ru[key] : key;
    if (Array.isArray(s)) s = s[pluralIdx(lang, vars && vars.n != null ? vars.n : 0)];
    return vars ? s.replace(/\{(\w+)\}/g, function (m, k) { return vars.hasOwnProperty(k) ? vars[k] : m; }) : s;
  }

  var api = { t: t, DICT: DICT, LANGS: ['ru', 'en'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BoxI18n = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
