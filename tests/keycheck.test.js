import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseNumber, parseDate, parseTime, parseKind, parseLock,
  parseSeal, parseYes, parseReport, hasText, isStorage, patrolSlot, daysSince, beforeRule,
  classifyRow, rowVerdict, gradeOf, bandOf, toCsv, AXES, VERSION, RULE_DATE, patrolIndex,
} from "../assets/keycheck.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const HEAD = "순번,출입일,구분,출입자,소속,목적,동행,입실,퇴실,구역,열쇠번호,수령,반납,순찰시각,잠금,봉인,이상,조치,완료일,승인자,보고,비고";
const codes = (r) => r.findings.map((f) => f.code);
const finding = (r, code) => r.findings.find((f) => f.code === code);

const base = {
  no: "K-101", date: "2026-12-08", kind: "출입", person: "김도현", org: "보존관리과", purpose: "서가 점검",
  escort: "이서윤", in: "09:10", out: "11:40", zone: "제1서고", key: "", issued: "", returned: "",
  patrol: "", lock: "잠금", seal: "정상", incident: "없음", action: "", done: "", approver: "이서윤",
  report: "보고", note: "",
};
const line = (over = {}) => {
  const v = { ...base, ...over };
  return [v.no, v.date, v.kind, v.person, v.org, v.purpose, v.escort, v.in, v.out, v.zone, v.key,
    v.issued, v.returned, v.patrol, v.lock, v.seal, v.incident, v.action, v.done, v.approver,
    v.report, v.note].join(",");
};
const one = (over) => analyze(`${HEAD}\n${line(over)}`);

describe("대장 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"제1서고, 별관",K-001,출입', ",")).toEqual(["제1서고, 별관", "K-001", "출입"]);
  });
  it("탭도 읽는다", () => {
    expect(parseCsvLine("K-001\t출입\t김도현", "\t")).toEqual(["K-001", "출입", "김도현"]);
  });
  it("머리글 이름이 조금 달라도 알아본다", () => {
    const t = parseTable("관리번호,일자,유형,성명,부서,사유,입실시각,퇴실시각,장소,잠금상태,보고여부\nK-1,2026-12-08,출입,김도현,보존관리과,점검,09:10,11:40,제1서고,잠금,보고");
    expect(t.ok).toBe(true);
    expect(t.rows[0].noRaw).toBe("K-1");
    expect(t.rows[0].dateRaw).toBe("2026-12-08");
    expect(t.rows[0].kindRaw).toBe("출입");
    expect(t.rows[0].personRaw).toBe("김도현");
    expect(t.rows[0].inRaw).toBe("09:10");
    expect(t.rows[0].zoneRaw).toBe("제1서고");
  });
  it("영문 머리글을 읽는다", () => {
    const t = parseTable("No,Date,Kind,Person,Unit,Purpose,In,Out,Zone,Key no,Issued,Returned,Patrol,Lock,Seal,Report\nK-1,2026-12-08,Access,Kim,Preservation,Check,09:10,11:40,Stack 1,K-01,Issued,Returned,,Locked,Intact,Reported");
    expect(t.ok).toBe(true);
    expect(t.rows[0].kindRaw).toBe("Access");
    expect(t.rows[0].personRaw).toBe("Kim");
    expect(t.rows[0].returnedRaw).toBe("Returned");
  });
  it("번호도 사람도 날짜도 없으면 header", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty", () => {
    expect(parseTable("").error).toBe("empty");
  });
  it("머리글만 있으면 empty", () => {
    expect(parseTable(HEAD).error).toBe("empty");
  });
});

