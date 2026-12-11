# OPIc AL Coach

OPIc **NH → AL** 성장을 목표로 만든 **무서버(Offline-first) 웹앱 + Android 래핑 앱**입니다.
단순히 시험 스크립트를 외우는 것을 넘어, **문장 뼈대(말하기 문법) + 단어·숙어 간격반복(SRS) + 회화 패턴 + 듣기 딕테이션 + 쉐도잉(STT) + 대화 롤플레이 + 실전 모의고사**를 한 앱에서 훈련할 수 있습니다.

## 주요 기능
- **대시보드 & 자가 레벨 진단**: NH~AL 현재 단계 설정, 연속 학습(Streak), 28일 히트맵, XP
- **NH→AL 로드맵**: 등급별 목표·집중 영역·체크리스트
- **단어·숙어 간격반복(SRS)**: Anki SM-2 알고리즘(다시/어려움/알맞음/쉬움), 즐겨찾기, TTS 발음
- **회화 패턴**: 110+ 말하기 블록, 내 문장 직접 말하기/쓰기
- **말하기 문법 뼈대**: 25강 핵심 구조 + 한→영 스피킹 드릴
- **듣기·받아쓰기(딕테이션)**: 속도 조절(0.7x / 0.95x / 1.15x) TTS + 단어별 오답 비교
- **쉐도잉·따라말하기**: STT 정확도 채점 + 녹음 후 내 목소리 다시 듣기
- **대화 롤플레이**: 25개 실생활 시나리오 (상대방 TTS + 내 대답 STT)
- **문제은행 & 템플릿**: 80+ OPIc 기출 유형(묘사/루틴/과거/비교/롤플레이/이슈), IM vs AL 모범답변 비교
- **OPIc 모의고사**: Background Survey 선택 → 5문항(미니) / 15문항(실전), Eva 질문 2회 재생, 타이머, WPM·연결어·시제 변화 분석
- **로컬 저장 + Export / Import**: 별도 서버 없이 `localStorage`에 저장, JSON 파일로 PC↔모바일 백업/복원

## 실행 방법
```bash
npm install
npm run dev      # 웹 개발 서버 (PC/모바일 브라우저)
npm test         # 단위 테스트 (vitest)
npm run build    # 프로덕션 웹 빌드 (dist/)
```

## 안드로이드 앱 빌드
자세한 내용은 [docs/android-build.md](docs/android-build.md)를 참고하세요.
```bash
npm run android:sync   # dist/ 빌드 후 android/ 프로젝트 동기화
npm run android:build  # Debug APK 생성 (android/app/build/outputs/apk/debug/app-debug.apk)
```

## 문서 & 기준정보
- `docs/roles.md` — 기획자·개발자·고객 페르소나 3명 정의
- `docs/meetings/` — 역할자 간 기획·설계 회의록
- `docs/benchmark.md` — Duolingo, Anki, Speak, ELSA, Cake, OPIc 강의 벤치마킹
- `docs/opic-guide.md` — OPIc 시험 구조 및 NH→AL 전략
- `docs/decisions.md` — 주요 기획·기술 의사결정 로그
- `docs/worklog.md` — 작업 이력 및 콘텐츠 현황
- `docs/content-guide.md` — `content/*.json` 기준정보 스키마 가이드
