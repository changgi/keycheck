/*!
 * keycheck.js — 서고·수장고 출입·열쇠·순찰 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「공공기록물 관리에 관한 법률」 제34조(기록물의 보안 및 비밀관리)와 같은 법 시행령은
 *    기록물 보존시설의 출입을 통제하고 출입·열쇠·경비에 관한 사항을 기록하도록 한다.
 *    「공공기관의 기록물 관리에 관한 규정」은 보존서고의 시건장치와 출입자 관리, 정기 점검을
 *    요구하고, 국가기록원의 보존시설 운영 지침은 서고 출입 시 관리자 입회와 열쇠 수령·반납,
 *    순찰 결과의 기록을 둔다.
 *  · 이 도구는 한 줄을 한 사건으로 읽는다. 출입이면 누가·언제·어디로 들어와 언제 나갔는지,
 *    열쇠면 누가 어떤 열쇠를 받아 언제 돌려줬는지, 순찰이면 몇 시에 돌아 잠금과 봉인을
 *    확인했는지를 본다.
 *  · 이 도구는 대장에 적힌 글자와 시각만 센다. 실제 출입·잠금을 확인하지 않으며, 기관이
 *    정한 출입 시간과 순찰 주기가 있으면 그 값이 우선이다. 낮은 점수는 "이 문을 누가
 *    여닫는지 다시 보라"는 뜻이지, 담당자의 평가가 아니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const OPEN_MIN = 9 * 60;
export const CLOSE_MIN = 18 * 60;

export const AXES = [
  { key: "register", ko: "기록·식별", en: "Register & identity", max: 12 },
  { key: "person", ko: "출입자·소속", en: "Person & unit", max: 13 },
  { key: "purpose", ko: "목적·승인", en: "Purpose & approval", max: 12 },
  { key: "timing", ko: "입실·퇴실", en: "Entry & exit", max: 13 },
  { key: "key", ko: "열쇠·반납", en: "Key & return", max: 14 },
  { key: "patrol", ko: "순찰·주기", en: "Patrol & rounds", max: 12 },
  { key: "lock", ko: "잠금·봉인", en: "Lock & seal", max: 12 },
  { key: "followup", ko: "이상·조치", en: "Incident & follow-up", max: 12 },
];

const COLS = {
  no: ["순번", "번호", "관리번호", "대장번호", "출입번호", "no", "id", "log no"],
  date: ["출입일", "일자", "날짜", "기록일", "date", "day", "log date"],
  kind: ["구분", "유형", "사건", "출입구분", "kind", "type", "event"],
  person: ["출입자", "성명", "이름", "대상자", "person", "name", "visitor", "holder"],
  org: ["소속", "부서", "기관", "회사", "org", "unit", "department", "affiliation"],
  purpose: ["목적", "사유", "용무", "purpose", "reason", "business"],
  escort: ["동행", "입회", "입회자", "동행자", "escort", "witness", "accompany"],
  in: ["입실", "입실시각", "출입시각", "들어온시각", "in", "entry", "entered", "time in"],
  out: ["퇴실", "퇴실시각", "나간시각", "out", "exit", "left", "time out"],
  zone: ["구역", "장소", "서고", "출입구역", "zone", "area", "location", "room"],
  key: ["열쇠번호", "열쇠", "키번호", "key", "key no", "key id"],
  issued: ["수령", "수령여부", "대여", "issued", "taken", "collected"],
  returned: ["반납", "반납여부", "회수", "returned", "return", "handed back"],
  patrol: ["순찰시각", "순찰", "순찰시간", "patrol", "patrol time", "round"],
  lock: ["잠금", "잠금상태", "시건", "시건상태", "lock", "lock status", "secured"],
  seal: ["봉인", "봉인상태", "봉인확인", "seal", "seal status"],
  incident: ["이상", "이상사항", "특이사항", "지적", "incident", "issue", "finding"],
  action: ["조치", "조치내용", "action", "measure"],
  done: ["완료일", "조치일", "completed", "fixed", "date fixed"],
  approver: ["승인자", "승인", "허가자", "책임자", "approver", "approved by", "authorised by"],
  report: ["보고", "보고여부", "일보", "report", "reported", "filed"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const ABSENT = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable|0)$/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.person === undefined && map.date === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      noRaw: pick("no"),
      dateRaw: pick("date"),
      kindRaw: pick("kind"),
      personRaw: pick("person"),
      orgRaw: pick("org"),
      purposeRaw: pick("purpose"),
      escortRaw: pick("escort"),
      inRaw: pick("in"),
      outRaw: pick("out"),
      zoneRaw: pick("zone"),
      keyRaw: pick("key"),
      issuedRaw: pick("issued"),
      returnedRaw: pick("returned"),
      patrolRaw: pick("patrol"),
      lockRaw: pick("lock"),
      sealRaw: pick("seal"),
      incidentRaw: pick("incident"),
      actionRaw: pick("action"),
      doneRaw: pick("done"),
      approverRaw: pick("approver"),
      reportRaw: pick("report"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function parseNumber(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const v = Number(m[0]);
  return Number.isFinite(v) ? v : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  let m = s.match(/(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return { kind: "date", text: s, y, m: mo, d };
  }
  m = s.match(/(\d{4})[-./년]\s*(\d{1,2})/);
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]);
    if (mo >= 1 && mo <= 12) return { kind: "month", text: s, y, m: mo, d: null };
  }
  return { kind: "unknown", text: s };
}

/* 시각 — 09:10 · 9:10 · 0910 · 9시 10분. */
export function parseTime(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "", min: null };
  let m = s.match(/(\d{1,2})\s*[:시]\s*(\d{1,2})/);
  if (m) {
    const h = Number(m[1]), mi = Number(m[2]);
    if (h >= 0 && h <= 23 && mi >= 0 && mi <= 59) return { kind: "time", text: s, h, m: mi, min: h * 60 + mi };
  }
  m = s.match(/^(\d{2})(\d{2})$/);
  if (m) {
    const h = Number(m[1]), mi = Number(m[2]);
    if (h >= 0 && h <= 23 && mi >= 0 && mi <= 59) return { kind: "time", text: s, h, m: mi, min: h * 60 + mi };
  }
  m = s.match(/^(\d{1,2})\s*시$/);
  if (m) {
    const h = Number(m[1]);
    if (h >= 0 && h <= 23) return { kind: "time", text: s, h, m: 0, min: h * 60 };
  }
  return { kind: "unknown", text: s, min: null };
}

