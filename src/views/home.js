import { getState, update, streak, today } from '../lib/store.js';
import { needsBackupReminder, backupToDevice, hasDeviceAutoBackup, restoreFromDeviceAutoBackup } from '../lib/backup.js';
import { content, LEVELS, levelIndex } from '../lib/content.js';
import { isDue, isLearned } from '../lib/srs.js';
import { $, esc, header, toast } from '../lib/ui.js';

export default function home(root) {
  const s = getState();
  const cards = [...content.vocab, ...content.idioms];
  const due = cards.filter((c) => s.srs[c.id] && isDue(s.srs[c.id])).length;
  const learned = cards.filter((c) => isLearned(s.srs[c.id])).length;
  const todayXP = s.activity[today()] || 0;
  const st = streak(s.activity);

  const curLevel = content.curriculum.find((l) => l.id === s.profile.level) || content.curriculum[0];
  const checks = curLevel?.checklist || [];
  const doneChecks = checks.filter((c) => s.checklist[c.id]).length;
  const lvlPct = checks.length ? Math.round((doneChecks / checks.length) * 100) : 0;

  // Paul Nation's Four Strands balance (Input / Output / Form / Fluency)
  const strInput = Object.keys(s.listening).length;
  const strOutput = s.mocks.length * 5 + Object.keys(s.dialogs).length * 2 + Object.keys(s.myScripts || {}).length;
  const strForm = Object.keys(s.srs).length + Object.keys(s.grammar).length * 5;
  const strFluency = Object.keys(s.speaking).length;
  const strMax = Math.max(strInput, strOutput, strForm, strFluency, 1);

  // 28-day heatmap
  const cells = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const xp = s.activity[today(d)] || 0;
    const cls = xp >= 100 ? 'l3' : xp >= 40 ? 'l2' : xp > 0 ? 'l1' : '';
    cells.push(`<i class="${cls}" title="${today(d)}: ${xp} XP"></i>`);
  }

  root.innerHTML = `
    <section class="hero">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div>
          <span class="tag">${esc(s.profile.level)} → ${esc(s.profile.target)}</span>
          <span class="tag cyan">오늘 ${todayXP} XP</span>
          <h1 style="margin-top:8px">오늘도 입이 트이는 영어 🎙️</h1>
          <p class="muted" style="margin:0">하루 15분, 듣기·말하기·뼈대 문장으로 NH에서 AL까지.</p>
        </div>
        <div class="ring" style="--v:${lvlPct}"><span>${lvlPct}%</span></div>
      </div>
      <div class="stats">
        <div class="stat"><b>🔥 ${st}일</b><span>연속 학습</span></div>
        <div class="stat"><b>🧠 ${due}장</b><span>복습 대기</span></div>
        <div class="stat"><b>✅ ${learned}개</b><span>완전 암기</span></div>
        <div class="stat"><b>⏱️ ${s.mocks.length}회</b><span>모의고사</span></div>
      </div>
      <div class="row" style="margin-top:16px">
        <a href="#/cards" class="btn primary lg">오늘의 복습 시작 ➜</a>
        <a href="#/mock" class="btn lg">실전 모의고사</a>
        <button id="diag-btn" class="btn ghost">레벨 진단</button>
      </div>
    </section>

    ${needsBackupReminder() ? `
      <div class="card row" style="justify-content:space-between;margin-bottom:16px;border-color:rgba(251,191,36,.45)">
        <div><b>💾 앱 삭제·기기 변경 대비 백업</b><div class="small muted">최근 7일 이상 백업하지 않았습니다. JSON 파일로 안전하게 보관하세요.</div></div>
        <button id="quick-backup" class="btn primary small">지금 백업</button>
      </div>
    ` : ''}
    <div id="reinstall-restore" class="card row" style="display:none;justify-content:space-between;margin-bottom:16px;border-color:rgba(52,211,153,.5)">
      <div><b>🔄 이전 학습 기록이 기기에서 발견되었습니다</b><div class="small muted">앱 재설치 전 Documents에 자동 백업된 기록을 바로 복구할 수 있습니다.</div></div>
      <button id="quick-restore" class="btn primary small">복구하기</button>
    </div>

    <div id="diag-box" class="card stack" style="display:none;margin-bottom:20px">
      <h2>🎯 빠른 자가 레벨 진단</h2>
      <p class="muted small">현재 내 말하기 상태에 가장 가까운 항목을 고르세요.</p>
      <div class="stack">
        ${[
          ['NH', 'NH (Novice High) — 단어·짧은 구 위주, 문장 연결이 어렵고 자주 멈춤'],
          ['IL', 'IL (Intermediate Low) — 간단한 현재형 문장 가능, 과거 시제·긴 답변은 부담'],
          ['IM1', 'IM1 — 익숙한 주제는 4~5문장 말하지만 시제/표현이 단조로움'],
          ['IM2', 'IM2 — 일상 주제는 문단처럼 말함, 돌발·롤플레이에서 막힘'],
          ['IM3', 'IM3 — 꽤 자연스럽게 말하지만 고급 어휘·감정 묘사·이슈 답변이 부족'],
          ['IH', 'IH — 콤보·롤플레이를 유창하게 소화, AL의 자연스러운 뉘앙스와 스토리텔링 필요'],
          ['AL', 'AL — 다양한 시제·구어체·논리적 전개 유지 및 실전 감각 관리'],
        ].map(([lv, desc]) => `<button class="btn" style="justify-content:flex-start;text-align:left" data-setlv="${lv}"><span class="tag">${lv}</span> ${desc}</button>`).join('')}
      </div>
    </div>

    ${header('학습 모듈', '기초 체력부터 실전 OPIc까지 순서대로 또는 필요한 부분만 골라 연습하세요.')}
    <div class="grid">
      <a class="card link" href="#/roadmap"><div class="emoji">🗺️</div><h3>NH→AL 로드맵</h3><p class="muted small">현재 단계(${esc(s.profile.level)}) 체크리스트 ${doneChecks}/${checks.length}</p><div class="bar"><i style="width:${lvlPct}%"></i></div></a>
      <a class="card link" href="#/cards"><div class="emoji">🧠</div><h3>단어·숙어 SRS</h3><p class="muted small">단어 ${content.vocab.length} + 숙어 ${content.idioms.length} · 간격반복</p></a>
      <a class="card link" href="#/patterns"><div class="emoji">🧩</div><h3>회화 패턴</h3><p class="muted small">${content.patterns.length}개 말하기 블록 · 내 문장 만들기</p></a>
      <a class="card link" href="#/grammar"><div class="emoji">🏗️</div><h3>말하기 문법 뼈대</h3><p class="muted small">${content.grammar.length}강 · 중·고등 기초부터 시제·가정법까지</p></a>
      <a class="card link" href="#/listening"><div class="emoji">🎧</div><h3>듣기·받아쓰기</h3><p class="muted small">${content.listening.length}문장 · 속도조절 TTS 딕테이션</p></a>
      <a class="card link" href="#/speaking"><div class="emoji">🎙️</div><h3>쉐도잉·따라말하기</h3><p class="muted small">STT 정확도 채점 + 발음 피드백</p></a>
      <a class="card link" href="#/dialog"><div class="emoji">💬</div><h3>대화 롤플레이</h3><p class="muted small">${content.dialogs.length}개 실생활 시나리오 · TTS/STT 대화</p></a>
      <a class="card link" href="#/scripts"><div class="emoji">📚</div><h3>문제은행·템플릿</h3><p class="muted small">${content.questions.length}문항 · IM/AL 모범답변 비교</p></a>
      <a class="card link" href="#/mock"><div class="emoji">⏱️</div><h3>OPIc 모의고사</h3><p class="muted small">서베이 → 15문항(또는 5문항 미니) + 분석</p></a>
    </div>

    <div class="card" style="margin-top:20px">
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <h3 style="margin:0">Paul Nation Four Strands (4대 균형 학습)</h3>
        <a href="#/manual" class="small">📖 학습법·매뉴얼</a>
      </div>
      <div class="grid two" style="gap:10px;margin-bottom:16px">
        ${[
          ['🎧 의미 입력 (듣기)', strInput],
          ['💬 의미 출력 (모의고사·대화·스크립트)', strOutput],
          ['🧠 언어 집중 (단어·문법)', strForm],
          ['⚡ 유창성 (쉐도잉·4/3/2)', strFluency],
        ].map(([label, val]) => `<div><div class="row small" style="justify-content:space-between"><span>${label}</span><b>${val}</b></div><div class="bar"><i style="width:${Math.round((val / strMax) * 100)}%"></i></div></div>`).join('')}
      </div>
      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <h3 style="margin:0">최근 28일 학습 기록</h3>
        <span class="muted small">레벨 진행도 ${levelIndex(s.profile.level) + 1} / ${LEVELS.length}</span>
      </div>
      <div class="heat">${cells.join('')}</div>
    </div>
  `;

  $('#diag-btn', root).onclick = () => {
    const box = $('#diag-box', root);
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  };
  if ($('#quick-backup', root)) {
    $('#quick-backup', root).onclick = async () => {
      try { await backupToDevice({ share: true }); toast('백업을 완료했습니다!'); home(root); }
      catch (e) { toast(e.message || '백업 오류'); }
    };
  }
  const totalXP = Object.values(s.activity || {}).reduce((a, b) => a + b, 0);
  if (totalXP === 0) {
    hasDeviceAutoBackup().then((ok) => {
      const box = $('#reinstall-restore', root);
      if (ok && box) {
        box.style.display = 'flex';
        $('#quick-restore', root).onclick = async () => {
          try { await restoreFromDeviceAutoBackup(); toast('이전 학습 기록을 복구했습니다!'); home(root); }
          catch (e) { toast(e.message); }
        };
      }
    });
  }
  root.querySelectorAll('[data-setlv]').forEach((b) => {
    b.onclick = () => {
      const lv = b.dataset.setlv;
      update((st) => { st.profile.level = lv; });
      toast(`현재 레벨이 ${lv}로 설정되었습니다!`);
      home(root);
    };
  });
}
