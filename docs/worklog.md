# 작업 로그 (Worklog)

OPIc NH→AL 학습 앱(`OPIc AL Coach`)의 기획·콘텐츠·문서화 마일스톤과 최종 콘텐츠 통계입니다.

---

## 마일스톤 히스토리

| 단계 | 일자 | 주요 산출물 | 비고 |
|---|---|---|---|
| **M1. 기획·벤치마크** | 2026-12-11 | `docs/opic-guide.md`, `docs/benchmark.md`, `docs/roles.md`, `docs/meetings/001-kickoff.md` | 9개 모듈 구조, SM-2 SRS, 3인 페르소나 정의 |
| **M2. 핵심 스키마·초기 콘텐츠** | 2026-12-11 | `docs/content-guide.md`, `curriculum.json`, `templates.json`, `grammar.json`(25), `dialogs.json`(25), `patterns.json`(111), `vocab.json`(195) | NH→AL 커리큘럼 및 기본 데이터셋 구축 |
| **M3. AL 콘텐츠 완성** | 2026-12-11 | `vocab.json`(+60 IH/AL), `opic_questions.json`(82문항 병합·확장), `idioms.json`(130), `listening.json`(120) | 롤플레이 11/12/13 세트, 15번 이슈/질문, 단계별 듣기 120문장 완성 |
| **M4. 중·고등 기초 & 토익 AL 보강** | 2026-12-11 | `grammar.json`(→37강, `stage` 태그), `vocab.json`(→325), `patterns.json`(→131), `dialogs.json`(→30), `opic_questions.json`(직장·이슈 보강) | 중·고등 필수 회화 기초 + AL 실용 토익 표현 선별 반영 |
| **M5. 의사결정·리뷰 문서화 & 검증** | 2026-12-11 | `docs/decisions.md`, `docs/meetings/002-ux-tech-review.md`, `docs/worklog.md` | 전체 9개 JSON 파싱·ID·필수 필드 검증 완료 |

---

## 최종 콘텐츠 통계 (9개 JSON 파일)

| 파일명 | 항목 수 | ID 범위 | 구성 요약 |
|---|---:|---|---|
| `content/curriculum.json` | **7** | `NH` ~ `AL` | 7단계 로드맵 + 단계별 체크리스트 |
| `content/vocab.json` | **325** | `v001` ~ `v325` | OPIc 25주제(195) + IH/AL 묘사어(60) + 중·고등 기초(45) + 업무·실용 AL(25) |
| `content/idioms.json` | **130** | `i001` ~ `i130` | 일상 구동사·감정·여행·쇼핑·직장/문제해결(AL)·논리 연결어 (`IL`~`AL`) |
| `content/patterns.json` | **131** | `p001` ~ `p131` | OPIc 핵심 구어체 패턴(111) + 중·고등 필수 회화 패턴(20) |
| `content/grammar.json` | **37** | `g01` ~ `g37` | `중등 기초` + `고등 필수` + `OPIc 실전`(AL 실용 토익 2강 포함), 한→영 드릴 포함 |
| `content/opic_questions.json` | **82** | `q001` ~ `q082` | 자기소개·콤보·롤플레이(11/12/13 세트)·직장/업무·AL 이슈·15번 질문 (IM/AL 모범답변) |
| `content/templates.json` | **9** | 9개 유형 | intro, describe, routine, past, compare, roleplay(3종), issue 답변 프레임 |
| `content/dialogs.json` | **30** | `d01` ~ `d30` | OPIc 실전 롤플레이(25) + 중·고등 일상 회화(5), 사용자 B 역할 |
| `content/listening.json` | **120** | `l001` ~ `l120` | `IL / IM1 / IM2 / IM3 / IH / AL` 각 20문장, 받아쓰기·쉐도잉용 |

- **총 학습 항목 수**: **871개** (커리큘럼 7단계 + 템플릿 9종 + 학습 데이터 855항목)
- 임시 병합 파일(`_q1.json`, `_q2.json`) 삭제 완료.
