# 주요 의사결정 기록 (Decisions)

기획자(PM), 개발자(Dev), 그리고 3인의 타깃 페르소나(P1 김대리 NH 직장인, P2 이수진 IM1 대학생, P3 박부장 40대 기초 재건) 협의를 거쳐 확정한 제품·UX·콘텐츠·아키텍처 결정 사항입니다.

---

## 1. 아키텍처 & 데이터 전략

| 항목 | 결정 | 근거 |
|---|---|---|
| **프론트엔드 스택** | Vite + Vanilla JS SPA (프레임워크·서버 없음) | 경량 번들, 오프라인 즉시 실행, Android Capacitor WebView 패키징 최적화 |
| **진도·설정 저장** | `localStorage` + JSON 내보내기/가져오기 | 회원가입·서버 비용 없이 개인 학습 기록 영속화, PC↔모바일 기기 이전 지원 (P1·P2 요구) |
| **콘텐츠 분리** | `content/*.json` 9개 정적 JSON 파일 | 코드 수정 없이 콘텐츠 확장·검증 가능, ID 불변 규칙으로 SRS 기록 보존 |
| **Android 오프라인 앱** | Capacitor Android 래핑 + 네이티브 TTS/STT 플러그인 | 출퇴근 지하철 등 오프라인 환경에서도 안정적 음성 입출력 보장 (P1 요구) |

---

## 2. UX & 학습 기능 결정

1. **홈 "오늘 할 일" 대시보드 & 스트릭**
   - P1 김대리(출퇴근 20분 학습)의 요청으로 앱 실행 즉시 기한 도래 SRS 카드 수, 현재 레벨 체크리스트 진행도, 연속 학습일(streak)을 표시.
   - 7단계 레벨(`NH → IL → IM1 → IM2 → IM3 → IH → AL`) 자가 진단 선택기를 홈에 배치.
2. **Anki SM-2 간격 반복(SRS) 공통 엔진**
   - 단어(`vocab.json`)와 숙어·구동사(`idioms.json`)에 4단계 평가(다시/어려움/좋음/쉬움) SM-2 알고리즘 공통 적용, 즐겨찾기 덱 별도 제공.
3. **TTS/STT 및 미지원 브라우저 폴백**
   - Web Speech API 우선 사용, Android 네이티브 환경에서는 Capacitor TTS/SpeechRecognition 플러그인 연동.
   - iOS Safari 등 STT 미지원/불안정 환경에서는 **직접 텍스트 입력 + MediaRecorder 녹음/재생 자기평가**로 자동 폴백 (P2 요구).
4. **접근성 설정 (속도 & 글꼴 크기)**
   - P3 박부장의 피드백 반영: TTS 재생 속도 `0.6x ~ 1.2x` 조절(초기 0.8x 추천), 앱 전체 글꼴 크기 확대 옵션 제공.
5. **실전 모의고사 & 자동 피드백 채점**
   - 서베이 주제 선택 → 1번 자기소개 + 선택 주제 기반 5/10/15문항 생성 → 질문 2회 청취 제한 → 답변 시간·단어 수·필러·시제 변화(과거/미래/완료) 분석 → 예상 등급 산출 및 문항별 **IM vs AL 모범답변** 비교 제공 (P2 요구).
6. **대화 롤플레이 모듈**
   - A(상대방)는 TTS로 재생하고 사용자는 B 역할을 직접 발화. B 대사는 기본 숨김 + 힌트 토글로 말하기 인출 훈련 극대화.

---

## 3. 콘텐츠 설계 원칙

### 3.1 중·고등 기초 회화 영역 강화
- **배경**: P3 박부장(기초 재건) 및 P1 김대리(NH)처럼 OPIc 실전 문항에 바로 진입하기 전에 일상 대화의 기본 뼈대가 필요한 학습자가 많음.
- **반영 내용**:
  - `grammar.json`: 기존 25강에 **중·고등 필수 회화 문법 10강**(be동사·일반동사 부정/의문문, There is/are & 장소 전치사, 시간 전치사 for/during/since/until, 빈도부사, Wh-의문사 6종, 기본 조동사, 감각동사·4형식, to부정사/동명사, 필수 접속사, 비교급·최상급)을 추가하고, 전 문항에 `stage` 태그(`중등 기초` / `고등 필수` / `OPIc 실전`) 부여.
  - `vocab.json`: 중·고등 필수 일상 회화 어휘 45개(`topic: "중·고등 기초"`, `level: NH/IL`) 추가.
  - `patterns.json`: 교과서·일상 회화 필수 패턴 20개(`Would you mind~?`, `How about~?`, `It takes ~ to ~` 등) 추가.
  - `dialogs.json`: 길 묻기, 약국 감기약 구매, 식당 주문, 날씨·안부 인사, 주말 약속 잡기 등 기초 회화 시나리오 5개 추가(총 30개).
  - `listening.json` & `idioms.json`: `IL` 구간에 중·고등 기초 문장과 필수 구동사 집중 배치.

### 3.2 토익(TOEIC) 수준 콘텐츠 선별 반영 원칙 (AL 맞춤형)
- **원칙**: **토익 RC/LC에만 나오는 딱딱한 문어체·시험용 어휘(예: 도치 구문 `Had it not been for`, 법률·무역 전문 용어 등)는 배제하고, OPIc AL 등급(직장인 서베이, 업무·프로젝트·출장 롤플레이, 이슈·비교·설득·문제해결 답변)에 실제로 쓰이는 토익 중상급(750~900+) 실용 표현만 선별 반영**한다.
- **반영 내용**:
  - `vocab.json`: `deadline`, `priority`, `productive`, `efficient`, `collaborate`, `compromise`, `reimburse`, `clarify`, `accommodate`, `feasible` 등 직장·문제해결 실용 어휘 25개(`topic: "업무·실용(AL)"`, `level: IH/AL`) 선별 추가.
  - `idioms.json`: `in charge of`, `keep track of`, `come up with`, `figure out`, `on short notice`, `due to`, `meet a deadline`, `follow up on`, `reach a compromise`, `on behalf of` 등 AL 실용 구동사·연어 약 30개 포함.
  - `grammar.json`: 말하기 논리성과 정확도를 높이는 토익 핵심 2강 추가 — `전치사 vs 접속사 구분(despite/although, during/while, due to/because)` 및 `비제한적 관계사절(, which) & 회화형 가정법(If I had known ~)` (딱딱한 도치는 제외).
  - `opic_questions.json`: 직장인 서베이 콤보(직장 묘사·일과·프로젝트·동료 갈등), 비즈니스 출장/마감 지연 롤플레이 11·12번, AL 이슈형(재택근무 찬반, 워라밸·번아웃, AI 변화) 문항 보강.
