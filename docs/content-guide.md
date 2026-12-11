# 콘텐츠 가이드

모든 콘텐츠는 `content/*.json`(UTF-8).

## 레벨 값(파일별)
| 파일 | 허용 level |
|---|---|
| curriculum (levels[].id) | `NH, IL, IM1, IM2, IM3, IH, AL` |
| vocab / idioms / patterns / listening | `IL, IM, IH, AL` |
| grammar | `NH, IL, IM1, IM2, IM3, IH, AL` (NH..AL) |
| opic_questions | `IM, IH, AL` |
| dialogs | `IL, IM, IH, AL` |

## curriculum.json
```json
{ "levels": [ { "id": "NH", "name": "Novice High", "desc": "짧은 문장", "goal": "자기소개 30초",
  "focus": ["be동사", "현재시제"], "checklist": [ { "id": "nh-1", "text": "자기소개 5문장" } ], "weeks": 4 } ] }
```
체크리스트 id: 레벨 소문자 + `-` + 순번 (예: `nh-1`, `im1-3`).

## vocab.json / idioms.json
```json
{ "items": [ { "id": "v001", "en": "commute", "ko": "통근하다", "ex": "I commute by subway.",
  "exKo": "나는 지하철로 통근한다.", "topic": "work", "level": "IL" } ] }
```
숙어 id는 `i001` 형식.

## patterns.json
```json
{ "items": [ { "id": "p001", "pattern": "I'm into ~", "ko": "~에 빠져 있다", "level": "IL",
  "use": "취미 소개", "examples": [ { "en": "I'm into hiking.", "ko": "등산에 빠져 있어." } ] } ] }
```

## grammar.json
```json
{ "items": [ { "id": "g01", "title": "과거시제", "level": "IL", "summary": "지난 일은 -ed",
  "points": ["불규칙 동사 주의"], "drills": [ { "ko": "어제 공원에 갔다.", "en": "I went to the park yesterday." } ] } ] }
```

## opic_questions.json
```json
{ "items": [ { "id": "q001", "type": "describe", "topic": "home", "level": "IM",
  "q": "Describe your home.", "tips": ["방 구성", "좋아하는 공간"],
  "sample": { "IM": "...", "AL": "..." } } ] }
```
type: `intro | describe | routine | past | compare | roleplay | issue`
- 롤플레이 세부 유형(정보 질문/문제 해결/관련 경험)은 별도 type 없이 `q` 본문과 `tips`로 표현.

## templates.json
```json
{ "items": [ { "type": "describe", "name": "장소 묘사",
  "frame": [ { "step": "intro", "ko": "주제 도입", "examples": ["Let me tell you about my place."] } ],
  "fillers": ["Well,", "You know,"] } ] }
```
type: `intro, describe, routine, past, compare, roleplay, roleplay_problem, roleplay_experience, issue`

## dialogs.json
```json
{ "items": [ { "id": "d01", "title": "카페 주문", "level": "IL",
  "lines": [ { "who": "A", "en": "What can I get you?", "ko": "뭐 드릴까요?" },
             { "who": "B", "en": "An iced latte, please.", "ko": "아이스 라떼 주세요." } ] } ] }
```
사용자는 B 역할.

## listening.json
```json
{ "items": [ { "id": "l001", "level": "IL", "text": "I live in Seoul.", "ko": "나는 서울에 산다." } ] }
```

## ID 규칙
| 종류 | 형식 | 예 |
|---|---|---|
| 단어 | `v` + 3자리 | v001 |
| 숙어 | `i` + 3자리 | i001 |
| 패턴 | `p` + 3자리 | p001 |
| 문법 | `g` + 2자리 | g01 |
| 문항 | `q` + 3자리 | q001 |
| 대화 | `d` + 2자리 | d01 |
| 듣기 | `l` + 3자리 | l001 |
| 체크리스트 | `{레벨 소문자}-{n}` | nh-1, im1-3 |

- 한 번 부여한 ID는 **변경·재사용 금지**(SRS·체크 진도가 ID에 연결됨). 삭제 시 번호 비워둠.
- 자릿수 초과 시(예: v999 이후) 4자리로 확장 가능(v1000).

## 콘텐츠 추가 방법
1. 해당 JSON 파일 `items` 끝에 추가, 마지막 ID+1 사용
2. 필수 필드 모두 채우기, level/type은 위 허용 값만
3. 검증 실행 → 커밋 (`content: add vocab v301~v350`)

## 검증 규칙
- JSON 파싱 가능, 최상위 키(`items` 또는 `levels`) 존재
- 필수 필드 누락/빈 문자열 금지
- 파일 내 ID 중복 금지, ID 형식 일치(정규식 예: `^v\d{3,}$`, `^g\d{2,}$`, `^[a-z0-9]+-\d+$`)
- level·type 허용 값 검사(파일별 표 참고)
- dialogs: who는 `A`/`B`, B 줄 최소 1개
- 검증 스크립트(예: `npm run validate`)가 위 항목 검사