describe("값 해석", () => {
  it("시각을 읽는다", () => {
    expect(parseTime("09:10").min).toBe(550);
    expect(parseTime("9:5").min).toBe(545);
    expect(parseTime("0910").min).toBe(550);
    expect(parseTime("9시 10분").min).toBe(550);
    expect(parseTime("9시").min).toBe(540);
    expect(parseTime("모름").kind).toBe("unknown");
    expect(parseTime("").kind).toBe("none");
  });
  it("날짜를 읽는다", () => {
    expect(parseDate("2026-12-08")).toMatchObject({ kind: "date", y: 2026, m: 12, d: 8 });
    expect(parseDate("2026.12.8")).toMatchObject({ kind: "date", y: 2026, m: 12, d: 8 });
    expect(parseDate("없음").kind).toBe("none");
    expect(parseDate("12월 8일").kind).toBe("unknown");
  });
  it("구분을 알아본다", () => {
    expect(parseKind("출입").kind).toBe("access");
    expect(parseKind("열쇠").kind).toBe("key");
    expect(parseKind("순찰").kind).toBe("patrol");
    expect(parseKind("Access").kind).toBe("access");
    expect(parseKind("Key").kind).toBe("key");
    expect(parseKind("Patrol").kind).toBe("patrol");
    expect(parseKind("기타").kind).toBe("unknown");
    expect(parseKind("").kind).toBe("none");
  });
  it("잠금 상태를 알아본다", () => {
    expect(parseLock("잠금").kind).toBe("locked");
    expect(parseLock("시건").kind).toBe("locked");
    expect(parseLock("미잠금").kind).toBe("unlocked");
    expect(parseLock("열림").kind).toBe("unlocked");
    expect(parseLock("파손").kind).toBe("broken");
    expect(parseLock("미확인").kind).toBe("none");
    expect(parseLock("Locked").kind).toBe("locked");
    expect(parseLock("Unlocked").kind).toBe("unlocked");
  });
  it("봉인 상태를 알아본다", () => {
    expect(parseSeal("정상").kind).toBe("intact");
    expect(parseSeal("파손").kind).toBe("broken");
    expect(parseSeal("미확인").kind).toBe("none");
    expect(parseSeal("Intact").kind).toBe("intact");
  });
  it("수령·반납을 알아본다", () => {
    expect(parseYes("수령")).toBe("yes");
    expect(parseYes("반납")).toBe("yes");
    expect(parseYes("미반납")).toBe("no");
    expect(parseYes("Not returned")).toBe("no");
    expect(parseYes("Issued")).toBe("yes");
    expect(parseYes("")).toBe("none");
  });
  it("보고 여부를 알아본다", () => {
    expect(parseReport("보고")).toBe("yes");
    expect(parseReport("미보고")).toBe("no");
    expect(parseReport("Reported")).toBe("yes");
    expect(parseReport("Not reported")).toBe("no");
  });
  it("보존구역을 가려낸다", () => {
    expect(isStorage("제1서고")).toBe(true);
    expect(isStorage("수장고A")).toBe(true);
    expect(isStorage("Stack 1")).toBe(true);
    expect(isStorage("Vault A")).toBe(true);
    expect(isStorage("열람실")).toBe(false);
    expect(isStorage("")).toBe(false);
  });
  it("숫자를 읽고 없음 표시는 null", () => {
    expect(parseNumber("1,024")).toBe(1024);
    expect(parseNumber("없음")).toBe(null);
  });
  it("날짜 차이와 기준일 비교", () => {
    expect(daysSince(parseDate("2026-12-08"))).toBe(2);
    expect(beforeRule(parseDate("2026-12-01"))).toBe(true);
    expect(beforeRule(parseDate("2026-12-20"))).toBe(false);
  });
});

describe("순찰 회차", () => {
  it("가까운 회차를 찾는다", () => {
    expect(patrolSlot(parseTime("09:05"))).toBe(9);
    expect(patrolSlot(parseTime("11:00"))).toBe(11);
    expect(patrolSlot(parseTime("13:10"))).toBe(13);
    expect(patrolSlot(parseTime("17:00"))).toBe(17);
    expect(patrolSlot(parseTime("10:20"))).toBe(11);
    expect(patrolSlot(parseTime("10:00"))).toBe(null);
  });
  it("하루의 빠진 회차를 센다", () => {
    const t = parseTable(`${HEAD}
${line({ no: "K-1", kind: "순찰", in: "", out: "", patrol: "09:05" })}
${line({ no: "K-2", kind: "순찰", in: "", out: "", patrol: "13:10", zone: "제2서고" })}`);
    expect(t.ok).toBe(true);
    const idx = patrolIndex(t.rows);
    expect(idx.byDate.get("2026-12-8").slots.size).toBe(2);
    expect(idx.byDate.get("2026-12-8").missing).toBe(3);
  });
});

