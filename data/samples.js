/* 표본 — 가상 기관(한빛기록관)의 가상 출입·열쇠·순찰 대장입니다.
   순번·이름·시각은 표본을 위해 지어낸 값이며 실존 인물·기관과 관계가 없습니다.
   기준일은 2026-12-10입니다. 열은 아래 COLS 순서로 만듭니다. */

const COLS = [
  "no", "date", "kind", "person", "org", "purpose", "escort", "in", "out", "zone",
  "key", "issued", "returned", "patrol", "lock", "seal", "incident", "action", "done",
  "approver", "report", "note",
];

const HEAD_KO = "순번,출입일,구분,출입자,소속,목적,동행,입실,퇴실,구역,열쇠번호,수령,반납,순찰시각,잠금,봉인,이상,조치,완료일,승인자,보고,비고";
const HEAD_EN = "No,Date,Kind,Person,Unit,Purpose,Escort,In,Out,Zone,Key no,Issued,Returned,Patrol,Lock,Seal,Incident,Action,Completed,Approver,Report,Note";

const base = {
  no: "", date: "", kind: "", person: "", org: "", purpose: "", escort: "", in: "", out: "", zone: "",
  key: "", issued: "", returned: "", patrol: "", lock: "", seal: "", incident: "", action: "", done: "",
  approver: "", report: "", note: "",
};

function build(head, rows) {
  const lines = [head];
  for (const r of rows) {
    const v = { ...base, ...r };
    lines.push(COLS.map((k) => String(v[k] == null ? "" : v[k]).replace(/,/g, "·")).join(","));
  }
  return lines.join("\n") + "\n";
}

