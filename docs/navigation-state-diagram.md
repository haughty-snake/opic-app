# 화면 이동 및 상태 다이어그램 (Navigation & State Diagram)

`src/main.js`의 해시 라우터(`location.hash`)와 11개 뷰의 내부 상태 전이, 그리고 화면 전환 시 리소스 정리(`cleanup`, `stopSpeaking`) 흐름을 검토한 문서입니다.

## 1. 전역 앱 네비게이션 상태 다이어그램

- **PC (861px 이상)**: 좌측 `sidebar`에서 11개 모든 메뉴로 직접 이동 가능
- **모바일 (860px 이하)**: 하단 `tabbar` 5개(`홈`, `단어·숙어`, `듣기`, `모의고사`, `전체`) + `전체` 드로어(`#mobile-drawer`)를 통해 11개 모든 메뉴로 1~2탭 내 직접 이동 가능
- **예외 처리**: 알 수 없는 해시(`#/unknown`) 접근 시 `ROUTES[0]`(`#/home`)으로 폴백

```mermaid
stateDiagram-v2
    [*] --> AppInit: index.html 로드
    AppInit --> Home: 기본 해시(#/home 또는 미지정)
    AppInit --> AnyRoute: 유효한 해시(#/roadmap .. #/settings)

    state "전역 네비게이션 (PC Sidebar / Mobile Tabbar + 전체 드로어)" as Nav {
        Home: 🏠 홈 (#/home)
        Roadmap: 🗺️ 로드맵 (#/roadmap)
        Cards: 🧠 단어·숙어 SRS (#/cards)
        Patterns: 🧩 회화 패턴 (#/patterns)
        Grammar: 🏗️ 말하기 문법 (#/grammar)
        Listening: 🎧 듣기·받아쓰기 (#/listening)
        Speaking: 🎙️ 쉐도잉·말하기 (#/speaking)
        Dialog: 💬 대화 롤플레이 (#/dialog)
        Scripts: 📚 문제은행·템플릿 (#/scripts)
        Mock: ⏱️ 모의고사 (#/mock)
        Settings: ⚙️ 설정·백업 (#/settings)
    }

    Nav --> RouteCleanup: hashchange 발생
    RouteCleanup --> Nav: cleanup() 실행 + stopSpeaking() + 드로어 닫기 + scrollTo(0,0)
```

## 2. 주요 기능별 내부 화면 상태 다이어그램

### 2.1 단어·숙어 SRS (`#/cards`)
```mermaid
stateDiagram-v2
    [*] --> StudyQueue: buildQueue(due 우선 + 신규 15개)
    StudyQueue --> CardFront: 카드 앞면(영단어/숙어)
    CardFront --> CardBack: 카드 클릭 (뒤집기)
    CardBack --> StudyQueue: 등급 선택(다시/어려움/알맞음/쉬움)
    note right of StudyQueue: '다시(0)' 선택 시 현재 세션 큐 끝에 재삽입
    StudyQueue --> SessionComplete: 큐 소진
    SessionComplete --> StudyQueue: 새 카드 더 불러오기
    StudyQueue --> BrowseList: '전체 목록' 탭 클릭
    BrowseList --> StudyQueue: '암기 세션' 탭 클릭
```

### 2.2 말하기 문법 뼈대 (`#/grammar`)
```mermaid
stateDiagram-v2
    [*] --> LessonGrid: stage 필터(전체 / 중등 기초 / 고등 필수 / OPIc 실전)
    LessonGrid --> LessonDrill: 레슨 카드 클릭 (curId 설정)
    LessonDrill --> DrillCheck: 입력 또는 STT 말하기 후 채점
    DrillCheck --> LessonDrill: 다음 문장
    DrillCheck --> LessonGrid: 마지막 문장 완료 (best 점수 저장, +25 XP)
    LessonDrill --> LessonGrid: '← 전체 레슨' 클릭 (rec.stop())
```

### 2.3 대화 롤플레이 (`#/dialog`)
```mermaid
stateDiagram-v2
    [*] --> DialogList: 레벨 필터(전체 / 중·고등 기본 / 중·고급 실전)
    DialogList --> TurnA: 시나리오 선택
    TurnA --> TurnB: 상대방(A) 대사 출력 및 TTS 자동 재생
    TurnB --> TurnA: 사용자(B) 말하기(STT)/입력/예시 넘어가기
    TurnB --> DialogDone: 마지막 턴 완료
    DialogDone --> DialogList: '저장하고 목록으로' (+25 XP)
    TurnB --> DialogList: '← 대화 목록' 클릭 (rec.stop())
```

### 2.4 OPIc 실전 모의고사 (`#/mock`)
```mermaid
stateDiagram-v2
    [*] --> Setup: 분량(5문항/15문항) + Background Survey 주제 선택
    Setup --> ExamQuestion: '모의고사 시작하기'
    state ExamQuestion {
        [*] --> EvaPlay: Eva 질문 TTS (최대 2회 제한)
        EvaPlay --> Recording: '답변 시작' (타이머 + MediaRecorder + STT)
        Recording --> Recorded: '답변 완료' (오디오 Blob URL 생성)
        Recorded --> Recording: '다시 녹음'
    }
    ExamQuestion --> ExamQuestion: '다음 문제' (idx < total)
    ExamQuestion --> Report: 마지막 문제 완료 (WPM/연결어/시제 분석 + 저장)
    ExamQuestion --> Setup: '중단' 클릭 (타이머·TTS·STT·마이크 정지)
    Report --> Setup: '새 모의고사 시작'
    Report --> Home: '홈으로'
```

## 3. 메뉴·화면 이동 및 리소스 정리 검증 결과

| 점검 항목 | 결과 | 비고 |
|---|---|---|
| 모바일 환경에서 11개 전체 메뉴 접근 | ✅ 통과 (보완 완료) | 하단 탭바에 `☰ 전체` 드로어 추가하여 모든 화면에서 2탭 내 이동 가능 |
| 화면 이동 시 TTS 음성 겹침 방지 | ✅ 통과 | `main.js`의 `route()` 진입 시마다 `stopSpeaking()` 호출 |
| 화면 이동 시 마이크/STT/타이머 누수 방지 | ✅ 통과 (보완 완료) | `speaking.js`, `mock.js`의 `cleanup`에서 `rec.stop()` 및 `audioRec.stop()` 모두 정리 |
| 서브 화면 뒤로가기 / 막다른 화면(Dead-end) 여부 | ✅ 없음 | `grammar`, `dialog`, `mock` 모두 상단 뒤로가기/중단 버튼 및 완료 후 복귀 버튼 제공 |
| 잘못된 해시(`#/invalid`) 처리 | ✅ 통과 | `ROUTES[0]` (`#/home`)으로 안전하게 폴백 |