const KIND = [
  { k: "patrol", re: /(순찰|경비|round|patrol)/i, ko: "순찰" },
  { k: "key", re: /(열쇠|키|key)/i, ko: "열쇠" },
  { k: "access", re: /(출입|입실|방문|access|entry|visit)/i, ko: "출입" },
];
export function parseKind(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  for (const t of KIND) if (t.re.test(s)) return { kind: t.k, text: s, ko: t.ko };
  return { kind: "unknown", text: s };
}

export function parseLock(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(미확인|확인\s*안|not checked|unknown)/i.test(s)) return { kind: "none", text: s };
  if (/(파손|고장|훼손|broken|damaged)/i.test(s)) return { kind: "broken", text: s };
  if (/(미잠금|잠기지|열림|개방|unlocked|open|ajar)/i.test(s)) return { kind: "unlocked", text: s };
  if (/(잠금|시건|잠김|locked|secured|closed)/i.test(s)) return { kind: "locked", text: s };
  if (/(확인|점검|checked|ok)/i.test(s)) return { kind: "locked", text: s };
  return { kind: "unknown", text: s };
}

export function parseSeal(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return { kind: "none", text: "" };
  if (/(미확인|확인\s*안|not checked|unknown)/i.test(s)) return { kind: "none", text: s };
  if (/(파손|훼손|떼|개봉|broken|tampered|open)/i.test(s)) return { kind: "broken", text: s };
  if (/(정상|이상\s*없|온전|intact|ok|good|normal)/i.test(s)) return { kind: "intact", text: s };
  return { kind: "unknown", text: s };
}

export function parseYes(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(미수령|미반납|안\s*반납|not returned|not issued|no|false|미)/i.test(s)) return "no";
  if (/(수령|반납|회수|대여|issued|returned|yes|true|collected)/i.test(s)) return "yes";
  if (/(반납\s*전|미회수|open|outstanding)/i.test(s)) return "no";
  return "unknown";
}