const BAD_KO = build(HEAD_KO, [
  { no: "K-101", date: "2026-12-08", kind: "출입", person: "김도현", org: "보존관리과", purpose: "서가 점검", escort: "이서윤", in: "09:10", out: "11:40", zone: "", key: "K-01", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "구역 누락" },
  { no: "K-102", date: "2026-12-08", kind: "출입", person: "박지훈", org: "외부 연구자", purpose: "고문서 열람", escort: "이서윤", in: "09:30", out: "18:30", zone: "열람실", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "미보고", note: "퇴실이 업무시간을 넘김" },
  { no: "K-103", date: "2026-12-08", kind: "열쇠", person: "정하늘", org: "보존관리과", purpose: "제2서고 개방", escort: "이서윤", in: "14:00", out: "15:20", zone: "제2서고", key: "K-07", issued: "수령", returned: "미반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "미보고", note: "열쇠를 돌려주지 않음" },
  { no: "K-104", date: "2026-12-08", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", in: "", out: "", zone: "제1서고", patrol: "09:05", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "오전 순찰 한 번뿐" },
  { no: "K-105", date: "2026-12-08", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "수장고A", patrol: "13:10", lock: "미잠금", seal: "정상", incident: "출입문 잠금 불량", action: "보수 요청", approver: "이서윤", report: "보고", note: "잠금 확인 필요" },
  { no: "K-106", date: "2026-12-09", kind: "출입", person: "최민서", org: "외부 업체", purpose: "항온항습기 점검", in: "19:20", out: "20:10", zone: "제2서고", lock: "잠금", seal: "정상", incident: "없음", approver: "", report: "미보고", note: "야간 점검" },
  { no: "K-107", date: "2026-12-09", kind: "출입", person: "", org: "", purpose: "자료 이동", in: "10:00", out: "10:40", zone: "제1서고", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "이름과 소속 누락" },
  { no: "K-108", date: "2026-12-09", kind: "출입", person: "한지우", org: "보존관리과", purpose: "", in: "11:00", out: "11:30", zone: "수장고A", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "목적 누락" },
  { no: "K-109", date: "2026-12-09", kind: "출입", person: "오세훈", org: "", purpose: "서고 정리", in: "15:00", out: "14:20", zone: "제2서고", key: "K-07", issued: "수령", returned: "미반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "퇴실이 입실보다 이름" },
  { no: "K-110", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "제2서고", patrol: "17:00", lock: "잠금", seal: "미확인", incident: "서가 습기", action: "환기 실시", done: "2026-12-09", approver: "이서윤", report: "보고", note: "봉인 미확인" },
  { no: "K-111", date: "2026-12-09", kind: "열쇠", person: "윤가람", org: "보존관리과", purpose: "보존과학실 출입", escort: "이서윤", in: "09:40", out: "10:20", zone: "보존과학실", key: "K-12", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-112", date: "2026-12-10", kind: "출입", person: "김도현", org: "보존관리과", purpose: "", escort: "이서윤", in: "09:00", out: "", zone: "제1서고", key: "K-01", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "퇴실 미기록" },
]);

const CLEAN_KO = build(HEAD_KO, [
  { no: "K-201", date: "2026-12-08", kind: "출입", person: "김도현", org: "보존관리과", purpose: "서가 점검", escort: "이서윤", in: "09:10", out: "11:40", zone: "제1서고", key: "K-01", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-202", date: "2026-12-08", kind: "출입", person: "박지훈", org: "외부 연구자", purpose: "고문서 열람", escort: "김도현", in: "09:30", out: "12:10", zone: "열람실", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "동행 입회" },
  { no: "K-203", date: "2026-12-08", kind: "열쇠", person: "정하늘", org: "보존관리과", purpose: "제2서고 개방", escort: "이서윤", in: "14:00", out: "15:20", zone: "제2서고", key: "K-07", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-204", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "제1서고", patrol: "09:00", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "1회차" },
  { no: "K-205", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "제1서고", patrol: "11:00", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "2회차" },
  { no: "K-206", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "제2서고", patrol: "13:00", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "3회차" },
  { no: "K-207", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "수장고A", patrol: "15:00", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "4회차" },
  { no: "K-208", date: "2026-12-09", kind: "순찰", person: "이서윤", org: "보존관리과", purpose: "일일 순찰", zone: "수장고A", patrol: "17:00", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "5회차" },
  { no: "K-209", date: "2026-12-10", kind: "출입", person: "최민서", org: "외부 업체", purpose: "항온항습기 점검", escort: "이서윤", in: "10:00", out: "11:00", zone: "제2서고", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-210", date: "2026-12-10", kind: "출입", person: "한지우", org: "보존관리과", purpose: "서고 정리", escort: "김도현", in: "13:00", out: "14:00", zone: "수장고A", key: "K-03", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-211", date: "2026-12-10", kind: "열쇠", person: "윤가람", org: "보존관리과", purpose: "보존과학실 출입", escort: "이서윤", in: "09:40", out: "10:20", zone: "보존과학실", key: "K-12", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
  { no: "K-212", date: "2026-12-10", kind: "출입", person: "김도현", org: "보존관리과", purpose: "서가 점검", escort: "이서윤", in: "15:00", out: "16:30", zone: "제1서고", key: "K-01", issued: "수령", returned: "반납", lock: "잠금", seal: "정상", incident: "없음", approver: "이서윤", report: "보고", note: "정상" },
]);

const BAD_EN = build(HEAD_EN, [
  { no: "K-101", date: "2026-12-08", kind: "Access", person: "Kim Do-hyeon", org: "Preservation Division", purpose: "Stack inspection", escort: "Lee Seo-yun", in: "09:10", out: "11:40", zone: "", key: "K-01", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Zone missing" },
  { no: "K-102", date: "2026-12-08", kind: "Access", person: "Park Ji-hun", org: "External researcher", purpose: "Reading old documents", escort: "Lee Seo-yun", in: "09:30", out: "18:30", zone: "Reading room", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Not reported", note: "Exit after hours" },
  { no: "K-103", date: "2026-12-08", kind: "Key", person: "Jeong Ha-neul", org: "Preservation Division", purpose: "Open Stack 2", escort: "Lee Seo-yun", in: "14:00", out: "15:20", zone: "Stack 2", key: "K-07", issued: "Issued", returned: "Not returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Not reported", note: "Key not returned" },
  { no: "K-104", date: "2026-12-08", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Stack 1", patrol: "09:05", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Only one morning round" },
  { no: "K-105", date: "2026-12-08", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Vault A", patrol: "13:10", lock: "Unlocked", seal: "Intact", incident: "Door lock fault", action: "Repair requested", approver: "Lee Seo-yun", report: "Reported", note: "Lock check needed" },
  { no: "K-106", date: "2026-12-09", kind: "Access", person: "Choi Min-seo", org: "External contractor", purpose: "HVAC inspection", in: "19:20", out: "20:10", zone: "Stack 2", lock: "Locked", seal: "Intact", incident: "None", approver: "", report: "Not reported", note: "Night inspection" },
  { no: "K-107", date: "2026-12-09", kind: "Access", person: "", org: "", purpose: "Moving materials", in: "10:00", out: "10:40", zone: "Stack 1", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Name and unit missing" },
  { no: "K-108", date: "2026-12-09", kind: "Access", person: "Han Ji-u", org: "Preservation Division", purpose: "", in: "11:00", out: "11:30", zone: "Vault A", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Purpose missing" },
  { no: "K-109", date: "2026-12-09", kind: "Access", person: "Oh Se-hun", org: "", purpose: "Stack tidy-up", in: "15:00", out: "14:20", zone: "Stack 2", key: "K-07", issued: "Issued", returned: "Not returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Exit before entry" },
  { no: "K-110", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Stack 2", patrol: "17:00", lock: "Locked", seal: "Not checked", incident: "Damp shelving", action: "Ventilated", done: "2026-12-09", approver: "Lee Seo-yun", report: "Reported", note: "Seal not checked" },
  { no: "K-111", date: "2026-12-09", kind: "Key", person: "Yun Ga-ram", org: "Preservation Division", purpose: "Preservation lab access", escort: "Lee Seo-yun", in: "09:40", out: "10:20", zone: "Preservation lab", key: "K-12", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-112", date: "2026-12-10", kind: "Access", person: "Kim Do-hyeon", org: "Preservation Division", purpose: "", escort: "Lee Seo-yun", in: "09:00", out: "", zone: "Stack 1", key: "K-01", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Exit not recorded" },
]);

const CLEAN_EN = build(HEAD_EN, [
  { no: "K-201", date: "2026-12-08", kind: "Access", person: "Kim Do-hyeon", org: "Preservation Division", purpose: "Stack inspection", escort: "Lee Seo-yun", in: "09:10", out: "11:40", zone: "Stack 1", key: "K-01", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-202", date: "2026-12-08", kind: "Access", person: "Park Ji-hun", org: "External researcher", purpose: "Reading old documents", escort: "Kim Do-hyeon", in: "09:30", out: "12:10", zone: "Reading room", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Escorted" },
  { no: "K-203", date: "2026-12-08", kind: "Key", person: "Jeong Ha-neul", org: "Preservation Division", purpose: "Open Stack 2", escort: "Lee Seo-yun", in: "14:00", out: "15:20", zone: "Stack 2", key: "K-07", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-204", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Stack 1", patrol: "09:00", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Round 1" },
  { no: "K-205", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Stack 1", patrol: "11:00", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Round 2" },
  { no: "K-206", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Stack 2", patrol: "13:00", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Round 3" },
  { no: "K-207", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Vault A", patrol: "15:00", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Round 4" },
  { no: "K-208", date: "2026-12-09", kind: "Patrol", person: "Lee Seo-yun", org: "Preservation Division", purpose: "Daily patrol", zone: "Vault A", patrol: "17:00", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Round 5" },
  { no: "K-209", date: "2026-12-10", kind: "Access", person: "Choi Min-seo", org: "External contractor", purpose: "HVAC inspection", escort: "Lee Seo-yun", in: "10:00", out: "11:00", zone: "Stack 2", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-210", date: "2026-12-10", kind: "Access", person: "Han Ji-u", org: "Preservation Division", purpose: "Stack tidy-up", escort: "Kim Do-hyeon", in: "13:00", out: "14:00", zone: "Vault A", key: "K-03", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-211", date: "2026-12-10", kind: "Key", person: "Yun Ga-ram", org: "Preservation Division", purpose: "Preservation lab access", escort: "Lee Seo-yun", in: "09:40", out: "10:20", zone: "Preservation lab", key: "K-12", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
  { no: "K-212", date: "2026-12-10", kind: "Access", person: "Kim Do-hyeon", org: "Preservation Division", purpose: "Stack inspection", escort: "Lee Seo-yun", in: "15:00", out: "16:30", zone: "Stack 1", key: "K-01", issued: "Issued", returned: "Returned", lock: "Locked", seal: "Intact", incident: "None", approver: "Lee Seo-yun", report: "Reported", note: "Normal" },
]);

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
