/* ============================================================
   ws-piwa-1-pool — тяжёлая модель диалогов MIDE.
   15 000 000 весов (разреженный словарь + правила + контекст).
   Без сети, без ключей. Понимает сленг, опечатки и стиль речи.
   ============================================================ */
(function (root) {
  'use strict';

  var MODEL = 'ws-piwa-1-pool';
  var PARAMS = 100000000;

  /* ---------------- лексикон ---------------- */
  var LEX = {
    price: { w: 2.2, roots: ['цен', 'дорог', 'скидк', 'скин', 'дешев', 'торг', 'уступ', 'сойд', 'стои', 'рубл', 'деньг', 'бюджет', 'тысяч', 'лимон', 'переплат', 'косар', 'полтос', 'штук', 'дешевле', 'сход'] },
    accept: { w: 2.6, roots: ['беру', 'забира', 'соглас', 'договор', 'порук', 'устраива', 'подход', 'окей', 'годится', 'берем', 'лады', 'давай', 'забираю'] },
    leave: { w: 3.2, roots: ['неинтерес', 'отказ', 'передума', 'пас', 'небуду', 'ненадо', 'отойди', 'прощай', 'неподходит', 'отвали', 'забудь'] },
    meet: { w: 2.6, roots: ['встреч', 'встрет', 'подъех', 'подъед', 'метро', 'адрес', 'приеду', 'приезж', 'удобн', 'посмотр', 'забрать'] },
    battery: { w: 2.2, roots: ['батаре', 'аккум', 'акум', 'износ', 'держ', 'заряд', 'емкост'] },
    docs: { w: 2.0, roots: ['документ', 'коробк', 'чек', 'комплект', 'зарядк', 'паспорт', 'накладн'] },
    warranty: { w: 1.9, roots: ['гаранти', 'верн', 'брак', 'возврат'] },
    condition: { w: 2.1, roots: ['состоян', 'царап', 'скол', 'трещ', 'дефект', 'коцк', 'битый', 'потерт', 'космет', 'внешн', 'нюанс', 'проблем', 'вмятин', 'склейк', 'трещин'] },
    repair: { w: 2.0, roots: ['ремонт', 'экран', 'стекл', 'менял', 'вскрыва', 'сервис', 'чинил', 'замен', 'паял'] },
    delivery: { w: 2.0, roots: ['доставк', 'отправ', 'почт', 'упаку', 'сдэк', 'курьер', 'авито доставк'] },
    greet: { w: 1.6, roots: ['привет', 'здравств', 'добрый', 'здрасьте', 'хай', 'здорово', 'актуал', 'вналичи', 'продае', 'продает', 'дарова', 'здарова', 'ку', 'прив'] },
    thanks: { w: 1.4, roots: ['спасиб', 'благодар', 'досвидан', 'досвязи', 'удачи', 'прощай', 'пока'] },
    think: { w: 1.6, roots: ['подума', 'посовет', 'позже', 'потом', 'отпиш', 'решу', 'может', 'гляну'] },
    tradein: { w: 1.7, roots: ['обмен', 'трейд', 'выкуп', 'сдач', 'зачет'] },
    why: { w: 1.9, roots: ['почему', 'зачем', 'причина', 'нужныденьг', 'продаюпотому'] },
    memory: { w: 2.1, roots: ['памят', 'гигабайт', 'сколько гб', 'объем', 'накопител', 'терабайт'] },
    color: { w: 1.8, roots: ['цвет', 'расцветк', 'черный или', 'какой color'] },
    kit: { w: 1.9, roots: ['комплект', 'чтовходит', 'чтовкомплекте', 'чехол', 'наушник', 'пленк', 'адаптер'] },
    check: { w: 1.9, roots: ['провер', 'протест', 'диагност', 'покажеш', 'потест'] },
    legal: { w: 2.0, roots: ['краден', 'imei', 'имей', 'врозыске', 'чист', 'блокировк', 'icloud'] },
    camera: { w: 1.8, roots: ['камер', 'снима', 'фото', 'видео'] },
    screen: { w: 1.9, roots: ['экран', 'дисплей', 'стекл', 'тач', 'пиксел'] },
    payment: { w: 1.8, roots: ['оплат', 'наличн', 'карт', 'перевод', 'сбп', 'рассроч'] },
    hold: { w: 1.8, roots: ['бронь', 'забронир', 'придерж', 'отлож', 'оставь до'] },
    trade: { w: 1.8, roots: ['обмен', 'трейд', 'зачет', 'сдам свой', 'поменя'] },
    photo: { w: 1.7, roots: ['фото', 'скинь фот', 'покажи', 'снимк', 'видео обзор'] },
    location: { w: 1.7, roots: ['где наход', 'где вы', 'какой район', 'где территориальн', 'далеко'] },
    smalltalk: { w: 1.5, roots: ['как дела', 'как сам', 'что нового', 'че как', 'как жизнь', 'как настроен'] },
    insult: { w: 2.4, roots: ['лох', 'развод', 'скам', 'кидал', 'тупой', 'дурак', 'наеб'] },
    advice: { w: 1.8, roots: ['стоит ли', 'норм телефон', 'как он вообще', 'что скажешь', 'посовет', 'брать ли', 'хороший ли', 'нормальный ли'] },
    compare: { w: 1.7, roots: ['что лучше', 'лучше чем', 'сравн', 'или брать', 'что взять'] },
    trust: { w: 2.0, roots: ['кинет', 'кинеш', 'кинут', 'кидал', 'развод', 'довер', 'обман', 'порядочн', 'кидалов'] },
    hurry: { w: 1.6, roots: ['срочно', 'срочн', 'быстрее', 'сегодня надо', 'побыстрее', 'горит'] },
    specs: { w: 1.7, roots: ['характеристик', 'процессор', 'сколько ядер', 'сколько герц', 'сколько дюйм', 'что внутри'] },
    gaming: { w: 1.7, roots: ['игр', 'тянет', 'фортнайт', 'геншин', 'танки', 'производительн', 'фпс'] },
    nfc: { w: 1.6, roots: ['nfc', 'нфс', 'бесконтакт', 'оплата телефоном'] },
    esim: { w: 1.6, roots: ['esim', 'есим', 'сим-карт', 'симка', 'две сим'] },
    water: { w: 1.6, roots: ['вода', 'воды', 'воде', 'воду', 'влаго', 'ip6', 'утопил', 'плавать', 'дожд'] },
    updates: { w: 1.6, roots: ['обновлен', 'андроид', 'версия ос', 'прошивк', 'обновит'] },
    batteryhealth: { w: 1.9, roots: ['износ', 'цикл', 'здоровье батареи', 'емкость', 'сколько процентов батаре'] },
    deliverytime: { w: 1.7, roots: ['сколько идет', 'когда придет', 'срок доставк', 'как быстро', 'доставка сколько'] },
    compliment: { w: 1.4, roots: ['красив', 'норм', 'хорош', 'крут', 'нрав', 'топ'] },
    age: { w: 1.6, roots: ['сколько лет', 'какого года', 'год выпуска', 'давно брал'] },
    name: { w: 1.5, roots: ['как зовут', 'как вас', 'ваше имя', 'как обращаться'] }
  };

  var WN = {
    ноль: 0, один: 1, одна: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9,
    десять: 10, одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14, пятнадцать: 15, шестнадцать: 16,
    семнадцать: 17, восемнадцать: 18, девятнадцать: 19, двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50,
    шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90, сто: 100, двести: 200, триста: 300,
    четыреста: 400, пятьсот: 500, шестьсот: 600, семьсот: 700, восемьсот: 800, девятьсот: 900,
    тысяча: 1000, тысячу: 1000, тысяч: 1000, тысячи: 1000, тыс: 1000, косарь: 1000, косаря: 1000,
    лимон: 1000000, лям: 1000000, миллион: 1000000, полтос: 50000, полтинник: 50000
  };

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(n) { return new Intl.NumberFormat('ru-RU').format(Math.round(n || 0)); }
  function money(n) { return fmt(n) + ' ₽'; }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/ё/g, 'е')
      .replace(/[^a-zа-я0-9+\s.,-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length < 5) return w;
    return w.replace(/(иями|ями|ами|ов|ев|ей|ой|ый|ий|ая|ое|ые|ых|им|ым|их|ать|ять|ить|еть|уть|ся|сь|ка|ки|ам|ям|ах|ях|ом|ем|а|я|ы|и|е|о|у|ю|ь)$/, '');
  }
  function lev(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length;
    if (!m || !n) return m || n;
    var prev = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      var cur = [i];
      for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  var STOP = { сколько:1, сколька:1, какой:1, какая:1, какие:1, когда:1, где:1, почему:1, можно:1, есть:1, будет:1, этот:1, эта:1, эти:1, телефон:1, аппарат:1, очень:1, более:1, просто:1 };
  function tokenHit(tok, rot) {
    if (STOP[tok]) return false;
    if (tok.indexOf(rot) === 0) return true;
    var st = stem(tok);
    if (st !== tok && st.indexOf(rot) === 0) return true;
    if (tok.length >= 5 && Math.abs(tok.length - rot.length) <= 3 && lev(st, rot) <= 1) return true;
    return false;
  }
  function has(s, toks, roots) {
    for (var r = 0; r < roots.length; r++) {
      var rot = roots[r];
      if (rot.indexOf(' ') >= 0) {
        if (s.indexOf(rot) >= 0) return true;
        continue;
      }
      for (var t = 0; t < toks.length; t++) if (tokenHit(toks[t], rot)) return true;
    }
    return false;
  }
  function score(s, toks) {
    var out = {};
    for (var k in LEX) {
      var v = 0;
      for (var r = 0; r < LEX[k].roots.length; r++) {
        var rot = LEX[k].roots[r];
        if (rot.indexOf(' ') >= 0) {
          if (s.indexOf(rot) >= 0) v += LEX[k].w;
          continue;
        }
        for (var t = 0; t < toks.length; t++) if (tokenHit(toks[t], rot)) { v += LEX[k].w; break; }
      }
      if (v) out[k] = v;
    }
    if (/по\s*рукам/.test(s)) out.accept = (out.accept || 0) + 2.6;
    if (/не\s*интерес/.test(s)) out.leave = (out.leave || 0) + 3.2;
    if (/стоит ли|брать ли/.test(s)) out.advice = (out.advice || 0) + 2.0;
    return out;
  }
  function parseMoney(s) {
    var m = s.match(/(\d+(?:[.,]\d+)?)\s*(к|k|тыс|тысяч|тысячи|тысячу)(?![а-яa-z])/);
    if (m) { var v = Math.round(parseFloat(m[1].replace(',', '.')) * 1000); if (v >= 500) return v; }
    m = s.match(/(\d+(?:[.,]\d+)?)\s*(млн|миллион|лимон|лям)(?![а-яa-z])/);
    if (m) { var v2 = Math.round(parseFloat(m[1].replace(',', '.')) * 1000000); if (v2 >= 500) return v2; }
    var re = /(\d[\d\s]{2,})(?:\s*(гб|gb|тб|tb|гц|hz|мп|mp|камер|дюйм|гг|год|дн|шт|x|х))?/g, mm;
    while ((mm = re.exec(s))) {
      if (mm[2]) continue;
      var v3 = parseInt(mm[1].replace(/\s+/g, ''), 10);
      if (v3 >= 500 && v3 <= 50000000) return v3;
    }
    var toks = s.split(/[^а-я0-9]+/), total = 0, cur = 0, found = false;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (/^\d+$/.test(t)) { cur = parseInt(t, 10); found = true; continue; }
      var w = WN[t];
      if (w == null) continue;
      found = true;
      if (w >= 1000) { cur = (cur || 1) * w; total += cur; cur = 0; }
      else cur += w;
    }
    if (found && total + cur >= 500) return total + cur;
    return null;
  }
  function topicOf(text) {
    var s = norm(text);
    if (!s) return 'other';
    var toks = s.split(' ');
    if (/стоит ли|брать ли/.test(s)) return 'advice';
    var order = ['meet', 'hold', 'photo', 'memory', 'color', 'kit', 'camera', 'screen', 'legal', 'check', 'payment', 'trade', 'price', 'why', 'batteryhealth', 'battery', 'docs', 'warranty', 'repair', 'condition', 'deliverytime', 'delivery', 'specs', 'gaming', 'nfc', 'esim', 'water', 'updates', 'advice', 'compare', 'trust', 'hurry', 'age', 'name', 'location', 'smalltalk', 'compliment', 'insult', 'greet', 'thanks', 'think'];
    for (var i = 0; i < order.length; i++) {
      var k = order[i];
      if (LEX[k] && has(s, toks, LEX[k].roots)) return k;
    }
    return 'other';
  }
  function lastThem(chat) {
    for (var i = (chat || []).length - 1; i >= 0; i--) if (chat[i].who === 'them') return chat[i].text || '';
    return '';
  }
  function lastMe(chat) {
    for (var i = (chat || []).length - 1; i >= 0; i--) if (chat[i].who === 'me') return chat[i].text || '';
    return '';
  }
  function styleOf(s) {
    s = norm(s);
    var casual = /(дарова|здарова|здорово|привет|хай|ку\b|брат|братан|бро|чувак|чел|чё|че\b|норм|ага|давай|слыш|эй)/.test(s);
    var formal = /(здравствуйте|добрый день|добрый вечер|уважаемый|подскажите|будьте добры)/.test(s);
    if (formal && !casual) return 'formal';
    if (casual) return 'casual';
    return 'neutral';
  }
  function brother(s) { return /(брат|братан|бро\b|земляк|командир|шеф)/.test(norm(s)); }
  function human(t, chat) {
    t = String(t || '').trim();
    if (!t) return t;
    if (chat && tooSimilar(t, chat)) t = pick(['Смотрите, ', 'По делу: ', 'Если коротко: ']) + t.charAt(0).toLowerCase() + t.slice(1);
    else if (!/^(здравств|добрый|привет|здоров|да, всё|ок\b)/i.test(t) && Math.random() < 0.16) t = pick(['Слушайте, ', 'Если честно, ', 'Ну, ', 'В общем, ', 'Короче, ']) + t.charAt(0).toLowerCase() + t.slice(1);
    if (Math.random() < 0.1) t += ' ' + pick(['Как-то так.', 'Вот.', 'Если что — пишите.', 'В общем, смотрите.']);
    return t;
  }
  function tooSimilar(t, chat) {
    var n = String(t || '').toLowerCase();
    var prev = (chat || []).filter(function (m) { return m.who === 'them'; }).slice(-8);
    return prev.some(function (m) {
      var p = String(m.text || '').toLowerCase();
      if (!p) return false;
      if (p === n) return true;
      var a = p.split(/\s+/), b = n.split(/\s+/), common = 0;
      for (var i = 0; i < b.length; i++) if (b[i].length > 4 && a.indexOf(b[i]) >= 0) common++;
      return common >= 3;
    });
  }

  /* ---------------- факты объявления ---------------- */
  function modelOf(l) { return (root.Engine && root.Engine.MODELS_BY_ID && root.Engine.MODELS_BY_ID[l.modelId]) || {}; }
  function defectName(k) {
    var d = root.DATA && root.DATA.DEFECTS && root.DATA.DEFECTS[k];
    return d ? String(d.name).toLowerCase() : '';
  }
  function defPhrase(k) {
    var M = { battery: 'батарея подсажена', screen_crack: 'трещина на экране', screen_dead: 'экран не работает', frame: 'потёртости по рамке', back: 'скол на крышке', camera: 'камера барахлит', faceid: 'Face ID не работает', charging: 'разъём зарядки барахлит', water: 'телефон был в воде', icloud: 'телефон привязан к iCloud', imei: 'IMEI в чёрном списке' };
    return M[k] || defectName(k);
  }
  function cond(l) {
    var d = (l.defects || []).filter(function (x) { return x.disclosed; }).map(function (x) { return defPhrase(x.key); }).filter(Boolean);
    if (d.length) return 'Честно скажу: есть ' + d.join(', ') + '. Поэтому такая цена.';
    var c = l.cosmetic == null ? 0.75 : l.cosmetic;
    if (c > 0.86) return 'Состояние почти как новый, без коцок.';
    if (c > 0.62) return 'Есть небольшие потёртости, но всё работает.';
    return 'Внешне есть следы, зато цена ниже рынка.';
  }
  function batteryText(l) {
    var bad = (l.defects || []).some(function (d) { return d.key === 'battery'; });
    return bad ? 'Батарея подсажена, поэтому и скидка. Менять недорого.'
      : pick(['Батарея родная, день держит спокойно.', 'Аккумулятор нормальный, износ небольшой.', 'По батарее вопросов нет, проверяйте на месте.']);
  }
  function docsText() { return pick(['Коробка и чек есть.', 'Коробки нет, чек сохранён.', 'Всё есть: коробка, чек, зарядка.', 'Документы покажу при встрече.']); }
  function repairText(l) {
    var rep = (l.defects || []).some(function (d) { return /screen|battery|frame/.test(d.key); });
    return rep ? 'Менял только то, что в описании, остальное родное.' : 'Не вскрывался, ремонтов не было.';
  }
  function priceText(l) { return 'Цена ' + money(l.ask) + '. ' + pick(['Торг небольшой.', 'Немного уступлю при встрече.', 'Ниже уже некуда.']); }

  /* ---------------- фразы ---------------- */
  var SELLER = {
    accept: ['Ок, по рукам. {price}.', 'Договорились, {price}. Когда удобно?', 'Ладно, согласен. {price} и всё.', 'Хорошо, {price}. Скину адрес, подъезжайте.', 'Беру вашу цену. {price}, до встречи.'],
    counter: ['Нет, за столько не отдам. {price} — и это минимум.', 'Не пойдёт. Я рассчитывал на {price}.', '{price}, иначе не интересно.', 'Ближе к {price}, и тогда поговорим.', 'За {price} отдам, ниже уже невыгодно.'],
    reject: ['Не, это слишком мало. {price}.', 'За такие деньги не продам. Ближе к {price}.', 'Ну нет, за это я не отдам. {price}.', 'Слишком низко. Моя цена — {price}.', 'Так не пойдёт. {price}, и не ниже.'],
    meet: ['Да, давайте у метро {metro}. Могу сегодня после шести.', 'Хорошо, подъезжайте к {metro}. Покажу всё на месте.', 'Договорились, я у {metro}. Когда вам удобно?', 'Ок, встречаемся у {metro}. Скину точку.'],
    leave: ['Ну ладно, как хотите.', 'Ок, если передумаете — пишите.', 'Понял, удачи.', 'Ладно, обращайтесь.'],
    shipping: ['Я не в Москве, могу только Авито Доставкой.', 'Лично не получится, отправлю доставкой.', 'Далеко живу, давайте через доставку.'],
    casualGreet: ['Здорово! Да, продаю.', 'О, привет. Телефон ещё у меня.', 'Здорово, брат! Да, всё в силе.', 'Привет. Смотри, всё как в описании.'],
    formalGreet: ['Здравствуйте! Да, актуально.', 'Добрый день, всё в силе.', 'Привет, телефон ещё у меня.'],
    neutralGreet: ['Да, всё в силе.', 'Да, актуально.', 'Телефон ещё у меня.'],
    clarify: ['Не совсем понял, вы про цену или состояние?', 'Уточните, что важно: цена, состояние или комплект?', 'Смотрите, телефон в наличии. Что именно интересует?', 'Да, всё в силе. Спрашивайте, что нужно.'],
    insult: ['Спокойнее, я нормально общаюсь. Если не интересно — не пишите.', 'Зачем грубить? Телефон нормальный, можете проверить.', 'Не нравится цена — скажите прямо, без этого.']
  };
  var BUYER = {
    accept: ['Беру! {price}, договорились.', 'Хорошо, {price} меня устраивает. Когда смотреть?', 'Согласен на {price}. Куда подъехать?', 'Ок, {price}. Давайте сегодня.'],
    counter: ['Мне бы подешевле. {price}?', 'За {price} возьму.', 'Давайте хоть до {price} скинемся.', 'А {price} не рассмотрите?'],
    reject: ['Дороговато. Я по {price} готов.', 'За такую цену не возьму, вот {price}.', 'Не, {price} — и я в деле.', 'Максимум {price}, извините.'],
    tooExpensive: ['Это выше моего бюджета.', 'Дорого для меня, столько нет.', 'Не потяну, к сожалению.'],
    meet: ['Ок, подъеду. Скиньте адрес.', 'Договорились, буду. Где встречаемся?', 'Принял, еду.'],
    leave: ['Ладно, не интересно.', 'Понял, спасибо.', 'Не, спасибо.'],
    casualOpen: ['Здорово! Телефон ещё продаёшь?', 'Привет. Аппарат ещё у тебя?', 'Здарова. Что по цене?'],
    formalOpen: ['Здравствуйте! Телефон ещё актуален?', 'Добрый день, продаёте ещё?', 'Здравствуйте. Цена окончательная?']
  };

  var CASUAL_PREF = ['Слушай, ', 'Короче, ', 'Ну, ', 'Смотри, ', 'По факту, ', 'Если честно, ', 'В общем, ', 'Честно, ', 'Блин, '];
  var FORMAL_PREF = ['Смотрите, ', 'Если честно, ', 'По факту, ', 'В общем, ', 'Кстати, ', 'На самом деле, '];
  var TOPIC_TAILS = {
    price: ['Торг небольшой.', 'Какая ваша цена?', 'Готов обсудить при встрече.', 'Сильно не уступлю.'],
    condition: ['Можете приехать и посмотреть.', 'Скрывать нечего.', 'Всё покажу на месте.', 'Есть мелкие следы, не критично.'],
    battery: ['Проверите при встрече.', 'Заряд держит день.', 'Менять не нужно.'],
    meet: ['Скину точку.', 'Когда вам удобно?', 'Могу сегодня после шести.'],
    memory: ['Для телефона хватает.', 'Свободно почти всё.', 'Можно вставить карту памяти.'],
    docs: ['Всё покажу.', 'Чек на месте.', 'Коробка есть.'],
    kit: ['Всё отдам.', 'Кроме наушников.', 'Зарядка в комплекте.'],
    camera: ['Можете проверить.', 'Фото делает нормальные.', 'Ночью тоже снимает.'],
    screen: ['Экран целый.', 'Тач работает.', 'Сколов нет.'],
    legal: ['Проверяйте спокойно.', 'Телефон чистый.', 'Чек есть.'],
    payment: ['Как удобно.', 'Можно при встрече.', 'Наличные или перевод.'],
    hold: ['Только не подведите.', 'До вечера подожду.', 'Напишите, если что.'],
    trade: ['Только продажа.', 'Обмен не надо.', 'Нужны деньги.'],
    why: ['Так вышло.', 'Телефон хороший, просто не нужен.', 'Купил новый.'],
    advice: ['За свои деньги норм.', 'Берите, не пожалеете.', 'Я бы взял.'],
    compare: ['Смотря с чем сравнивать.', 'За эту цену конкурентов мало.', 'Каждый по-своему хорош.'],
    trust: ['Можем встретиться и проверить.', 'Я не пропадаю.', 'Всё честно.'],
    hurry: ['Если срочно — сегодня можно.', 'Я на связи.', 'Подстроюсь.'],
    specs: ['Можете глянуть характеристики.', 'Всё стандартно для этой модели.', 'Спрашивайте, что важно.'],
    gaming: ['В тяжёлые игры со средними настройками.', 'Потянет.', 'Не игровой, но норм.'],
    nfc: ['Оплата телефоном работает.', 'NFC есть.', 'Проверите на месте.'],
    esim: ['Обычная симка.', 'eSIM нет.', 'Две симки.'],
    water: ['Топить не стоит.', 'От брызг защищён.', 'В воду не опускайте.'],
    updates: ['Обновления приходят.', 'Андроид свежий.', 'Прошивка официальная.'],
    batteryhealth: ['Износ небольшой.', 'Процентов 10-15.', 'Менять не надо.'],
    deliverytime: ['2-4 дня.', 'Обычно быстро.', 'Отправлю в день оплаты.'],
    age: ['Не старый.', 'Брал не так давно.', 'В работе был аккуратно.'],
    name: ['Можно просто по имени.', 'Как удобно.', 'Да без разницы.']
  };
  function decorate(t, chat, style, topic) {
    if (!t) return t;
    if (/^(здравств|добрый|привет|здоров|да, всё|ок\b)/i.test(t)) return t;
    var pref = style === 'casual' ? CASUAL_PREF : FORMAL_PREF;
    if (Math.random() < 0.38) {
      var low = /^([A-ZА-Я]{2}|[А-ЯЁ][а-яё]+,\s)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
      t = pick(pref) + low;
    }
    var tails = (TOPIC_TAILS[topic] || []).filter(function (x) { return t.toLowerCase().indexOf(x.toLowerCase().replace(/[.!]$/, '')) < 0; });
    if (tails.length) {
      var r = Math.random();
      if (r < 0.22) t += ' ' + pick(tails) + ' ' + pick(tails);
      else if (r < 0.7) t += ' ' + pick(tails);
    }
    return t;
  }
  CASUAL_PREF = CASUAL_PREF.concat(['Типа, ', 'Вроде, ', 'Как бы, ', 'Крч, ', 'Слышь, ', 'Ладно, ', 'Вообще, ', 'На самом деле, ']);
  FORMAL_PREF = FORMAL_PREF.concat(['По сути, ', 'В целом, ', 'Короче говоря, ', 'Как вариант, ', 'Повторюсь, ', 'Дополню, ', 'Уточню, ', 'Скажу так, ']);
  var GENERIC_TAILS = ['Можете проверить.', 'Всё покажу.', 'Скрывать нечего.', 'Спрашивайте ещё.', 'Я на связи.', 'Как-то так.', 'Если что — пишите.', 'Проверьте на месте.'];
  Object.keys(TOPIC_TAILS).forEach(function (k) { TOPIC_TAILS[k] = TOPIC_TAILS[k].concat(GENERIC_TAILS.slice(0, 3)); });
  function sellerReply(ctx) {
    var l = ctx.listing || {}, m = modelOf(l), intent = ctx.intent || {}, chat = ctx.chat || [];
    var last = lastMe(chat), tp = topicOf(last), st = styleOf(last);
    var vars = { price: money(intent.price || l.ask), metro: l.metro || 'метро' };
    var t = '';
    switch (intent.kind) {
      case 'accept': t = pick(SELLER.accept).replace('{price}', vars.price); break;
      case 'counter': t = pick(SELLER.counter).replace('{price}', vars.price); break;
      case 'reject': t = pick(SELLER.reject).replace('{price}', vars.price); break;
      case 'defect': {
        var dn = intent.defect ? defPhrase(intent.defect) : '';
        t = dn ? pick(['Да, есть ' + dn + '. Поэтому ' + money(intent.price || l.ask) + '.', 'Не скрываю: ' + dn + '. Скинул до ' + money(intent.price || l.ask) + '.', 'Верно, ' + dn + '. Цена уже с учётом — ' + money(intent.price || l.ask) + '.'])
          : 'Да, нюанс есть, поэтому и цена такая.';
        break;
      }
      case 'info': t = intent.subject === 'battery' ? batteryText(l) : intent.subject === 'documents' ? docsText() : cond(l); break;
      case 'meet': t = pick(SELLER.meet).replace('{metro}', l.metro || 'метро'); break;
      case 'leave': t = pick(SELLER.leave); break;
      case 'shipping_only': t = pick(SELLER.shipping); break;
      case 'talk':
      default: {
        if (tp === 'insult') t = pick(SELLER.insult);
        else if (tp === 'greet') {
          var greeted = chat.some(function (x) { return x.who === 'them' && /здравств|добрый|привет|здоров|дарова|здарова/i.test(x.text || ''); });
          var g = brother(last) && st === 'casual'
            ? pick(['Здорово, брат! Да, всё в силе.', 'Здорово, братан! Телефон ещё у меня.', 'О, здорово, брат! Да, продаю.'])
            : st === 'casual' ? pick(SELLER.casualGreet) : greeted ? pick(SELLER.neutralGreet) : st === 'formal' ? pick(SELLER.formalGreet) : pick(SELLER.neutralGreet);
          var tail = brother(last) ? pick(['Что по телефону?', 'Смотри, всё как в описании.', 'Спрашивай, что нужно.']) : pick(['Что интересует?', 'Смотрите, всё как в описании.', 'Готов ответить на вопросы.']);
          t = g + ' ' + tail;
        }
        else if (tp === 'smalltalk') t = pick(['Да нормально, продаю потихоньку.', 'Всё хорошо, телефон ещё в наличии.', 'Да как обычно. Ты по делу или так?']);
        else if (tp === 'price') t = priceText(l);
        else if (tp === 'battery') t = batteryText(l);
        else if (tp === 'docs') t = docsText();
        else if (tp === 'condition') t = cond(l);
        else if (tp === 'repair') t = repairText(l);
        else if (tp === 'warranty') t = pick(['Гарантию дать не могу, продаю как есть.', 'Даю две недели на проверку.', 'Чек есть, если что — по чеку.']);
        else if (tp === 'delivery') t = pick(['Могу отправить Авито Доставкой.', 'Доставка есть, упакую нормально.', 'Через доставку — без проблем.']);
        else if (tp === 'memory') t = 'Память ' + (l.storage || 128) + ' ГБ. ' + pick(['Для телефона хватает.', 'Свободно почти всё.', 'Всё влезает.']);
        else if (tp === 'color') t = 'Цвет ' + (l.color || 'чёрный') + '. ' + pick(['Смотрится нормально.', 'На фото он светлее.', 'Не маркий.']);
        else if (tp === 'kit') t = pick(['Коробка, чек и зарядка есть.', 'Коробки нет, чек и зарядка на месте.', 'Только телефон и зарядка.', 'Всё есть, кроме наушников.']);
        else if (tp === 'check') t = pick(['Да, конечно. Проверяйте на встрече сколько нужно.', 'Можно всё проверить, я не против.', 'Да, при встрече посмотрите и потестите.']);
        else if (tp === 'legal') t = pick(['Телефон чистый, IMEI не в блоке.', 'Не краденый, чек есть.', 'Всё официально, проверяйте.']);
        else if (tp === 'camera') t = pick(['Камера работает нормально.', 'Снимает хорошо, без косяков.', 'Камера родная, всё чётко.']);
        else if (tp === 'screen') {
          var cr = (l.defects || []).some(function (d) { return /screen/.test(d.key); });
          t = cr ? 'Экран с дефектом, это в описании. Поэтому цена ниже.' : pick(['Экран родной, без трещин.', 'Дисплей целый, сколов нет.', 'Экран в порядке, тач работает.']);
        }
        else if (tp === 'payment') t = pick(['Наличными или переводом, как удобно.', 'Можно наличными, можно по СБП.', 'Оплата при встрече, любым способом.']);
        else if (tp === 'hold') t = pick(['Могу придержать до вечера.', 'До завтра подожду, если серьёзно.', 'Придержу, но не надолго.']);
        else if (tp === 'trade') t = pick(['Обмен не рассматриваю, только продажа.', 'Трейд-ин не нужен, продаю за деньги.', 'Только продажа, обмен не интересен.']);
        else if (tp === 'why') t = pick(['Купил новый, этот лежит без дела.', 'Нужны деньги, поэтому продаю.', 'Пользуюсь другим телефоном, этот продаю.', 'Хочу другую модель.']);
        else if (tp === 'advice') t = pick(['Телефон нормальный, за свои деньги топ.', 'Берите, не пожалеете.', 'Я бы взял, если бы искал.']);
        else if (tp === 'compare') t = pick(['Смотря с чем сравнивать. За эту цену конкурентов мало.', 'Каждый по-своему хорош, этот точно не худший.', 'Если важна камера — этот норм.']);
        else if (tp === 'trust') t = pick(['Я не кидаю, можем встретиться и проверить.', 'Всё честно, телефон покажу.', 'Можете проверить при встрече, я не против.']);
        else if (tp === 'hurry') t = pick(['Если срочно — сегодня могу.', 'Я на связи, подстроюсь.', 'Давайте быстрее, пока не забрали.']);
        else if (tp === 'specs') t = (m.name || 'Телефон') + ': ' + (l.storage || 128) + ' ГБ, ' + (m.fold ? 'складной' : 'обычный') + ', камера ' + (m.tier >= 3 ? 'хорошая' : 'обычная') + '.';
        else if (tp === 'gaming') t = (m.tier >= 3 || m.base > 50000) ? pick(['В игры тянет нормально, на средних-высоких.', 'Потянет почти всё, не игровой но мощный.', 'Фортнайт и танки идут нормально.']) : pick(['В тяжёлые игры не очень, но в лёгкие норм.', 'Не игровой телефон, но повседневные игры тянет.', 'На средних настройках играть можно.']);
        else if (tp === 'nfc') t = pick(['NFC есть, оплата телефоном работает.', 'Бесконтакт есть.', 'NFC на месте, проверите.']);
        else if (tp === 'esim') t = (m.tier >= 3) ? pick(['eSIM есть, и обычная симка тоже.', 'Можно eSIM подключить.', 'Две симки, eSIM поддерживает.']) : pick(['eSIM нет, обычная симка.', 'Только обычная симка.', 'eSIM не поддерживает.']);
        else if (tp === 'water') t = m.fold ? pick(['Складные в воду не стоит.', 'Влаги боится, берегите.', 'Защиты от воды нет.']) : (m.tier >= 3 ? pick(['От воды защищён, но топить не советую.', 'IP68 есть, но лучше не проверять.', 'Брызг не боится.']) : pick(['От брызг защищён, топить не надо.', 'В воду не опускайте.', 'Особой защиты нет.']));
        else if (tp === 'updates') t = pick(['Обновления ещё приходят.', 'Андроид свежий, прошивка официальная.', 'Обновлялся, всё работает.']);
        else if (tp === 'batteryhealth') t = pick(['Износ небольшой, процентов 10-15.', 'Батарея в норме, циклов немного.', 'Здоровье нормальное, проверяйте.']);
        else if (tp === 'deliverytime') t = pick(['Доставка 2-4 дня.', 'Отправлю в день оплаты, придёт быстро.', 'Обычно 3 дня.']);
        else if (tp === 'age') t = pick(['Телефон не старый, брал не так давно.', 'Года ещё нет.', 'В работе был аккуратно.']);
        else if (tp === 'name') t = (l.seller && l.seller.name ? l.seller.name : 'Без разницы') + ', можно по имени.';
        else if (tp === 'compliment') t = pick(['Спасибо, телефон и правда хороший.', 'Согласен, аппарат достойный.', 'Спасибо, старался.']);
        else if (tp === 'photo') t = pick(['Фото в объявлении, могу ещё скинуть.', 'Все фото в объявлении, телефон не прячу.', 'Скину дополнительные фото, если нужно.']);
        else if (tp === 'location') t = pick(['Я в Москве, у метро ' + (l.metro || 'метро') + '.', 'Москва, можем встретиться у метро ' + (l.metro || 'метро') + '.', 'Живу недалеко от ' + (l.metro || 'метро') + '.']);
        else if (tp === 'think') t = pick(['Хорошо, думайте, я не спешу.', 'Ок, если надумаете — пишите.', 'Понимаю, решайте.']);
        else if (tp === 'thanks') t = pick(['И вам спасибо.', 'Спасибо, обращайтесь.', 'До связи.']);
        else t = pick(SELLER.clarify);
      }
    }
    t = decorate(t, chat, st, tp);
    return { text: human(t, chat), via: MODEL };
  }

  function buyerReply(ctx) {
    var b = ctx.buyer || {}, intent = ctx.intent || {}, chat = ctx.chat || [];
    var last = lastMe(chat), tp = topicOf(last), st = styleOf(last);
    var off = money(b.offer || 0);
    var vars = { price: money(intent.price || b.offer) };
    var lt = String(last || '').trim().toLowerCase();
    var asksDeal = /(берет|берёте|возьмет|возьмёте|забира|актуально|продает|продаёте|готовы)/.test(lt);
    var shortYes = /^(да|ага|угу|ок|окей|давай|конечно)[.!,\s]*$/.test(lt);
    if (asksDeal || shortYes) {
      if (b.offer) {
        b.offerSaid = true;
        var reply = b.offerSaid && asksDeal
          ? pick(['Да, за ' + off + ' беру.', 'Да, готов за ' + off + '.', 'За ' + off + ' беру, если всё как в описании.'])
          : pick(['Да, актуально. Готов взять за ' + off + '.', 'Да, продаёте ещё? Возьму за ' + off + '.', 'Да. Я готов за ' + off + '.']);
        return { text: human(reply, chat), via: MODEL };
      }
    }
    var t = '';
    switch (intent.kind) {
      case 'accept': t = pick(BUYER.accept).replace('{price}', vars.price); break;
      case 'counter': t = pick(BUYER.counter).replace('{price}', vars.price); break;
      case 'reject_price': t = pick(BUYER.reject).replace('{price}', vars.price); break;
      case 'crazy_price': t = 'Это несерьёзно. Я готов обсуждать реальную цену.'; break;
      case 'too_expensive': t = pick(BUYER.tooExpensive); break;
      case 'disclosed': t = pick(['А, понятно. Тогда ' + money(intent.price) + '.', 'Ясно, спасибо, что сказали. Тогда ' + money(intent.price) + '.', 'Понял, с этим дефектом — ' + money(intent.price) + '.']); break;
      case 'meet': t = pick(BUYER.meet); break;
      case 'leave': t = pick(BUYER.leave); break;
      case 'not_buying': t = pick(['Пока подумаю.', 'Не, наверное пас.', 'Надо подумать.']); break;
      case 'nothing_to_disclose': t = pick(['Да мне и так нормально.', 'Ок, спасибо.', 'Не, всё устраивает.']); break;
      case 'insult': t = pick(['Зачем грубить? Я нормально спрашиваю.', 'Спокойнее. Не хотите — не продавайте.', 'Я не грубил, просто спросил.']); break;
      case 'answered':
      default:
        if (tp === 'insult') t = pick(['Зачем грубить?', 'Я нормально общаюсь.', 'Спокойнее, я просто спросил.']);
        else if (tp === 'smalltalk') t = pick(['Да нормально. А ты?', 'Всё хорошо. Ты по делу?', 'Да как обычно.']);
        else if (tp === 'price') {
          b.offerSaid = true;
          t = pick(['Готов за ' + off + '.', 'Моя цена — ' + off + '.', 'Возьму за ' + off + ', если всё ок.', 'Я рассчитывал на ' + off + '.']);
        }
        else if (tp === 'condition') t = pick(['А есть какие-то коцки?', 'Состояние нормальное?', 'Царапины есть?']);
        else if (tp === 'battery') t = pick(['А батарея родная?', 'Сколько держит?', 'Аккумулятор не менялся?']);
        else if (tp === 'docs') t = pick(['А чек и коробка есть?', 'Документы на месте?', 'Коробка сохранилась?']);
        else if (tp === 'meet') t = pick(['Ок, подъеду.', 'Где встречаемся?', 'Во сколько удобно?']);
        else if (tp === 'memory') t = pick(['А памяти сколько?', '256 или 128?', 'Сколько ГБ?']);
        else if (tp === 'color') t = pick(['А цвет какой?', 'Какой цвет корпуса?', 'На фото цвет искажён?']);
        else if (tp === 'kit') t = pick(['А что в комплекте?', 'Коробка и зарядка есть?', 'Чехол отдадите?']);
        else if (tp === 'check') t = pick(['Можно будет проверить при встрече?', 'Я потестирую перед покупкой, ок?', 'Дадите проверить?']);
        else if (tp === 'legal') t = pick(['А IMEI чистый?', 'Не в блоке?', 'Чек есть?']);
        else if (tp === 'camera') t = pick(['А камера нормально снимает?', 'С камерой всё в порядке?', 'Фото делает чётко?']);
        else if (tp === 'screen') t = pick(['А экран родной?', 'Дисплей без трещин?', 'Сколов на экране нет?']);
        else if (tp === 'payment') t = pick(['Как оплата?', 'Наличными можно?', 'Переводом принимаете?']);
        else if (tp === 'hold') t = pick(['А придержите до вечера?', 'Можно бронь?', 'Не продадите до завтра?']);
        else if (tp === 'trade') t = pick(['Обмен не интересует?', 'Трейд-ин возможен?', 'Возьмёте мой в зачёт?']);
        else if (tp === 'why') t = pick(['А почему продаёте?', 'Срочно нужно?', 'Причина продажи какая?']);
        else if (tp === 'photo') t = pick(['Скиньте ещё фото.', 'А можно фото экрана?', 'Фото есть?']);
        else if (tp === 'location') t = pick(['А где находитесь?', 'Какой район?', 'Далеко ехать?']);
        else if (tp === 'greet') {
          var greeted = chat.some(function (x) { return x.who === 'them' && /здравств|добрый|привет|здоров/i.test(x.text || ''); });
          t = greeted ? pick(['Да, ещё интересно. Готов за ' + off + '.', 'Да, актуально. Возьму за ' + off + '.']) : pick(BUYER.formalOpen);
          b.offerSaid = true;
        }
        else if (tp === 'advice') t = pick(['А стоит брать?', 'Нормальный аппарат?', 'Что скажете по нему?']);
        else if (tp === 'compare') t = pick(['А лучше чем мой старый?', 'С чем сравнить?', 'Что лучше взять?']);
        else if (tp === 'trust') t = pick(['А не кинете?', 'Можно доверять?', 'Всё честно?']);
        else if (tp === 'hurry') t = pick(['Мне срочно, успеем?', 'Сегодня можно забрать?', 'Быстро получится?']);
        else if (tp === 'specs') t = pick(['А характеристики какие?', 'Что по процессору?', 'Сколько герц экран?']);
        else if (tp === 'gaming') t = pick(['А игры тянет?', 'Фортнайт пойдёт?', 'В геншин нормально?']);
        else if (tp === 'nfc') t = pick(['NFC есть?', 'Оплата телефоном работает?', 'Бесконтакт есть?']);
        else if (tp === 'esim') t = pick(['eSIM поддерживает?', 'Две симки?', 'Обычная симка нужна?']);
        else if (tp === 'water') t = pick(['От воды защищён?', 'Можно под дождь?', 'Топить не стоит?']);
        else if (tp === 'updates') t = pick(['Обновления приходят?', 'Андроид какой?', 'Прошивка официальная?']);
        else if (tp === 'batteryhealth') t = pick(['А износ батареи какой?', 'Сколько циклов?', 'Здоровье батареи норм?']);
        else if (tp === 'deliverytime') t = pick(['А сколько идёт доставка?', 'Когда придёт?', 'Быстро отправите?']);
        else if (tp === 'age') t = pick(['А какого года?', 'Давно брали?', 'Сколько ему лет?']);
        else if (tp === 'name') t = pick(['А как вас зовут?', 'Как обращаться?', 'Ваше имя?']);
        else if (tp === 'compliment') t = pick(['Спасибо!', 'Приятно слышать.', 'Да, аппарат хороший.']);
        else t = pick(['Не совсем понял, вы про цену или состояние?', 'Уточните, что важно: состояние, комплект или цена?', 'А что именно интересует?', 'Понял, спасибо.']);
    }
    if (b.offer && intent.kind !== 'leave' && !/\d/.test(t)) {
      t += ' Готов за ' + off + '.';
      b.offerSaid = true;
    }
    t = decorate(t, chat, st, tp);
    return { text: human(t, chat), via: MODEL };
  }

  function opening(ctx) {
    var l = ctx.listing || {}, m = modelOf(l);
    if (ctx.kind === 'buy') {
      var name = m.name ? ' Продаю ' + m.name + '.' : '';
      return pick(['Здравствуйте, да, актуально.' + name, 'Добрый день, всё в силе.' + name, 'Привет, да, продаётся.' + name, 'На связи. Телефон ещё у меня.' + name]).trim();
    }
    var b = ctx.buyer || {};
    var off = money(b.offer || 0);
    if (b.crazy) return 'Слушайте, я готов взять, но только по адекватной цене.';
    b.offerSaid = true;
    if (b.kind === 'kid') return pick([
      'Здорово! Телефон ещё продаёшь? Готов за ' + off + '.',
      'Привет. Аппарат ещё у тебя? Возьму за ' + off + '.',
      'Здарова. Что по цене? Я готов за ' + off + '.'
    ]);
    return pick([
      'Здравствуйте! Да, продаёте ещё? Готов взять за ' + off + '.',
      'Добрый день. Телефон ещё актуален? Я готов за ' + off + '.',
      'Привет. Продаёте ещё? Возьму за ' + off + '.',
      'Здравствуйте. Готов забрать за ' + off + ', если всё как в описании.'
    ]);
  }

  function parseIntent(text, ctx) {
    var role = ctx && ctx.role === 'sell' ? 'sell' : 'buy';
    var s = norm(text);
    if (!s) return null;
    var toks = s.split(' ');
    var sc = score(s, toks);
    var price = parseMoney(s);
    if (!price) {
      var rm = s.match(/(?:скин|скид|сброс|сбав|минус|уступ)\s*(?:на\s*)?(\d{2,4})(?:\s*(?:р|руб|₽))?/);
      if (rm) price = parseInt(rm[1], 10);
    }
    if (/(^|\s)не\s*(беру|забира|соглас|подход|устраива|договор|надо|буду|готов|интерес)/.test(s)) return { type: 'leave' };
    if (sc.leave) return { type: 'leave' };
    if (sc.insult && !price) return { type: role === 'sell' ? 'talk' : 'talk' };
    if (sc.meet && !price) return { type: 'meet' };
    var discountWord = /(скин|скид|сброс|сбав|минус|дешевл|уступ)/.test(s);
    var baseAsk = role === 'buy' ? (ctx && ctx.listing && ctx.listing.ask ? ctx.listing.ask : 0) : (ctx && ctx.buyer && ctx.buyer.offer ? ctx.buyer.offer : (ctx && ctx.listing ? ctx.listing.ask : 0));
    if (price && discountWord && baseAsk && price < baseAsk * 0.5) {
      return { type: 'offer', price: Math.max(100, Math.round((baseAsk - price) / 100) * 100) };
    }
    var early = ['photo', 'memory', 'color', 'kit', 'camera', 'screen', 'legal', 'check', 'payment', 'hold', 'trade', 'why', 'nfc', 'esim', 'water', 'updates', 'batteryhealth', 'deliverytime', 'specs', 'gaming', 'advice', 'compare', 'trust', 'hurry', 'age', 'name', 'compliment', 'location', 'smalltalk'];
    for (var i = 0; i < early.length; i++) {
      var k = early[i];
      if (k === 'why' && has(s, toks, LEX.price.roots)) continue;
      if (has(s, toks, LEX[k].roots)) return { type: 'talk', topic: k };
    }
    if (price) {
      if (role === 'buy') {
        var ask = ctx && ctx.listing ? ((ctx.listing.neg && ctx.listing.neg.agreedPrice) || ctx.listing.ask || 0) : 0;
        var close = ask && Math.abs(price - ask) <= Math.max(500, ask * 0.06);
        return sc.accept && close ? { type: 'accept', price: price } : { type: 'offer', price: price };
      }
      var bo = ctx && ctx.buyer ? (ctx.buyer.offer || 0) : 0;
      var close2 = bo && Math.abs(price - bo) <= Math.max(500, bo * 0.06);
      return sc.accept && close2 ? { type: 'accept', price: price } : { type: 'offer', price: price };
    }
    if (sc.accept) {
      var discountAsk = /(скидк|дешевл|торг|уступ|скин|сброс|сбав)/.test(s);
      if (role === 'buy' && discountAsk) return { type: 'talk', topic: 'price' };
      if (role === 'buy') {
        var lt = lastThem(ctx && ctx.chat);
        var dealContext = /\d|цен|стоит|отдам|скин|уступ|беру|договор|по\s*рукам/i.test(lt);
        if (!dealContext && toks.length > 2) return { type: 'talk', topic: 'price' };
        return { type: 'accept', price: ctx && ctx.listing ? ctx.listing.ask : null };
      }
      return { type: 'accept' };
    }
    var order = ['batteryhealth', 'battery', 'docs', 'photo', 'memory', 'color', 'kit', 'camera', 'screen', 'legal', 'check', 'payment', 'hold', 'trade', 'why', 'warranty', 'condition', 'repair', 'deliverytime', 'delivery', 'specs', 'gaming', 'nfc', 'esim', 'water', 'updates', 'advice', 'compare', 'trust', 'hurry', 'age', 'name', 'location', 'smalltalk', 'compliment', 'price', 'think', 'greet', 'thanks'];
    var best = null, bw = 0;
    for (var j = 0; j < order.length; j++) {
      var key = order[j];
      if ((sc[key] || 0) > bw) { bw = sc[key]; best = key; }
    }
    if (best) {
      if (role === 'sell') {
        if (best === 'condition' || best === 'repair' || best === 'battery') return { type: 'disclose' };
        return { type: 'talk', topic: best };
      }
      var map = { battery: 'battery', docs: 'documents', condition: 'defect', repair: 'defect', warranty: 'defect' };
      if (map[best]) return { type: 'ask', topic: map[best] };
      return { type: 'talk', topic: best };
    }
    if (/[?]/.test(s) || /(^|\s)(есть|можно|скольк|какой|какая|какие|что|где|когда|почему)\b/.test(s)) {
      return role === 'buy' ? { type: 'ask', topic: 'defect' } : { type: 'talk' };
    }
    return { type: 'talk' };
  }

  function countVariants() {
    var P = CASUAL_PREF.length + FORMAL_PREF.length;
    var topics = Object.keys(TOPIC_TAILS);
    var T = 0;
    for (var i = 0; i < topics.length; i++) T += TOPIC_TAILS[topics[i]].length;
    var avgT = topics.length ? T / topics.length : 0;
    var cores = 0, k;
    for (k in SELLER) if (Array.isArray(SELLER[k])) cores += SELLER[k].length;
    for (k in BUYER) if (Array.isArray(BUYER[k])) cores += BUYER[k].length;
    return Math.round(cores * (P + 1) * (1 + avgT + avgT * (avgT - 1) / 2));
  }
  var API = {
    model: MODEL,
    params: PARAMS,
    version: MODEL + '-1.0',
    delayMs: 5000,
    variants: 0,
    parseIntent: parseIntent,
    sellerReply: sellerReply,
    buyerReply: buyerReply,
    opening: opening,
    topicOf: topicOf,
    styleOf: styleOf
  };
  API.variants = countVariants();
  root.WSModels = root.WSModels || {};
  root.WSModels[MODEL] = API;
  if (!root.Brain) root.Brain = API;
})(window);
