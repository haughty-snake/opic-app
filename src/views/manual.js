import { content } from '../lib/content.js';
import { header, chips } from '../lib/ui.js';

export default function manual(root) {
  let tab = 'features'; // features | theory | routines

  function render() {
    root.innerHTML = `
      ${header('사용 매뉴얼 & 영어 학습법 가이드', '이 앱 하나만으로 NH에서 AL까지 도달할 수 있도록 설계된 기능 설명서와 검증된 학습 이론입니다.')}
      ${chips([
        ['features', '📱 전체 기능 매뉴얼 (12개 메뉴)'],
        ['theory', '🎓 적용된 학습 논문·이론'],
        ['routines', '🗓️ 등급별 추천 루틴'],
      ], tab, 'data-tab')}

      ${tab === 'features' ? renderFeatures() : tab === 'theory' ? renderTheory() : renderRoutines()}
    `;
    root.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; render(); }));
  }

  function renderFeatures() {
    const items = [
      ['🏠 홈 (`#/home`)', '오늘의 XP, 연속 학습일(Streak), 28일 히트맵, Paul Nation의 Four Strands 4대 균형 학습 트래커, 빠른 자가 레벨 진단을 제공합니다.'],
      ['🗺️ 로드맵 (`#/roadmap`)', 'NH → IL → IM1 → IM2 → IM3 → IH → AL 7단계별 요구 역량과 실천 체크리스트를 관리합니다.'],
      ['🧠 단어·숙어 (`#/cards`)', `단어 ${content.vocab.length}개 + 숙어 ${content.idioms.length}개를 에빙하우스 망각곡선(기억률 %)과 SM-2 알고리즘으로 복습합니다. 플래시카드, 자동 재생 암기(핸즈프리), 4지선다, 빈칸 타이핑 4가지 모드를 지원합니다.`],
      ['🧩 회화 패턴 (`#/patterns`)', `중·고등 기초부터 AL 필러·스토리텔링까지 ${content.patterns.length}개 패턴을 예문과 함께 익히고, 나만의 문장을 말하거나 써서 연습합니다.`],
      ['🏗️ 말하기 문법 (`#/grammar`)', `중등 기초(12강) · 고등 필수(19강) · OPIc 실전(16강) 총 ${content.grammar.length}강의 뼈대 문법을 한→영 말하기 드릴로 체화합니다.`],
      ['🎧 듣기·받아쓰기 (`#/listening`)', `${content.listening.length}개 문장을 0.7x / 0.95x / 1.15x 속도로 듣고 받아 적으며 연음과 문장 구조를 귀에 익힙니다.`],
      ['🎙️ 쉐도잉·유창성 (`#/speaking`)', '① 원어민 음성을 듣고 바로 따라 말하는 Kadota-Tamai 쉐도잉(STT 채점 + 내 목소리 녹음 비교), ② Paul Nation의 4/3/2 유창성 훈련(90초→60초→45초 압축 발화)을 제공합니다.'],
      ['💬 대화 롤플레이 (`#/dialog`)', `${content.dialogs.length}개 실생활/직장/여행 시나리오에서 상대방(A)의 말을 TTS로 듣고 내(B) 차례를 말로 대답합니다.`],
      ['📚 문제은행·템플릿 (`#/scripts`)', `${content.questions.length}개 OPIc 기출 유형별 질문에 대해 IM vs AL 모범답변을 비교하고, 나만의 스크립트를 저장(백업 포함)할 수 있습니다.`],
      ['⏱️ 모의고사 (`#/mock`)', 'Background Survey 선택 → 5문항(미니)/15문항(실전) 진행. Eva 질문 2회 제한, 타이머, 녹음 재생, WPM·연결어·시제 다양성 자동 분석을 제공합니다.'],
      ['⚙️ 설정·백업 (`#/settings`)', 'TTS 속도/음성 설정과 앱 삭제·기기 변경 대비 백업/복구(Android Documents 자동 백업, 공유 시트 내보내기, 클립보드 복사/붙여넣기)를 제공합니다.'],
    ];
    return `
      <div class="stack">
        ${items.map(([t, d]) => `<div class="card"><h3 style="margin-bottom:6px">${t}</h3><p class="muted small" style="margin:0;line-height:1.6">${d}</p></div>`).join('')}
        <div class="card" style="border-color:rgba(34,211,238,.35)">
          <h3>💾 앱 삭제 대비 백업·복구 안내</h3>
          <p class="small muted" style="line-height:1.6;margin:0">
            이 앱은 별도 서버 없이 기기 내부(localStorage)에 학습 기록을 저장합니다.<br/>
            • <b>Android 앱</b>: 학습이 저장될 때마다 기기의 <code>Documents/OPIc-AL-Coach/opic-al-coach-auto-backup.json</code>에 자동 백업되므로, 앱을 삭제했다가 재설치해도 홈/설정의 <b>'기기 자동백업 복구'</b> 버튼으로 복원할 수 있습니다.<br/>
            • <b>웹 브라우저 / 기기 이동</b>: <b>설정 → 백업 내보내기 / 공유</b> 또는 <b>클립보드 복사</b>로 JSON을 보관해 두세요.
          </p>
        </div>
      </div>
    `;
  }

  function renderTheory() {
    const theories = [
      ['1. Paul Nation — Four Strands (4대 균형 학습) & 4/3/2 유창성 기법', 'Nation (1989, 2007), Arevart & Nation (1991)', '언어 학습은 ① 의미 입력(25%) ② 의미 출력(25%) ③ 언어 집중(25%) ④ 유창성 훈련(25%)이 균형을 이뤄야 합니다. 특히 같은 주제를 시간을 줄여가며 3회 반복 발화하는 4/3/2 기법(앱에서는 90초→60초→45초로 적용)은 WPM(말하기 속도)을 높이고 머뭇거림(um/uh)을 줄이는 데 가장 강력한 효과가 검증되었습니다.'],
      ['2. Kadota & Tamai — 쉐도잉과 작업기억(Working Memory)', 'Tamai (1992, 1997), Kadota & Tamai (2004)', '일본·한국 등 동아시아 EFL 연구에서 가장 폭넓게 검증된 기법입니다. 음성을 들으며 동시에 따라 말하면 뇌의 음운 루프(Phonological Loop)가 활성화되어 빠른 연음 해독력(청해)과 발화 자동화가 동시에 향상됩니다.'],
      ['3. Krashen 입력 가설(i+1) & Swain 출력 가설(Output Hypothesis)', 'Krashen (1982), Swain (1985)', '이해 가능한 입력(i+1)만으로는 듣기만 늘고 말하기 정확도가 오르지 않습니다. 직접 문장을 만들어 말하는 출력 과정에서 자신이 모르는 틈(Noticing)을 자각하고 문법 가설을 검증하게 됩니다.'],
      ['4. 인출 연습(Retrieval Practice) & 에빙하우스 망각곡선(SM-2)', 'Roediger & Karpicke (2006), Ebbinghaus, SuperMemo SM-2', '단순 반복 읽기보다 기억에서 능동적으로 꺼내는 인출(4지선다·빈칸 타이핑)과 망각 직전(기억률 70% 이하)의 간격반복이 장기 기억 정착에 훨씬 효과적입니다.'],
    ];
    return `<div class="stack">
      ${theories.map(([title, cite, desc]) => `
        <div class="card stack">
          <div><span class="tag cyan">${cite}</span><h2 style="margin-top:6px">${title}</h2></div>
          <p class="small muted" style="margin:0;line-height:1.65">${desc}</p>
        </div>
      `).join('')}
    </div>`;
  }

  function renderRoutines() {
    const plans = [
      ['🌱 초심자 (NH → IL) · 하루 20분', '1) 단어·숙어 10분 (플래시카드 또는 자동 재생 암기)\n2) 말하기 문법 [중등 기초] 1강 (5분)\n3) 듣기·받아쓰기 0.7x 속도 5문장 + 기본 대화 1편 (5분)'],
      ['🚀 중급자 (IM1 → IM3) · 하루 25분', '1) 망각곡선 긴급복습 + 빈칸 타이핑 (7분)\n2) 회화 패턴 3개 + 말하기 문법 [고등 필수] 1강 (8분)\n3) 문제은행에서 IM/AL 모범답변 비교 후 나만의 스크립트 작성 + 미니 모의고사 5문항 (10분)'],
      ['🏆 고급자 (IH → AL) · 하루 30분', '1) AL 어휘·숙어·토익 실용 표현 복습 (5분)\n2) 쉐도잉 + ⚡ 4/3/2 유창성 훈련(90초→60초→45초)으로 WPM 130+ 유지 (10분)\n3) 실전 모의고사(15문항) 또는 이슈/롤플레이 집중 연습 후 WPM·연결어·시제 리포트 점검 (15분)'],
    ];
    return `<div class="stack">
      ${plans.map(([t, body]) => `<div class="card"><h2>${t}</h2><p class="small" style="white-space:pre-line;line-height:1.7;margin:0">${body}</p></div>`).join('')}
    </div>`;
  }

  render();
}