describe("행 판정", () => {
  it("갖춘 출입 행은 지적이 없다", () => {
    const r = one({});
    expect(r.score).toBe(100);
    expect(r.findings.length).toBe(0);
    expect(rowVerdict(r.rows[0])).toBe("clear");
  });
  it("업무시간 밖 출입에 승인이 없으면 높음", () => {
    const r = one({ in: "19:20", out: "20:10", approver: "" });
    expect(finding(r, "after_hours").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("purpose");
  });
  it("승인 있는 업무시간 밖 출입은 보통", () => {
    const r = one({ in: "19:20", out: "20:10" });
    expect(finding(r, "after_hours_approved").severity).toBe("med");
  });
  it("퇴실이 입실보다 이르면 지적한다", () => {
    const r = one({ in: "15:00", out: "14:20" });
    expect(codes(r)).toContain("time_order");
  });
  it("퇴실이 없으면 높음", () => {
    const r = one({ out: "" });
    expect(finding(r, "out_missing").severity).toBe("high");
  });
  it("열쇠를 반납하지 않으면 높음", () => {
    const r = one({ kind: "열쇠", key: "K-07", issued: "수령", returned: "미반납" });
    expect(finding(r, "key_open").severity).toBe("high");
    expect(rowVerdict(r.rows[0])).toBe("key");
  });
  it("열쇠를 수령하지 않은 기록도 지적한다", () => {
    const r = one({ kind: "열쇠", key: "K-07", issued: "미수령", returned: "반납" });
    expect(codes(r)).toContain("key_not_issued");
  });
  it("미잠금은 높음", () => {
    const r = one({ lock: "미잠금" });
    expect(finding(r, "lock_open").severity).toBe("high");
  });
  it("보존구역 봉인 파손은 높음", () => {
    const r = one({ seal: "파손" });
    expect(finding(r, "seal_broken").severity).toBe("high");
  });
  it("봉인 미확인은 보통", () => {
    const r = one({ seal: "미확인" });
    expect(finding(r, "seal_missing").severity).toBe("med");
  });
  it("이상에 조치가 없으면 높음", () => {
    const r = one({ incident: "문틀 파손", action: "" });
    expect(finding(r, "action_missing").severity).toBe("high");
  });
  it("이상과 조치가 다 있으면 지적이 없다", () => {
    const r = one({ incident: "문틀 파손", action: "보수", done: "2026-12-08" });
    expect(r.score).toBe(100);
  });
  it("보고가 없으면 보통", () => {
    const r = one({ report: "미보고" });
    expect(finding(r, "report_missing").severity).toBe("med");
  });
  it("순찰 시각이 회차를 벗어나면 보통", () => {
    const r = one({ kind: "순찰", in: "", out: "", patrol: "10:00", approver: "" });
    expect(codes(r)).toContain("patrol_offslot");
  });
  it("순찰 회차가 비면 지적한다", () => {
    const r = one({ kind: "순찰", in: "", out: "", patrol: "09:05", approver: "" });
    expect(finding(r, "patrol_short").severity).toBe("med");
  });
  it("순번이 겹치면 높음", () => {
    const t = parseTable(`${HEAD}
${line({ no: "K-1" })}
${line({ no: "K-1", person: "박지훈" })}`);
    const r = analyze(`${HEAD}
${line({ no: "K-1" })}
${line({ no: "K-1", person: "박지훈" })}`);
    expect(t.ok).toBe(true);
    expect(finding(r, "dup_no").severity).toBe("high");
  });
  it("출입자와 소속이 없으면 지적한다", () => {
    const r = one({ person: "", org: "" });
    expect(codes(r)).toEqual(expect.arrayContaining(["person_missing", "org_missing"]));
  });
  it("목적과 승인자가 없으면 지적한다", () => {
    const r = one({ purpose: "", approver: "" });
    expect(codes(r)).toEqual(expect.arrayContaining(["purpose_missing", "approver_missing"]));
  });
});

describe("표본 수치", () => {
  it("표본 대장은 78.2 B · 지적 15건", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.ok).toBe(true);
    expect(r.score).toBe(78.2);
    expect(r.grade).toBe("B");
    expect(r.findings.length).toBe(15);
    expect(r.stats.rows).toBe(12);
  });
  it("표본의 심각도는 높음 7 · 보통 8 · 낮음 0", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.highCount).toBe(7);
    expect(r.stats.medCount).toBe(8);
    expect(r.stats.lowCount).toBe(0);
  });
  it("표본 통계 — 업무시간 외 2 · 열쇠 미반납 2 · 순찰 빈 날 3", () => {
    const r = analyze(SAMPLE_BAD_KO);
    expect(r.stats.afterHours).toBe(2);
    expect(r.stats.keyOpen).toBe(2);
    expect(r.stats.patrolShort).toBe(3);
    expect(r.stats.zones).toBe(5);
  });
  it("갖춘 표본은 100.0 A+ · 지적 0", () => {
    const r = analyze(SAMPLE_CLEAN_KO);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
  });
  it("영문 표본도 같은 수치", () => {
    const bad = analyze(SAMPLE_BAD_EN);
    const clean = analyze(SAMPLE_CLEAN_EN);
    expect(bad.score).toBe(78.2);
    expect(bad.findings.length).toBe(15);
    expect(clean.score).toBe(100);
    expect(clean.findings.length).toBe(0);
  });
  it("여덟 신호의 배점 합은 100", () => {
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
    expect(AXES.length).toBe(8);
  });
  it("등급과 구간", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59.9)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
    expect(bandOf(69.9)).toBe("poor");
  });
  it("버전과 기준일", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-10");
  });
});

