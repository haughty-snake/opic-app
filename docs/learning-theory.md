# 적용된 영어 학습 이론 및 논문 근거 (SLA Research Basis)

**OPIc AL Coach**는 단순한 암기·기출 풀이가 아니라, 한국·일본 등 동아시아 EFL 환경과 국제 제2언어습득(SLA) 논문에서 효과가 검증된 5가지 핵심 학습론을 기능으로 직접 구현했습니다.

---

## 1. Paul Nation — Four Strands (4대 균형 학습론) & 4/3/2 유창성 기법
- **근거 문헌**:
  - Nation, I. S. P. (1989). *Improving speaking fluency.* System, 17(3), 377–384.
  - Arevart, S., & Nation, P. (1991). *Fluency improvement in a second language.* RELC Journal, 22(1), 84–94.
  - Nation, P. (2007). *The Four Strands.* Innovation in Language Learning and Teaching.
  - De Jong, N., & Perfetti, C. (2011). *Fluency training in the ESL classroom.* Language Learning.
- **이론 요약**: 균형 잡힌 언어 학습은 ① **의미 중심 입력(25%)**, ② **의미 중심 출력(25%)**, ③ **언어 집중 학습(25%)**, ④ **유창성 훈련(25%)**으로 구성되어야 합니다. 특히 **4/3/2 기법**은 같은 주제를 제한 시간을 줄여가며(4분→3분→2분) 3회 반복 말함으로써 **말하기 속도(WPM) 증가**, **망설임(um/uh) 감소**, **선언적 지식의 절차화(자동 발화)**를 이끌어냅니다.
- **앱 적용**:
  - **홈 대시보드 (`#/home`)**: `Four Strands 학습 밸런스` 트래커로 4개 영역의 균형을 실시간 시각화
  - **쉐도잉·유창성 (`#/speaking`)**: OPIc 답변 길이에 맞춰 변형한 **⚡ 4/3/2 유창성 훈련 (90초 → 60초 → 45초)** 모드 탑재 (라운드별 단어 수·WPM 상승률 자동 비교)

## 2. Shuhei Kadota & Kenji Tamai — Shadowing & Working Memory (동아시아 EFL 쉐도잉)
- **근거 문헌**:
  - Tamai, K. (1992, 1997). *Follow-up studies on shadowing in Japanese EFL.*
  - Kadota, S., & Tamai, K. (2004). *Ketteiban Eigo Shadōingu (The Definitive English Shadowing).*
  - 한국·일본 다수의 EFL 연구에서 쉐도잉이 Bottom-up 청해력과 발음·억양 유창성에 유의미한 효과가 있음이 검증됨.
- **이론 요약**: 듣고 나서 따라 말하는 지연 반복과 달리, 음성을 들으면서 실시간으로 따라 말하는 훈련은 작업기억(Baddeley 모델)의 **음운 루프(Phonological Loop)**를 강하게 자극하여 연음 해독 속도와 조음 자동화를 동시에 높입니다.
- **앱 적용**:
  - **쉐도잉·말하기 (`#/speaking`)**: 속도 조절(0.72x / 기본) TTS + 실시간 STT 채점 + `MediaRecorder` 내 목소리 비교

## 3. Stephen Krashen ($i+1$ 입력 가설) & Merrill Swain (출력 가설)
- **근거 문헌**:
  - Krashen, S. (1982). *Principles and Practice in Second Language Acquisition.*
  - Swain, M. (1985). *Communicative competence: Some roles of comprehensible input and comprehensible output.*
- **이론 요약**: 이해 가능한 입력($i+1$)만으로는 듣기는 늘어도 말하기 문법 정확도가 정체됩니다. 직접 말하거나 쓰는 **출력(Output)** 과정에서 ① 자신이 모르는 틈을 자각(**Noticing**), ② 문장 가설 검증(**Hypothesis-Testing**), ③ 언어 구조 내재화(**Metalinguistic Reflection**)가 일어납니다.
- **앱 적용**:
  - **입력($i+1$)**: `듣기·딕테이션`, `문제은행 IM/AL 모범답변`
  - **강제 출력(Pushed Output)**: `회화 패턴 내 문장 만들기`, `말하기 문법 한→영 드릴`, `대화 롤플레이`, `모의고사`

## 4. 인출 연습(Retrieval Practice) & 에빙하우스 망각곡선(SM-2)
- **근거 문헌**:
  - Roediger, H. L., & Karpicke, J. D. (2006). *Test-enhanced learning.* Psychological Science.
  - Ebbinghaus (1885) 망각곡선 & Wozniak (1987) SuperMemo SM-2 알고리즘.
- **이론 요약**: 눈으로 반복해 읽는 것보다 기억에서 **능동적으로 꺼내는 인출(Retrieval)**과 잊어버리기 직전 타이밍의 **간격반복(Spaced Repetition)**이 장기 기억 정착에 압도적으로 효과적입니다.
- **앱 적용**:
  - **단어·숙어 망각곡선 암기 (`#/cards`)**: 기억 유지율 $R = e^{-t/S}$ 계산, `🔥 망각곡선 긴급복습(70%↓)`, `4지선다`, `빈칸 타이핑`, `자동 재생 암기`
