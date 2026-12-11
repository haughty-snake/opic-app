# OPIc AL Coach

**OPIc NH → AL** 성장을 목표로 설계한 **무서버(Offline-first) 웹앱 + Android 래핑 앱**입니다.
단순히 OPIc 시험 스크립트를 암기하는 방식에서 벗어나, **중·고등 기초 문법 뼈대 → 단어·숙어 간격반복(SRS) → 회화 패턴 → 듣기 딕테이션 → 쉐도잉(STT) → 대화 롤플레이 → 실전 모의고사(AL 토익 실용 표현 포함)**까지 하나의 앱에서 훈련할 수 있습니다.

별도의 백엔드 서버 없이 모든 학습 기록은 기기 내 `localStorage`에 저장되며, **JSON Export / Import**로 PC와 스마트폰 간 데이터를 자유롭게 백업·이동할 수 있습니다.

---

## 1. 주요 기능 및 화면 구성 (11개 메뉴)

| 메뉴 | 경로 | 핵심 기능 |
|---|---|---|
| **홈** | `#/home` | 현재→목표 등급, 오늘 XP, 연속 학습일(Streak), 28일 히트맵, 빠른 자가 레벨 진단 |
| **로드맵** | `#/roadmap` | NH → IL → IM1 → IM2 → IM3 → IH → AL 7단계 목표, 집중 영역, 체크리스트 |
| **단어·숙어** | `#/cards` | Anki SM-2 간격반복(다시/어려움/알맞음/쉬움), 즐겨찾기, 주제 필터, TTS 발음 |
| **회화 패턴** | `#/patterns` | 131개 말하기 블록, 패턴별 예문 듣기, 내 문장 직접 말하기(STT)/작성 |
| **말하기 문법** | `#/grammar` | 중등 기초·고등 필수·OPIc 실전 37강, 한→영 말하기/입력 드릴 및 정확도 채점 |
| **듣기·받아쓰기** | `#/listening` | 0.7x / 0.95x / 1.15x 속도 조절 TTS 딕테이션, 단어 단위 오답 밑줄 비교 |
| **쉐도잉·말하기** | `#/speaking` | 원어민 음성 따라 말하기, STT 실시간 채점, 미지원 환경 녹음(`MediaRecorder`) 대체 |
| **대화 롤플레이** | `#/dialog` | 중·고등 일상 기본 회화부터 OPIc 실전까지 30개 2인 대화 (A: TTS / B: STT·입력) |
| **문제은행·템플릿** | `#/scripts` | 82개 OPIc 문항(IM vs AL 모범답변 나란히 비교) + 9종 유형별 답변 프레임·필러 |
| **모의고사** | `#/mock` | Background Survey 선택 → 5문항(미니)/15문항(실전), Eva 2회 제한 재생, WPM·연결어·시제 분석 |
| **설정·백업** | `#/settings` | 현재/목표 레벨, TTS 속도·음성, 자동 재생, JSON Export/Import, 초기화 |

> 모바일(`<= 860px`)에서는 하단 탭바 5개(`홈`, `단어`, `듣기`, `모의고사`, `☰ 전체`)를 제공하며, `☰ 전체` 드로어에서 11개 모든 메뉴로 바로 이동할 수 있습니다.

---

## 2. 학습 콘텐츠 현황 (총 871개 항목)

모든 기준정보는 `content/*.json`에 구조화되어 있으며, 빌드 시 번들에 포함되어 오프라인에서도 동작합니다.

| 콘텐츠 파일 | 총 개수 | 등급 / 단계별 세부 분류 |
|---|---:|---|
| **`vocab.json`** (단어) | **325개** | `NH` 23 · `IL` 89 · `IM` 67 · `IH` 81 · `AL` 65<br>*(특수 주제: `중·고등 기초` 45개, `업무·실용(AL 토익)` 25개 포함)* |
| **`idioms.json`** (숙어·구동사) | **130개** | `IL` 25 · `IM1` 16 · `IM2` 17 · `IM3` 16 · `IH` 29 · `AL` 27<br>*(일상 구동사·감정·여행·직장/문제해결 토익 AL 실용 약 30개 포함)* |
| **`patterns.json`** (회화 패턴) | **131개** | `NH(중·고등 기초)` 9 · `IL` 38 · `IM` 40 · `IH` 27 · `AL` 17 |
| **`grammar.json`** (말하기 문법) | **37강** | **단계별**: `중등 기초` 12강 · `고등 필수` 16강 · `OPIc 실전` 9강<br>**등급별**: `NH` 7 · `IL` 9 · `IM1` 6 · `IM2` 5 · `IM3` 3 · `IH` 4 · `AL` 3 |
| **`listening.json`** (듣기·딕테이션) | **120문장** | `IL` 20 · `IM1` 20 · `IM2` 20 · `IM3` 20 · `IH` 20 · `AL` 20 |
| **`opic_questions.json`** (OPIc 문항) | **82문항** | **등급별**: `IM` 23 · `IH` 23 · `AL` 36<br>**유형별**: `intro` 2 · `describe` 12 · `routine` 12 · `past` 14 · `compare` 8 · `roleplay` 23 · `issue` 11 |
| **`dialogs.json`** (대화 시나리오) | **30개** | `NH` 3 · `IL` 6 · `IM` 8 · `IH` 8 · `AL` 5 *(중·고등 기본 회화 9개 포함)* |
| **`templates.json`** (답변 프레임) | **9종** | `intro`, `describe`, `routine`, `past`, `compare`, `roleplay`, `roleplay_problem`, `roleplay_experience`, `issue` |
| **`curriculum.json`** (로드맵) | **7단계** | `NH`, `IL`, `IM1`, `IM2`, `IM3`, `IH`, `AL` |