export function parseReport(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return "none";
  if (/(미보고|보고\s*안|not reported|no|false)/i.test(s)) return "no";
  if (/(보고|제출|일보|reported|filed|yes|true)/i.test(s)) return "yes";
  return "unknown";
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function isStorage(zoneRaw) {
  const s = norm(zoneRaw);
  if (!s) return false;
  return /(서고|수장고|보존고|stack|vault|storage|archive room)/i.test(s);
}

const RULE_Y = 2026;
const RULE_M = 12;
const RULE_D = 10;

export function daysSince(d) {
  if (!d || !d.y || !d.m) return null;
  const a = Date.UTC(RULE_Y, RULE_M - 1, RULE_D);
  const b = Date.UTC(d.y, d.m - 1, d.d || 1);
  return Math.round((a - b) / 86400000);
}

export function beforeRule(d) {
  if (!d || !d.y) return false;
  if (d.y < RULE_Y) return true;
  if (d.y > RULE_Y) return false;
  if (!d.m) return false;
  if (d.m < RULE_M) return true;
  if (d.m > RULE_M) return false;
  if (!d.d) return false;
  return d.d < RULE_D;
}

/* 순찰 회차 — 09·11·13·15·17시의 가장 가까운 회차(±45분). */
export function patrolSlot(t) {
  if (!t || t.kind !== "time") return null;
  let best = null;
  let gap = Infinity;
  for (let h = 9; h <= 17; h += 2) {
    const g = Math.abs(t.min - h * 60);
    if (g < gap) { gap = g; best = h; }
  }
  return gap <= 45 ? best : null;
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row, patrolByDate = null) {
  const kind = parseKind(row.kindRaw);
  const date = parseDate(row.dateRaw);
  const tin = parseTime(row.inRaw);
  const tout = parseTime(row.outRaw);
  const tpatrol = parseTime(row.patrolRaw);
  const lock = parseLock(row.lockRaw);
  const seal = parseSeal(row.sealRaw);
  const issued = parseYes(row.issuedRaw);
  const returned = parseYes(row.returnedRaw);
  const report = parseReport(row.reportRaw);
  const done = parseDate(row.doneRaw);
  const no = norm(row.noRaw).toUpperCase();
  const storage = isStorage(row.zoneRaw);
  const hasKey = kind.kind === "key" || hasText(row.keyRaw);
  const access = kind.kind === "access";
  const patrol = kind.kind === "patrol";
  const outside = (tin.kind === "time" && (tin.min < OPEN_MIN || tin.min >= CLOSE_MIN)) ||
    (tout.kind === "time" && tout.min > CLOSE_MIN);
  const stay = tin.kind === "time" && tout.kind === "time" && tout.min >= tin.min ? tout.min - tin.min : null;
  const key = !!no && !!patrolByDate && (patrolByDate.dupNo.get(no) || 0) > 1;
  const patrolKey = date.kind === "date" ? `${date.y}-${date.m}-${date.d}` : "";
  const patrolInfo = patrolByDate && patrolKey ? patrolByDate.byDate.get(patrolKey) : null;
  return {
    kind, date, tin, tout, tpatrol, lock, seal, issued, returned, report, done,
    hasNo: hasText(row.noRaw),
    hasPerson: hasText(row.personRaw),
    hasOrg: hasText(row.orgRaw),
    hasPurpose: hasText(row.purposeRaw),
    hasEscort: hasText(row.escortRaw),
    hasZone: hasText(row.zoneRaw),
    hasKeyNo: hasText(row.keyRaw),
    hasApprover: hasText(row.approverRaw),
    hasIncident: hasText(row.incidentRaw),
    hasAction: hasText(row.actionRaw),
    hasNote: hasText(row.noteRaw),
    dupNo: key,
    storage, hasKey, access, patrol, outside, stay,
    returnedKey: hasKey && (returned === "yes" || returned === "no"),
    patrolSlot: patrolSlot(tpatrol),
    patrolMissing: patrol && patrolInfo ? patrolInfo.missing : 0,
    patrolChecked: patrol && patrolInfo ? patrolInfo.slots.size > 0 : false,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function patrolIndex(rows) {
  const byDate = new Map();
  for (const r of rows) {
    const k = parseKind(r.kindRaw);
    if (k.kind !== "patrol") continue;
    const d = parseDate(r.dateRaw);
    if (d.kind !== "date") continue;
    const key = `${d.y}-${d.m}-${d.d}`;
    if (!byDate.has(key)) byDate.set(key, { slots: new Set(), rows: [] });
    const e = byDate.get(key);
    const t = parseTime(r.patrolRaw);
    const s = patrolSlot(t);
    if (s !== null) e.slots.add(s);
    e.rows.push(r.i);
  }
  for (const e of byDate.values()) e.missing = Math.max(0, 5 - e.slots.size);
  const noCount = new Map();
  for (const r of rows) {
    const k = norm(r.noRaw).toUpperCase();
    if (k) noCount.set(k, (noCount.get(k) || 0) + 1);
  }
  return { byDate, dupNo: noCount };
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;
  const idx = patrolIndex(rows);
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = Math.max(v, f.data[k] || 0);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r, idx);
    const sample = r.personRaw || r.noRaw || `#${r.i}`;

    /* 1 — 기록·식별 */
    if (!c.hasNo) { flag("register", r.i); add("no_missing", "high", r.i, { sample }); }
    if (c.date.kind === "none") { flag("register", r.i); add("date_missing", "high", r.i, { sample }); }
    else if (c.date.kind === "unknown") add("date_odd", "low", r.i, { sample: r.dateRaw });
    if (!c.hasZone) { flag("register", r.i); add("zone_missing", "med", r.i, { sample }); }
    if (c.kind.kind === "none") { flag("register", r.i); add("kind_missing", "med", r.i, { sample }); }
    else if (c.kind.kind === "unknown") add("kind_odd", "low", r.i, { sample: c.kind.text });
    if (c.dupNo) { flag("register", r.i); add("dup_no", "high", r.i, { sample: r.noRaw }); }

    /* 2 — 출입자·소속 */
    if (!c.hasPerson) { flag("person", r.i); add("person_missing", "high", r.i, { sample: r.noRaw || `#${r.i}` }); }
    if (!c.hasOrg) { flag("person", r.i); add("org_missing", "med", r.i, { sample }); }
    if (c.kind.kind === "key" && !c.hasPerson) add("key_holder_missing", "high", r.i, { sample });

    /* 3 — 목적·승인 */
    if (!c.hasPurpose) { flag("purpose", r.i); add("purpose_missing", "med", r.i, { sample }); }
    if ((c.access || c.kind.kind === "key") && !c.hasApprover) {
      flag("purpose", r.i);
      add("approver_missing", "high", r.i, { sample });
    }

    /* 4 — 입실·퇴실 */
    if (c.access || c.kind.kind === "key") {
      if (c.tin.kind === "none") { flag("timing", r.i); add("in_missing", "high", r.i, { sample }); }
      else if (c.tin.kind === "unknown") add("in_odd", "low", r.i, { sample: r.inRaw });
      if (c.tout.kind === "none") { flag("timing", r.i); add("out_missing", "high", r.i, { sample }); }
      else if (c.tout.kind === "unknown") add("out_odd", "low", r.i, { sample: r.outRaw });
      if (c.tin.kind === "time" && c.tout.kind === "time" && c.tout.min < c.tin.min) {
        flag("timing", r.i);
        add("time_order", "high", r.i, { sample: `${r.inRaw}→${r.outRaw}` });
      }
      if (c.outside) {
        flag("timing", r.i);
        add(c.hasApprover ? "after_hours_approved" : "after_hours", c.hasApprover ? "med" : "high", r.i, { sample: c.tin.kind === "time" ? r.inRaw : r.outRaw });
      }
      if (c.stay !== null && c.stay > 600) { flag("timing", r.i); add("stay_long", "med", r.i, { sample: `${Math.floor(c.stay / 60)}h` }); }
    }

    /* 5 — 열쇠·반납 */
    if (c.hasKey) {
      if (!c.hasKeyNo) { flag("key", r.i); add("keyno_missing", "med", r.i, { sample }); }
      if (c.issued !== "yes") { flag("key", r.i); add("key_not_issued", "high", r.i, { sample: r.keyRaw }); }
      if (c.returned !== "yes") { flag("key", r.i); add("key_open", "high", r.i, { sample: r.keyRaw }); }
    }

    /* 6 — 순찰·주기 */
    if (c.patrol) {
      if (c.tpatrol.kind === "none") { flag("patrol", r.i); add("patrol_missing", "high", r.i, { sample }); }
      else if (c.tpatrol.kind === "unknown") add("patrol_odd", "low", r.i, { sample: r.patrolRaw });
      if (c.tpatrol.kind === "time" && c.patrolSlot === null) { flag("patrol", r.i); add("patrol_offslot", "med", r.i, { sample: r.patrolRaw }); }
      if (c.patrolMissing > 0) { flag("patrol", r.i); add("patrol_short", "med", r.i, { sample: r.dateRaw, missing: c.patrolMissing }); }
    }

    /* 7 — 잠금·봉인 */
    if (c.access || c.patrol) {
      if (c.lock.kind === "none") { flag("lock", r.i); add("lock_missing", "med", r.i, { sample }); }
      else if (c.lock.kind === "unlocked") { flag("lock", r.i); add("lock_open", "high", r.i, { sample: c.lock.text }); }
      else if (c.lock.kind === "broken") { flag("lock", r.i); add("lock_broken", "high", r.i, { sample: c.lock.text }); }
      if (c.storage) {
        if (c.seal.kind === "none") { flag("lock", r.i); add("seal_missing", "med", r.i, { sample }); }
        else if (c.seal.kind === "broken") { flag("lock", r.i); add("seal_broken", "high", r.i, { sample: c.seal.text }); }
      }
    }

    /* 8 — 이상·조치 */
    if (c.hasIncident) {
      if (!c.hasAction) { flag("followup", r.i); add("action_missing", "high", r.i, { sample: r.incidentRaw }); }
      else if (c.done.kind === "none") { flag("followup", r.i); add("done_missing", "med", r.i, { sample: r.actionRaw }); }
      else if (c.done.kind === "unknown") add("done_odd", "low", r.i, { sample: r.doneRaw });
    }
    if (c.report === "none" || c.report === "no") { flag("followup", r.i); add("report_missing", "med", r.i, { sample }); }
    else if (c.report === "unknown") add("report_odd", "low", r.i, { sample: r.reportRaw });
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r, idx);
    let lost = 0;
    if (!c.hasNo) lost += 8;
    if (c.date.kind === "none") lost += 7;
    else if (c.date.kind === "unknown") lost += 2;
    if (!c.hasZone) lost += 4;
    if (c.kind.kind === "none") lost += 5;
    else if (c.kind.kind === "unknown") lost += 2;
    if (c.dupNo) lost += 6;
    if (!c.hasPerson) lost += 8;
    if (!c.hasOrg) lost += 4;
    if (!c.hasPurpose) lost += 4;
    if ((c.access || c.kind.kind === "key") && !c.hasApprover) lost += 6;
    if (c.access || c.kind.kind === "key") {
      if (c.tin.kind === "none") lost += 6;
      else if (c.tin.kind === "unknown") lost += 2;
      if (c.tout.kind === "none") lost += 6;
      else if (c.tout.kind === "unknown") lost += 2;
      if (c.tin.kind === "time" && c.tout.kind === "time" && c.tout.min < c.tin.min) lost += 6;
      if (c.outside) lost += c.hasApprover ? 3 : 6;
      if (c.stay !== null && c.stay > 600) lost += 3;
    }
    if (c.hasKey) {
      if (!c.hasKeyNo) lost += 3;
      if (c.issued !== "yes") lost += 5;
      if (c.returned !== "yes") lost += 6;
    }
    if (c.patrol) {
      if (c.tpatrol.kind === "none") lost += 6;
      else if (c.tpatrol.kind === "unknown") lost += 2;
      if (c.tpatrol.kind === "time" && c.patrolSlot === null) lost += 3;
      if (c.patrolMissing > 0) lost += 4;
    }
    if (c.access || c.patrol) {
      if (c.lock.kind === "none") lost += 4;
      else if (c.lock.kind === "unlocked" || c.lock.kind === "broken") lost += 6;
      if (c.storage) {
        if (c.seal.kind === "none") lost += 4;
        else if (c.seal.kind === "broken") lost += 6;
      }
    }
    if (c.hasIncident) {
      if (!c.hasAction) lost += 6;
      else if (c.done.kind === "none") lost += 4;
    }
    if (c.report === "none" || c.report === "no") lost += 4;
    rowScore.push({
      i: r.i,
      title: r.personRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      kind: c.kind.kind,
      zone: r.zoneRaw,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const stats = {
    rows: rows.length,
    access: rows.filter((r) => classifyRow(r, idx).access).length,
    keys: rows.filter((r) => classifyRow(r, idx).hasKey).length,
    patrols: rows.filter((r) => classifyRow(r, idx).patrol).length,
    afterHours: rows.filter((r) => classifyRow(r, idx).outside).length,
    keyOpen: rows.filter((r) => { const c = classifyRow(r, idx); return c.hasKey && c.returned !== "yes"; }).length,
    unlocked: rows.filter((r) => ["unlocked", "broken"].includes(classifyRow(r, idx).lock.kind)).length,
    sealBroken: rows.filter((r) => classifyRow(r, idx).seal.kind === "broken").length,
    lockIssues: rows.filter((r) => {
      const c = classifyRow(r, idx);
      return ["unlocked", "broken"].includes(c.lock.kind) || (c.storage && ["none", "broken"].includes(c.seal.kind));
    }).length,
    incidents: rows.filter((r) => classifyRow(r, idx).hasIncident).length,
    openIncidents: rows.filter((r) => { const c = classifyRow(r, idx); return c.hasIncident && !c.hasAction; }).length,
    patrolShort: rows.filter((r) => classifyRow(r, idx).patrolMissing > 0).length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    zones: new Set(rows.map((r) => norm(r.zoneRaw)).filter(Boolean)).size,
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, idx = null) {
  const c = classifyRow(row, idx);
  if (!c.hasNo) return "identity";
  if (!c.hasPerson || !c.hasOrg) return "person";
  if (!c.hasPurpose || ((c.access || c.kind.kind === "key") && !c.hasApprover)) return "purpose";
  if (c.hasKey && (c.issued !== "yes" || c.returned !== "yes")) return "key";
  if (c.access && (c.tin.kind !== "time" || c.tout.kind !== "time" || (c.tin.kind === "time" && c.tout.kind === "time" && c.tout.min < c.tin.min))) return "timing";
  if (c.outside) return "afterhours";
  if (c.patrol && (c.tpatrol.kind !== "time" || c.patrolMissing > 0)) return "patrol";
  if ((c.access || c.patrol) && ["none", "unlocked", "broken"].includes(c.lock.kind)) return "lock";
  if (c.storage && ["none", "broken"].includes(c.seal.kind)) return "seal";
  if (c.hasIncident && !c.hasAction) return "action";
  if (c.report === "none" || c.report === "no") return "record";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "No", "Date", "Kind", "Person", "Unit", "Purpose", "Escort", "In", "Out", "Zone", "Key no", "Issued", "Returned", "Patrol", "Lock", "Seal", "Incident", "Action", "Completed", "Approver", "Report", "Note", "Verdict", "Row score"]
    : ["행", "순번", "출입일", "구분", "출입자", "소속", "목적", "동행", "입실", "퇴실", "구역", "열쇠번호", "수령", "반납", "순찰시각", "잠금", "봉인", "이상", "조치", "완료일", "승인자", "보고", "비고", "판정", "행 점수"];
  const vmap = en
    ? { identity: "no number", person: "person/unit", purpose: "purpose/approval", timing: "entry/exit", afterhours: "after hours", key: "key open", patrol: "patrol", lock: "lock", seal: "seal", action: "incident open", record: "no report", clear: "clear" }
    : { identity: "번호 없음", person: "출입자·소속", purpose: "목적·승인", timing: "입실·퇴실", afterhours: "업무시간 외", key: "열쇠 미반납", patrol: "순찰", lock: "잠금", seal: "봉인", action: "이상 방치", record: "보고 없음", clear: "정상" };
  const idx = patrolIndex(r.rows);
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.dateRaw, row.kindRaw, row.personRaw, row.orgRaw, row.purposeRaw, row.escortRaw,
      row.inRaw, row.outRaw, row.zoneRaw, row.keyRaw, row.issuedRaw, row.returnedRaw, row.patrolRaw,
      row.lockRaw, row.sealRaw, row.incidentRaw, row.actionRaw, row.doneRaw, row.approverRaw, row.reportRaw, row.noteRaw,
      vmap[rowVerdict(row, idx)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
