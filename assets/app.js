/*!
 * app.js — Keycheck 화면. 셈은 keycheck.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, classifyRow, rowVerdict, patrolIndex } from "./keycheck.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const rw = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `사건 ${NF.format(s.stats.rows)}건 · 업무시간 외 ${NF.format(s.stats.afterHours)} · 열쇠 미반납 ${NF.format(s.stats.keyOpen)} · 잠금·봉인 이상 ${NF.format(s.stats.lockIssues)} · 기준 ${s.ruleDate}`,
    empty: "출입·열쇠·순찰 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 순번·출입자·출입일 가운데 하나도 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 열쇠 반납과 다섯 회차 순찰을 주기적으로 다시 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `순번이 없는 행 ${NF.format(d.n)}건`, text: () => `순번이 없으면 같은 출입을 두 번 적었는지, 어느 사건인지 찾을 수 없습니다. 대장 번호를 적으세요.` },
      date_missing: { title: (d) => `출입일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}언제 있었던 일인지 없습니다. 날짜가 없으면 순찰 회차와 실사 기간을 셀 수 없습니다.` },
      date_odd: { title: (d) => `출입일을 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 2026-12-08처럼 적어 주세요.` },
      zone_missing: { title: (d) => `구역이 없는 행 ${NF.format(d.n)}건`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” 등 ` : `“${d.sample}” `) : ""}어느 서고·수장고·열람실인지 없습니다. 구역이 없으면 잠금과 봉인을 확인할 대상도 정할 수 없습니다.` },
      kind_missing: { title: (d) => `구분이 없는 행 ${NF.format(d.n)}건`, text: () => `출입·열쇠·순찰 가운데 무엇인지 비어 있습니다. 구분이 없으면 어떤 신호로 볼지 정할 수 없습니다.` },
      kind_odd: { title: (d) => `구분을 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 출입·열쇠·순찰 가운데 하나로 적어 주세요.` },
      dup_no: { title: (d) => `같은 순번이 두 번 이상 ${NF.format(d.n)}행`, text: (d) => `“${d.sample || "—"}” 번호가 여러 행에 있습니다. 한 사건을 나눠 적은 것인지 확인하세요.` },
      person_missing: { title: (d) => `출입자가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 누가 들어왔는지 없습니다. 이름이 없으면 사후에 문을 연 사람을 찾을 수 없습니다.` },
      org_missing: { title: (d) => `소속이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 어느 부서·기관 사람인지 없습니다. 외부인과 내부인을 가릴 수 없습니다.` },
      key_holder_missing: { title: (d) => `열쇠 수령자가 없는 행 ${NF.format(d.n)}건`, text: () => `열쇠 사건인데 누가 받았는지 없습니다. 열쇠는 사람과 함께 남아야 합니다.` },
      purpose_missing: { title: (d) => `목적이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 왜 들어왔는지 없습니다. 목적이 없으면 필요한 출입이었는지 판단할 수 없습니다.` },
      approver_missing: { title: (d) => `승인자가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 출입·열쇠 사건인데 누가 허락했는지 없습니다. 승인 없는 출입은 통제가 아니라 통과입니다.` },
      in_missing: { title: (d) => `입실 시각이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 언제 들어왔는지 없습니다.` },
      in_odd: { title: (d) => `입실 시각을 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 09:10처럼 적어 주세요.` },
      out_missing: { title: (d) => `퇴실 시각이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 들어왔는데 나간 기록이 없습니다. 아직 안에 있는 것인지, 적지 않은 것인지 확인하세요.` },
      out_odd: { title: (d) => `퇴실 시각을 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 11:40처럼 적어 주세요.` },
      time_order: { title: (d) => `퇴실이 입실보다 이른 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 시각이 뒤바뀌었습니다. 자정을 넘긴 출입인지, 잘못 적은 것인지 확인하세요.` },
      after_hours: { title: (d) => `승인 없는 업무시간 외 출입 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 09:00~18:00 밖의 출입인데 승인자가 없습니다. 사유와 승인을 남기세요.` },
      after_hours_approved: { title: (d) => `업무시간 외 출입 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 승인자는 있지만 출입 시간이 업무시간 밖입니다. 야간·휴일 출입 사유를 비고에 남기세요.` },
      stay_long: { title: (d) => `열 시간을 넘긴 출입 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 한 번의 출입이 ${d.sample || "10시간"}을 넘습니다. 퇴실 기록이 맞는지 확인하세요.` },
      keyno_missing: { title: (d) => `열쇠번호가 없는 행 ${NF.format(d.n)}건`, text: () => `어떤 열쇠인지 번호가 없으면 같은 열쇠가 몇 개 돌았는지 셀 수 없습니다.` },
      key_not_issued: { title: (d) => `수령 기록이 없는 열쇠 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 열쇠 사건인데 수령 기록이 없습니다. 누가 가져갔는지 알 수 없습니다.` },
      key_open: { title: (d) => `반납되지 않은 열쇠 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 열쇠를 받았는데 반납 기록이 없습니다. 오늘 회수하고, 회수 전까지 그 구역의 잠금을 다시 확인하세요.` },
      patrol_missing: { title: (d) => `순찰 시각이 없는 행 ${NF.format(d.n)}건`, text: () => `순찰 사건인데 몇 시에 돌았는지 없습니다.` },
      patrol_odd: { title: (d) => `순찰 시각을 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 13:00처럼 적어 주세요.` },
      patrol_offslot: { title: (d) => `순찰 회차에서 벗어난 시각 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 다섯 회차(09·11·13·15·17시)에서 45분 넘게 벗어났습니다. 기관이 다른 주기를 쓰면 그 기준으로 보세요.` },
      patrol_short: { title: (d) => `순찰 회차가 비어 있는 날 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 그날 순찰이 ${NF.format(d.missing || 0)}회차 비었습니다. 다섯 회차 가운데 빠진 시각을 채우세요.` },
      lock_missing: { title: (d) => `잠금 확인이 없는 행 ${NF.format(d.n)}건`, text: () => `문이 잠겼는지 확인한 기록이 없습니다.` },
      lock_open: { title: (d) => `미잠금으로 적힌 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 문이 잠기지 않았습니다. 즉시 잠그고, 누가 마지막으로 나갔는지 확인하세요.` },
      lock_broken: { title: (d) => `잠금장치가 파손인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 잠금장치 파손입니다. 보수 전까지 임시 봉인과 사람의 감시가 필요합니다.` },
      seal_missing: { title: (d) => `봉인 확인이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 보존구역인데 봉인 상태가 없습니다.` },
      seal_broken: { title: (d) => `봉인이 파손된 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 봉인이 파손되었습니다. 열람·반출 흔적이 있는지 즉시 확인하고 새 봉인으로 교체하세요.` },
      action_missing: { title: (d) => `이상에 조치가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이상이 적혀 있는데 조치가 없습니다. 고쳤는지, 못 했으면 이유와 일정을 남기세요.` },
      done_missing: { title: (d) => `조치 완료일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조치 내용은 있는데 완료일이 없습니다.` },
      done_odd: { title: (d) => `완료일을 읽지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 날짜 형식을 확인해 주세요.` },
      report_missing: { title: (d) => `보고가 확인되지 않은 행 ${NF.format(d.n)}건`, text: () => `출입·순찰 결과는 일보나 월보로 남겨야 합니다. 보고 여부를 적으세요.` },
      report_odd: { title: (d) => `보고 여부를 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 보고·미보고 가운데 하나로 적어 주세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 열쇠 반납과 다섯 회차 순찰을 주기적으로 다시 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      register: "순번·출입일·구역·구분을 행마다 채웁니다. 같은 순번이 두 번 나오지 않는지 먼저 확인하세요.",
      person: "출입자 이름과 소속을 적습니다. 외부인과 내부인을 가릴 수 있어야 합니다.",
      purpose: "목적과 승인자를 적습니다. 업무시간 밖 출입은 사유와 승인을 함께 남깁니다.",
      timing: "입실·퇴실 시각을 적고, 퇴실이 입실보다 이르지 않은지 확인합니다. 열 시간을 넘긴 출입은 사유를 남깁니다.",
      key: "열쇠번호와 수령·반납을 적습니다. 반납되지 않은 열쇠는 오늘 회수합니다.",
      patrol: "09·11·13·15·17시 다섯 회차를 채웁니다. 빠진 회차는 다음 날부터 메웁니다.",
      lock: "잠금과 봉인 상태를 적습니다. 미잠금·파손은 즉시 조치하고, 보존구역은 봉인까지 확인합니다.",
      followup: "이상이 있으면 조치와 완료일을, 없으면 없다고 남깁니다. 출입·순찰 결과는 보고합니다.",
    },
    report: (r) => [
      `출입·열쇠·순찰 사건 ${NF.format(r.stats.rows)}건을 기록·식별, 출입자·소속, 목적·승인, 입실·퇴실, 열쇠·반납, 순찰·주기, 잠금·봉인, 이상·조치의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}).`,
      `업무시간(09:00~18:00) 밖 출입은 ${NF.format(r.stats.afterHours)}건, 반납되지 않은 열쇠는 ${NF.format(r.stats.keyOpen)}건, 미잠금·파손 또는 봉인 파손은 ${NF.format(r.stats.lockIssues)}건, 순찰 회차가 빈 날은 ${NF.format(r.stats.patrolShort)}건입니다.`,
      `이상은 ${NF.format(r.stats.incidents)}건이고 그중 조치가 없는 것이 ${NF.format(r.stats.openIncidents)}건입니다. 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자와 시각만 셉니다. 실제로 문을 열거나 잠그지 않으며, 출입 허가나 징계를 판단하지 않습니다. 출입 시간과 순찰 회차는 보존시설 운영 지침을 옮긴 기본값이고, 기관의 지침이 다른 값을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “기록”은 순번·출입일·구역·구분이 빠진 행, “출입자”는 이름이나 소속이 없는 행, “입·퇴실”은 시각이 없거나 순서가 뒤바뀌었거나 업무시간을 넘긴 행, “열쇠”는 수령·반납이 빠진 행, “잠금·순찰”은 미잠금·봉인·순찰 회차에 문제가 있는 행, “이상·조치”는 조치나 보고가 빠진 행입니다.` : "—"),
    band: {
      ready: "문을 지킬 수 있는 대장 — 남은 것은 순찰과 반납 습관",
      partial: "빈 자리가 있는 대장 — 열쇠와 잠금부터 보세요",
      poor: "누가 여닫는지 말할 수 없는 대장 — 승인과 잠금부터 다시 세우세요",
    },
    verdict: { identity: "순번 없음", person: "출입자·소속", purpose: "목적·승인", timing: "입·퇴실", afterhours: "업무시간 외", key: "열쇠 미반납", patrol: "순찰", lock: "잠금", seal: "봉인", action: "이상 방치", record: "보고 없음", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    who: (row) => [row.personRaw || "—", row.orgRaw].filter(Boolean).join(" · "),
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} events · ${NF.format(s.stats.afterHours)} after hours · ${NF.format(s.stats.keyOpen)} keys not returned · ${NF.format(s.stats.lockIssues)} lock or seal issues · rules ${s.ruleDate}`,
    empty: "Waiting for an access, key and patrol ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No number, person or date column in the header. Put column names on the first line.",
    emptyTable: "The ledger has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is the regular re-check of key returns and the five patrol rounds.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${rw(d.n)} without a number`, text: () => `Without a number you cannot tell a repeat entry from a first one, or find which event this was.` },
      date_missing: { title: (d) => `${rw(d.n)} without a date`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}When it happened is missing. Without a date the patrol rounds and stocktake periods cannot be counted.` },
      date_odd: { title: (d) => `${NF.format(d.n)} unreadable dates`, text: (d) => `“${d.sample || "—"}” — write 2026-12-08.` },
      zone_missing: { title: (d) => `${rw(d.n)} without a zone`, text: (d) => `${d.sample ? (d.n > 1 ? `“${d.sample}” and others ` : `“${d.sample}” `) : ""}Which stack, vault or reading room is missing. Without a zone there is nothing to check for lock and seal.` },
      kind_missing: { title: (d) => `${rw(d.n)} without a kind`, text: () => `Access, key or patrol is blank. Without it the row cannot be matched to a signal.` },
      kind_odd: { title: (d) => `${rw(d.n)} with an unrecognised kind`, text: (d) => `“${d.sample || "—"}” — write access, key or patrol.` },
      dup_no: { title: (d) => `The same number appears in ${rw(d.n)}`, text: (d) => `“${d.sample || "—"}” appears more than once. Check whether one event was split across rows.` },
      person_missing: { title: (d) => `${rw(d.n)} without a person`, text: (d) => `“${d.sample || "—"}” — who came in is missing. Without a name the person who opened the door cannot be found later.` },
      org_missing: { title: (d) => `${rw(d.n)} without a unit`, text: (d) => `“${d.sample || "—"}” — which unit or institution is missing. Inside and outside visitors cannot be told apart.` },
      key_holder_missing: { title: (d) => `${rw(d.n)} key events without a holder`, text: () => `A key event with no one who took it. A key lives with a person.` },
      purpose_missing: { title: (d) => `${rw(d.n)} without a purpose`, text: (d) => `“${d.sample || "—"}” — why they came in is missing. Without a purpose you cannot say whether the access was needed.` },
      approver_missing: { title: (d) => `${rw(d.n)} without an approver`, text: (d) => `“${d.sample || "—"}” — an access or key event with no one who allowed it. Access without approval is not control but passage.` },
      in_missing: { title: (d) => `${rw(d.n)} without an entry time`, text: (d) => `“${d.sample || "—"}” — when they came in is missing.` },
      in_odd: { title: (d) => `${NF.format(d.n)} unreadable entry times`, text: (d) => `“${d.sample || "—"}” — write 09:10.` },
      out_missing: { title: (d) => `${rw(d.n)} without an exit time`, text: (d) => `“${d.sample || "—"}” — they came in but no exit is recorded. Check whether they are still inside or the line was left blank.` },
      out_odd: { title: (d) => `${NF.format(d.n)} unreadable exit times`, text: (d) => `“${d.sample || "—"}” — write 11:40.` },
      time_order: { title: (d) => `${rw(d.n)} where exit precedes entry`, text: (d) => `“${d.sample || "—"}” — the times are reversed. Check whether it crossed midnight or was mis-keyed.` },
      after_hours: { title: (d) => `${NF.format(d.n)} after-hours entries without approval`, text: (d) => `“${d.sample || "—"}” — outside 09:00–18:00 with no approver. Record the reason and the approval.` },
      after_hours_approved: { title: (d) => `${NF.format(d.n)} after-hours entries`, text: (d) => `“${d.sample || "—"}” — an approver is recorded but the time is outside hours. Note the reason in the remark.` },
      stay_long: { title: (d) => `${NF.format(d.n)} visits over ten hours`, text: (d) => `“${d.sample || "—"}” — a single visit longer than ten hours. Check whether the exit time is right.` },
      keyno_missing: { title: (d) => `${rw(d.n)} without a key number`, text: () => `Without a key number you cannot tell how many keys went round.` },
      key_not_issued: { title: (d) => `${NF.format(d.n)} key events without issue`, text: (d) => `“${d.sample || "—"}” — a key event with no issue record. Who took it cannot be told.` },
      key_open: { title: (d) => `${NF.format(d.n)} keys not returned`, text: (d) => `“${d.sample || "—"}” — a key was issued but no return is recorded. Recover it today and re-check the lock until then.` },
      patrol_missing: { title: (d) => `${rw(d.n)} without a patrol time`, text: () => `A patrol event with no time.` },
      patrol_odd: { title: (d) => `${NF.format(d.n)} unreadable patrol times`, text: (d) => `“${d.sample || "—"}” — write 13:00.` },
      patrol_offslot: { title: (d) => `${NF.format(d.n)} patrols off the round`, text: (d) => `“${d.sample || "—"}” — more than 45 minutes from a round (09, 11, 13, 15, 17). If your institution keeps another cycle, judge against that.` },
      patrol_short: { title: (d) => `${NF.format(d.n)} days with missing rounds`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.missing || 0)} of the five rounds are missing that day. Fill the missing hours.` },
      lock_missing: { title: (d) => `${rw(d.n)} without a lock check`, text: () => `Nothing records whether the door was locked.` },
      lock_open: { title: (d) => `${rw(d.n)} recorded as unlocked`, text: (d) => `“${d.sample || "—"}” — the door was not locked. Lock it now and check who left last.` },
      lock_broken: { title: (d) => `${rw(d.n)} with a broken lock`, text: (d) => `“${d.sample || "—"}” — the lock is broken. Until repaired, use a temporary seal and a person on watch.` },
      seal_missing: { title: (d) => `${rw(d.n)} without a seal check`, text: (d) => `“${d.sample || "—"}” — a storage zone with no seal status.` },
      seal_broken: { title: (d) => `${rw(d.n)} with a broken seal`, text: (d) => `“${d.sample || "—"}” — the seal is broken. Check at once for reading or removal and replace the seal.` },
      action_missing: { title: (d) => `${rw(d.n)} with an incident and no action`, text: (d) => `“${d.sample || "—"}” — an incident is recorded but no action. Record the repair, or why not and when.` },
      done_missing: { title: (d) => `${rw(d.n)} with an action and no completion date`, text: (d) => `“${d.sample || "—"}” — the action is described but undated.` },
      done_odd: { title: (d) => `${NF.format(d.n)} unreadable completion dates`, text: (d) => `“${d.sample || "—"}” — check the date format.` },
      report_missing: { title: (d) => `${rw(d.n)} without a report`, text: () => `Access and patrol results belong in a daily or monthly report. Record whether it was reported.` },
      report_odd: { title: (d) => `${NF.format(d.n)} unclear report status`, text: (d) => `“${d.sample || "—"}” — write reported or not reported.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is the regular re-check of key returns and the five patrol rounds.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      register: "Fill the number, date, zone and kind on every row. Check first that no number appears twice.",
      person: "Record the person and their unit, so inside and outside visitors can be told apart.",
      purpose: "Record the purpose and approver. After-hours access needs the reason and the approval together.",
      timing: "Record entry and exit, and check that exit does not precede entry. A visit over ten hours needs a reason.",
      key: "Record the key number, issue and return. A key not returned is recovered today.",
      patrol: "Fill the 09, 11, 13, 15 and 17 rounds. Missing rounds are made up from the next day.",
      lock: "Record lock and seal. An unlocked or broken lock is fixed at once; storage zones need the seal checked.",
      followup: "Record the action and completion date for any incident, or that there is none. Report the access and patrol results.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} access, key and patrol events were judged on register and identity, person and unit, purpose and approval, entry and exit, key and return, patrol and rounds, lock and seal, and incident and follow-up (rules ${r.ruleDate}).`,
      `${NF.format(r.stats.afterHours)} events fall outside 09:00–18:00, ${NF.format(r.stats.keyOpen)} keys were not returned, ${NF.format(r.stats.lockIssues)} rows show an unlocked, broken or unsealed door, and ${NF.format(r.stats.patrolShort)} rows belong to days with missing patrol rounds.`,
      `${NF.format(r.stats.incidents)} incidents were recorded, ${NF.format(r.stats.openIncidents)} with no action. ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts the ledger's words and times. It does not open or lock a door, and does not decide access permission or discipline. Access hours and patrol rounds are defaults drawn from storage-facility guidance; where institutional guidance sets another value, that value prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Register” is a row missing number, date, zone or kind; “Person” a missing name or unit; “Entry” a missing or reversed time or one outside hours; “Key” a missing issue or return; “Lock” an unlocked door, a seal or a missing patrol round; “Records” a missing action or report.` : "—"),
    band: {
      ready: "A ledger that can hold the door — what remains is the patrol and return habit",
      partial: "A ledger with blanks — start with the keys and the locks",
      poor: "A ledger that cannot say who opens the door — rebuild approval and locking first",
    },
    verdict: { identity: "no number", person: "person or unit", purpose: "purpose or approval", timing: "entry or exit", afterhours: "after hours", key: "key not returned", patrol: "patrol", lock: "lock", seal: "seal", action: "incident open", record: "no report", clear: "clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    noDate: "—",
    who: (row) => [row.personRaw || "—", row.orgRaw].filter(Boolean).join(" · "),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-overdue", "#k-work", "#k-path"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-overdue").textContent = t.countCell(r.stats.afterHours);
  $("#k-work").textContent = t.countCell(r.stats.keyOpen);
  $("#k-path").textContent = t.countCell(r.stats.lockIssues);
}

function flagsOf(row, idx) {
  const c = classifyRow(row, idx);
  const lockBad = ((c.access || c.patrol) && ["none", "unlocked", "broken"].includes(c.lock.kind)) ||
    (c.storage && ["none", "broken"].includes(c.seal.kind));
  return {
    register: !c.hasNo || c.date.kind !== "date" || !c.hasZone || c.kind.kind === "none" || c.dupNo,
    person: !c.hasPerson || !c.hasOrg,
    timing: (c.access || c.kind.kind === "key") && (c.tin.kind !== "time" || c.tout.kind !== "time" || (c.tin.kind === "time" && c.tout.kind === "time" && c.tout.min < c.tin.min) || c.outside),
    key: c.hasKey && (c.issued !== "yes" || c.returned !== "yes"),
    lock: lockBad || (c.patrol && (c.tpatrol.kind !== "time" || c.patrolMissing > 0)),
    followup: (c.hasIncident && (!c.hasAction || c.done.kind === "none")) || c.report === "none" || c.report === "no",
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const idx = patrolIndex(r.rows);
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row, idx)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row, idx);
    const c = classifyRow(row, idx);
    const who = clip(t.who(row), 28);
    const when = c.kind.kind === "patrol"
      ? (row.patrolRaw || t.noDate)
      : [row.inRaw, row.outRaw].filter(Boolean).join("–") || t.noDate;
    const key = c.hasKey ? [row.keyRaw, row.returnedRaw].filter(Boolean).join(" · ") || t.noDate : t.noDate;
    const lock = c.kind.kind === "patrol"
      ? [row.patrolRaw, row.lockRaw, row.sealRaw].filter(Boolean).join(" · ") || t.noDate
      : [row.lockRaw, row.sealRaw].filter(Boolean).join(" · ") || t.noDate;
    const cells = [
      [who, flagsOf(row, idx).register || flagsOf(row, idx).person ? "bad" : ""],
      [when, flagsOf(row, idx).timing ? "bad" : ""],
      [key, flagsOf(row, idx).key ? "bad" : ""],
      [lock, flagsOf(row, idx).lock ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("keycheck-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "keycheck", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("keycheck-ledger.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Access, key and patrol ledger — Keycheck" : "출입·열쇠·순찰 대장 — Keycheck"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("keycheck-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("keycheck-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