---

## 3. 기술 스택 및 음성(TTS/STT) 우선순위

- **프론트엔드**: Vite + Vanilla JS (Hash SPA) + Vanilla CSS (Dark Glassmorphism, 반응형)
- **오프라인 / PWA**: `public/manifest.webmanifest` + `public/sw.js`
- **안드로이드 래핑**: Capacitor 6 (`com.opic.alcoach`)
- **TTS (음성 합성)**:
  1. Android 기기 내장 TTS (`@capacitor-community/text-to-speech`)
  2. 웹 브라우저 `window.speechSynthesis`
- **STT (음성 인식)**:
  1. Android 기기 내장 음성 인식 (`@capacitor-community/speech-recognition`)
  2. 웹 브라우저 `SpeechRecognition` / `webkitSpeechRecognition` (Chrome/Edge)
  3. 미지원 환경 자동 폴백: `MediaRecorder` 녹음 재생 + 텍스트 입력/자가평가
- **테스트**: Vitest (`tests/core.test.js` — SRS, 텍스트 비교/발화 분석, 저장소 Export/Import/마이그레이션, 9개 JSON 스키마 무결성)

---

## 4. 프로젝트 구조

```text
opic/
├─ content/                 # 학습 기준정보 JSON 9종 (총 871개 항목)
├─ docs/                    # 기획·역할·벤치마킹·상태다이어그램·회의록
│  ├─ meetings/             # 001-kickoff, 002-ux-tech-review, 003-customer-ux-review
│  ├─ navigation-state-diagram.md
│  ├─ benchmark.md / opic-guide.md / roles.md / decisions.md / worklog.md
│  ├─ content-guide.md / android-build.md
├─ public/                  # icon.svg, manifest.webmanifest, sw.js
├─ scripts/                 # install-android-sdk.ps1 (Android SDK 무설치 자동 스크립트)
├─ src/
│  ├─ lib/                  # store.js, srs.js, speech.js, text.js, content.js, ui.js
│  ├─ views/                # 11개 화면 모듈
│  ├─ main.js / styles.css
├─ tests/core.test.js       # 단위 테스트 (Vitest)
└─ android/                 # Capacitor Android 프로젝트
```

---

## 5. 실행, 테스트 및 Android APK 빌드

### 웹 실행 및 테스트
```bash
npm install
npm run dev      # 로컬 개발 서버 (PC / 모바일 동일 네트워크 접속 가능)
npm test         # 단위 테스트 실행 (vitest)
npm run build    # 프로덕션 빌드 (dist/)
```

### Android APK 빌드
자세한 안내는 [docs/android-build.md](docs/android-build.md)를 참고하세요.
```powershell
npm run android:sync   # dist/ 빌드 후 android/ 프로젝트 동기화
npm run android:build  # Debug APK 생성 (android/app/build/outputs/apk/debug/app-debug.apk)
```

---

## 6. 문서 목록
- [역할자 정의 (기획/개발/페르소나)](docs/roles.md)
- [벤치마킹 분석 (Duolingo, Anki, Speak, ELSA, Cake, OPIc 강의)](docs/benchmark.md)
- [OPIc 등급 및 공략 가이드 (NH→AL)](docs/opic-guide.md)
- [주요 의사결정 로그](docs/decisions.md)
- [화면 이동 및 상태 다이어그램](docs/navigation-state-diagram.md)
- [고객 페르소나별(초심자/중급자/고급자) 기능 검토 회의록](docs/meetings/003-customer-ux-review.md)
- [작업 이력 (Worklog)](docs/worklog.md)
- [기준정보 JSON 스키마 가이드](docs/content-guide.md)