describe("내보내기", () => {
  it("CSV 머리글과 행 수", () => {
    const r = analyze(SAMPLE_BAD_KO);
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines[0]).toContain("순번");
    expect(lines[0]).toContain("판정");
    expect(lines.length).toBe(13);
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(analyze(SAMPLE_BAD_EN), "en");
    expect(csv.split("\n")[0]).toContain("Verdict");
    expect(csv.split("\n")[0]).toContain("Key no");
  });
  it("쉼표가 든 값은 따옴표로 감싼다", () => {
    const r = analyze(`${HEAD}
K-101,2026-12-08,출입,김도현,보존관리과,"점검, 보수",이서윤,09:10,11:40,제1서고,,,,,잠금,정상,없음,,,이서윤,보고,`);
    const csv = toCsv(r, "ko");
    expect(csv).toContain('"점검, 보수"');
  });
});

describe("경계", () => {
  it("값이 비어 있어도 읽는다", () => {
    const r = analyze(`${HEAD}
,,,,,,,,,,,,,,,,,,,,,`);
    expect(r.ok).toBe(false);
  });
  it("한 행만 있어도 판정한다", () => {
    const r = one({});
    expect(r.rowScore.length).toBe(1);
    expect(r.stats.avgRow).toBe(100);
  });
  it("classifyRow가 종류별 요구를 구분한다", () => {
    const t = parseTable(`${HEAD}
${line({ kind: "출입" })}
${line({ kind: "순찰", in: "", out: "", patrol: "09:00", no: "K-2" })}`);
    const a = classifyRow(t.rows[0]);
    const b = classifyRow(t.rows[1]);
    expect(a.access).toBe(true);
    expect(a.patrol).toBe(false);
    expect(b.patrol).toBe(true);
    expect(b.access).toBe(false);
  });
  it("hasText는 없음 표시를 빈 값으로 본다", () => {
    expect(hasText("없음")).toBe(false);
    expect(hasText("김도현")).toBe(true);
  });
});
