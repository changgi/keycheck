/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Keycheck — 그 문, 누가 열고 누가 잠갔나": "Keycheck — who opened that door, who locked it",
"출입 대장 넣기로 바로 가기": "Skip to the access ledger",
"Keycheck 홈": "Keycheck home",
"출입·열쇠·순찰": "Access · keys · patrol",
"주요 섹션": "Main sections",
"대장": "Ledger",
"판정": "Verdict",
"사건별": "By event",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"한 줄에 한 사건, 여덟 개의 신호": "One line, one event, eight signals",
"그 문,": "That door —",
"누가 열고": "who opened it,",
"누가 잠갔나": "who locked it?",
"서고·수장고 출입·열쇠·순찰 대장을 여덟 신호와 견줍니다. 출입자와 소속, 목적과 승인, 입실과 퇴실, 열쇠 수령과 반납, 순찰 회차, 잠금과 봉인, 이상과 조치 가운데 비어 있거나 기준을 벗어난 자리를 행 번호로 먼저 짚습니다. 열쇠를 돌려주지 않은 사람, 잠기지 않은 문, 비어 있는 순찰 회차는 대장에서는 한 줄이지만 서고에서는 문이 열린 채 남은 하루입니다. 출입을 마친 뒤, 또는 월간 점검 보고를 내기 전에 한 번 돌려 보세요. 대장은 저장되지도 전송되지도 않습니다.": "Keycheck compares a storage vault's access, key and patrol ledger against eight signals. It points, row by row, to what is blank or outside the line — who came in and from which unit, why and with whose approval, when they entered and left, which key was taken and returned, whether the five patrol rounds were walked, whether the door was locked and the seal intact, and what was done about what was seen. A key not returned, an unlocked door or a missing patrol is one line in the ledger but a day the vault stood open. Run it after an access, or before the monthly report. The ledger is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 대장 넣기": "Check my own ledger",
"판정 기준": "How it judges",
"표본 사건": "sample events",
"판정 신호": "signals",
"하루 순찰 회차": "patrol rounds a day",
"전송": "sent",
"표본 출입·열쇠·순찰 대장 판정 요약": "Sample access, key and patrol ledger, verdict summary",
"표본 · 한빛기록관 2026년 12월 출입 대장": "Sample · Hanbit Archives, Dec 2026 ledger",
"12행 · 22열": "12 rows · 22 columns",
"지적 15건": "15 findings",
"사건 구성 — 출입 7 · 열쇠 2 · 순찰 3": "Event mix — 7 access, 2 key, 3 patrol",
"출입": "Access",
"열쇠": "Key",
"순찰": "Patrol",
"사건": "Event",
"기록": "Record",
"최민서": "Choi Min-seo",
"19:20 입실": "19:20 in",
"승인 없음": "no approver",
"정하늘": "Jeong Ha-neul",
"열쇠 K-07": "key K-07",
"미반납": "not returned",
"이서윤": "Lee Seo-yun",
"13:10 순찰": "13:10 patrol",
"미잠금": "unlocked",
"업무시간 외": "After hours",
"열쇠 미반납": "Keys not returned",
"잠금 이상": "Lock issues",
"01 — 대장": "01 — Ledger",
"한 줄에 한 사건이면 됩니다": "One line per event is enough",
"머리글 한 줄과 사건 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 구분은 출입·열쇠·순찰, 잠금은 잠금·미잠금·파손, 봉인은 정상·파손·미확인, 수령과 반납은 수령·반납·미반납으로 적으세요. 순찰은 시각을 09:00·11:00·13:00·15:00·17:00 다섯 회차로 세고, 비어 있는 회차를 지적합니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per event. Commas and tabs both work, and a table copied from Excel pastes straight in. Kind is access, key or patrol; lock is locked, unlocked or broken; seal is intact, broken or not checked; issue and return are issued, returned or not returned. Patrols are counted against five rounds — 09:00, 11:00, 13:00, 15:00 and 17:00 — and missing rounds are flagged. The ledger is read inside the browser only.",
"출입·열쇠·순찰 대장": "Access, key and patrol ledger",
"대장 파일 고르기": "Choose a ledger file",
"표본 — 빈 자리가 있는 대장": "Sample — a ledger with blanks",
"표본 — 출입·열쇠·순찰을 마친 대장": "Sample — a ledger with access, keys and patrol done",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 순번, 출입일, 구분, 출입자, 소속, 목적, 동행, 입실, 퇴실, 구역, 열쇠번호, 수령, 반납, 순찰시각, 잠금, 봉인, 이상, 조치, 완료일, 승인자, 보고, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — no, date, kind, person, unit, purpose, escort, in, out, zone, key no, issued, returned, patrol, lock, seal, incident, action, completed, approver, report, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 문을 누가 여닫는지 말할 수 있는가": "Can you say who opens and locks this door?",
"여덟 신호는 각각 다른 질문을 합니다. 기록·식별은 어떤 사건인지 번호와 날짜와 구역으로 찾을 수 있는가, 출입자·소속은 누가 들어왔는지 이름과 부서가 있는가, 목적·승인은 왜 들어왔고 누가 허락했는가, 입실·퇴실은 언제 들어와 언제 나갔는가, 열쇠·반납은 어떤 열쇠를 받아 돌려줬는가, 순찰·주기는 다섯 회차를 돌았는가, 잠금·봉인은 문이 잠겼고 봉인이 온전한가, 이상·조치는 본 것을 고치고 보고했는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals asks a different question. Register and identity: can you find the event by number, date and zone? Person and unit: who came in, with a name and a unit? Purpose and approval: why, and who allowed it? Entry and exit: when did they come in and go out? Key and return: which key was taken and given back? Patrol and rounds: were the five rounds walked? Lock and seal: is the door locked and the seal intact? Incident and follow-up: was what was seen fixed and reported? Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Ledger score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사건별": "03 — By event",
"어느 사건부터 다시 볼까": "Which event to look at first",
"막대 하나가 사건 한 건이고, 길이는 그 행에 식별·출입자·승인·시각·열쇠·순찰·잠금·조치가 얼마나 붙었는지입니다. 점수가 낮은 행은 “이 사건을 나중에 설명할 수 없는 기록”입니다. 열쇠 미반납과 미잠금부터 채우면, 나머지 빈 자리는 다음 순찰과 월간 보고로 정리할 수 있습니다.": "One bar is one event, and its length is how much of identity, person, approval, time, key, patrol, lock and action that row carries. A low row is an event you cannot explain later. Filling the key returns and locked doors first leaves the rest for the next patrol and the monthly report.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"잠금·봉인 이상": "Lock and seal issues",
"출입자·시각·열쇠·잠금": "Person, time, key, lock",
"문제 유형 필터": "Issue filter",
"기록·식별": "Register",
"출입자·소속": "Person & unit",
"입·퇴실": "Entry & exit",
"잠금·순찰": "Lock & patrol",
"이상·조치": "Incident & follow-up",
"04 — 할 일": "04 — To do",
"이번에 바꿀 세 가지": "Three things to change now",
"점수를 가장 많이 잃은 신호부터 정합니다. 돌려받지 못한 열쇠는 오늘 찾고, 잠기지 않은 문은 오늘 잠그고, 봉인이 파손된 서고는 즉시 확인합니다. 업무시간 밖 출입은 승인자와 사유를 남기고, 비어 있는 순찰 회차는 다음 날부터 채웁니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직였는지 남기면, 다음 달에 같은 문을 다시 열어 두지 않습니다.": "Start with the signal that lost the most. Find the key that was not returned today, lock the door that stood open today, and check a broken seal at once. Record the approver and reason for after-hours access, and fill the missing patrol rounds from the next day. After fixing, run the same ledger again and note how the score and the finding count moved, so the same door is not left open next month.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 건 가운데 몇 건인지, 어떤 기준으로 보았는지를 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 열쇠·잠금·순찰·승인을 결정하기 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which rules. The report does not appraise the custodian's work; it lists what to look at again before deciding a key, a lock, a patrol or an approval.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"출입을 기록으로 보는 이유": "Why an access log is a record",
"「공공기록물 관리에 관한 법률」 제34조와 같은 법 시행령은 기록물 보존시설의 출입을 통제하고 출입·열쇠·경비에 관한 사항을 기록하도록 합니다. 「공공기관의 기록물 관리에 관한 규정」은 보존서고의 시건장치와 출입자 관리, 정기 점검을 요구하고, 보존시설 운영 지침은 서고 출입 시 관리자 입회와 열쇠 수령·반납, 순찰 결과의 기록을 둡니다. 이 도구는 그 가운데 결과를 증명하는 여덟 자리를 대장의 열로 옮겼습니다.": "Article 34 of the Public Records Management Act and its enforcement decree require access to records preservation facilities to be controlled and access, keys and security to be recorded. The Public Institution Records Management Regulation requires locks, visitor control and regular checks in storage stacks, and storage-facility guidance adds a manager's presence during access, key issue and return, and a record of patrol results. This tool carries eight of those fields — the ones that prove the result — into ledger columns.",
"시각과 순찰을 어떻게 읽는가": "How times and patrols are read",
"출입 시간은 09:00부터 18:00까지로 보고, 그 밖의 입실·퇴실은 업무시간 외로 표시합니다. 승인자가 있으면 보통, 없으면 높음입니다. 퇴실이 입실보다 이르거나 10시간을 넘으면 지적합니다. 순찰은 09:00·11:00·13:00·15:00·17:00 다섯 회차를 기준으로 하루의 회차를 세고, 비어 있는 회차와 회차에서 45분 넘게 벗어난 시각을 지적합니다. 기관의 출입 시간과 순찰 주기가 다른 값을 두면 그 값이 우선입니다.": "Access time is read as 09:00 to 18:00, and any entry or exit outside it is marked after hours: medium when an approver is recorded, high when none is. An exit before entry, or a visit over ten hours, is flagged. Patrols are counted against five rounds — 09:00, 11:00, 13:00, 15:00 and 17:00 — and both missing rounds and times more than 45 minutes from a round are flagged. Where institutional guidance sets other hours or rounds, those prevail.",
"열쇠·잠금·이상": "Keys, locks, incidents",
"열쇠를 받았는데 반납 기록이 없으면 열쇠 미반납으로 높음입니다. 문이 미잠금이거나 잠금장치가 파손이면 높음, 보존구역의 봉인이 파손이면 높음, 봉인 확인이 없으면 보통입니다. 이상이 적혀 있는데 조치가 없으면 높음, 조치가 있는데 완료일이 없으면 보통입니다. 이 도구는 대장의 글자와 시각만 세며, 실제로 문을 열거나 잠그지 않습니다.": "A key issued with no return recorded is high. An unlocked or broken lock is high, a broken seal in a storage zone is high, and a missing seal check is medium. An incident with no action is high; an action with no completion date is medium. This tool counts the ledger's words and times; it does not open or lock a door.",
"낮은 점수는 “이 문을 누가 여닫는지 다시 보라”는 뜻입니다. 기관마다 출입 구역과 순찰 주기, 열쇠 운영 방식이 달라 해당하지 않는 열이 있을 수 있습니다. 그때는 그 열을 빼고 기관의 기준으로 다시 보아야 합니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “look again at who opens and locks this door”. Institutions differ in zones, patrol cycles and key practice, so some columns may not apply; drop those and judge against your own rules. This page is not an audit or a staff appraisal.",
"서고·수장고 출입·열쇠·순찰 대장을 여덟 신호와 견주어, 출입자·승인·시각·열쇠·순찰·잠금·조치의 빈 자리를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares a storage vault's access, key and patrol ledger against eight signals and points, row by row, to blanks in person, approval, time, key, patrol, lock and follow-up. The ledger is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Keycheck — who opened that door, who locked it";
  var META_EN = {"og:locale": "en_US", "og:title": "Keycheck — who opened that door, who locked it", "og:description": "A key not returned, a door left unlocked, a missing patrol round. A vault access ledger's blanks, row by row. Never sent.", "twitter:title": "Keycheck — who opened that door, who locked it", "twitter:description": "Who came in, which key was taken, and whether the door was locked. Judge the access ledger of a records vault.", "og:image:alt": "Keycheck screen — eight signals on an access, key and patrol ledger"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
