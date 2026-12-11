# OPIc AL Coach

**OPIc NH → AL** 성장을 목표로 설계한 **무서버(Offline-first) 웹앱 + Android 래핑 앱**입니다.
단순히 OPIc 시험 스크립트를 암기하는 방식에서 벗어나, **중·고등 기초 문법 뼈대 → 단어·숙어 간격반복(SRS) → 회화 패턴 → 듣기 딕테이션 → 쉐도잉(STT) → 대화 롤플레이 → 실전 모의고사(AL 토익 실용 표현 포함)**까지 하나의 앱에서 훈련할 수 있습니다.

별도의 백엔드 서버 없이 모든 학습 기록은 기기 내 `localStorage`에 저장되며, **JSON Export / Import**로 PC와 스마트폰 간 데이터를 자유롭게 백업·이동할 수 있습니다.

---

## 1. 주요 기능 및 화면 구성 (12개 메뉴)

| 메뉴 | 경로 | 핵심 기능 |
|---|---|---|
| **홈** | `#/home` | 현재→목표 등급, 오늘 XP, Streak, 28일 히트맵, Paul Nation Four Strands 4대 균형 학습 트래커, 레벨 진단 |
| **로드맵** | `#/roadmap` | NH → IL → IM1 → IM2 → IM3 → IH → AL 7단계 목표, 집중 영역, 체크리스트 |
| **매뉴얼·학습법** | `#/manual` | 전체 12개 기능 상세 사용법, 적용된 SLA 논문·이론, 등급별 추천 루틴, 백업·복구 가이드 |
| **단어·숙어** | `#/cards` | 에빙하우스 망각곡선 기억률(%) + SM-2 긴급복습, 4가지 암기 모드(플래시카드·자동 재생 암기·4지선다·빈칸 타이핑), 검색 |
| **회화 패턴** | `#/patterns` | 246개 말하기 블록, 패턴별 예문 듣기, 내 문장 직접 말하기(STT)/작성 |
| **말하기 문법** | `#/grammar` | 중등 기초·고등 필수·OPIc 실전 47강, 한→영 말하기/입력 드릴 및 정확도 채점 |
| **듣기·받아쓰기** | `#/listening` | 0.7x / 0.95x / 1.15x 속도 조절 TTS 딕테이션, 단어 단위 오답 밑줄 비교 |
| **쉐도잉·4/3/2** | `#/speaking` | Kadota-Tamai 쉐도잉(STT 채점 + 녹음 비교) & Paul Nation 4/3/2 유창성 훈련(90초→60초→45초) |
| **대화 롤플레이** | `#/dialog` | 중·고등 일상 기본 회화부터 OPIc 실전까지 45개 2인 대화 (A: TTS / B: STT·입력) |
| **문제은행·템플릿** | `#/scripts` | 152개 OPIc 문항(IM vs AL 비교 + 나만의 스크립트 메모) + 9종 유형별 답변 프레임 |
| **모의고사** | `#/mock` | Background Survey 선택 → 5문항(미니)/15문항(실전), Eva 2회 제한 재생, WPM·연결어·시제 분석 |
| **설정·백업** | `#/settings` | 현재/목표 레벨, TTS 속도·음성, 앱 삭제 대비 백업·공유·클립보드 복사·자동 백업 복구 |

> 모바일(`<= 860px`)에서는 하단 탭바 5개(`홈`, `단어`, `듣기`, `모의고사`, `☰ 전체`)를 제공하며, `☰ 전체` 드로어에서 11개 모든 메뉴로 바로 이동할 수 있습니다.

---

## 2. 학습 콘텐츠 현황 (총 2,141개 항목)

모든 기준정보는 `content/*.json`에 구조화되어 있으며, 빌드 시 번들에 포함되어 오프라인에서도 동작합니다.

| 콘텐츠 파일 | 총 개수 | 등급 / 단계별 세부 분류 |
|---|---:|---|
| **`vocab.json`** (단어) | **1,025개** | `NH` 143 · `IL` 229 · `IM` 227 · `IH` 221 · `AL` 205 *(중·고등 기초 및 AL 토익 실용 어휘 포함)* |
| **`idioms.json`** (숙어·구동사) | **310개** | `IL` 55 · `IM1` 26 · `IM2` 55 · `IM3` 37 · `IH` 67 · `AL` 70 |
| **`patterns.json`** (회화 패턴) | **246개** | `NH` 19 · `IL` 50 · `IM` 73 · `IH` 55 · `AL` 49 |
| **`grammar.json`** (말하기 문법) | **47강** | **단계별**: `중등 기초` 12강 · `고등 필수` 19강 · `OPIc 실전` 16강 (`NH` 7 · `IL` 9 · `IM1~3` 20 · `IH` 7 · `AL` 4) |
| **`listening.json`** (듣기·딕테이션) | **300문장** | `NH` 25 · `IL` 45 · `IM1` 46 · `IM2` 46 · `IM3` 46 · `IH` 46 · `AL` 46 |
| **`opic_questions.json`** (OPIc 문항) | **152문항** | **등급별**: `IM` 56 · `IH` 41 · `AL` 55<br>**유형별**: `intro` 2 · `describe` 27 · `routine` 27 · `past` 29 · `compare` 15 · `roleplay` 32 · `issue` 20 |
| **`dialogs.json`** (대화 시나리오) | **45개** | `NH` 6 · `IL` 9 · `IM` 12 · `IH` 11 · `AL` 7 |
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
- [벤치마킹 분석 (Duolingo, Anki, Speak, ELSA, Cake, OPIc 강의, 라이선스 검토)](docs/benchmark.md)
- [적용된 영어 학습 이론 및 논문 근거 (SLA Research Basis)](docs/learning-theory.md)
- [OPIc 등급 및 공략 가이드 (NH→AL)](docs/opic-guide.md)
- [주요 의사결정 로그](docs/decisions.md)
- [화면 이동 및 상태 다이어그램](docs/navigation-state-diagram.md)
- [고객 페르소나별(초심자/중급자/고급자) 기능 검토 회의록](docs/meetings/003-customer-ux-review.md)
- [작업 이력 (Worklog)](docs/worklog.md)
- [기준정보 JSON 스키마 가이드](docs/content-guide.md)
