---
name: travel-orchestrator
description: "코타키나발루 여행 계획 웹사이트의 전체 빌드를 조율하는 오케스트레이터. 여행 웹사이트를 처음부터 만들거나, 전체적인 업데이트가 필요할 때, 또는 '여행 사이트 만들어줘', '여행 계획 시작' 같은 요청 시 반드시 이 스킬을 사용할 것."
---

# Travel Orchestrator

코타키나발루 여행 계획 웹사이트의 전체 빌드를 조율한다.

## 실행 모드: 서브 에이전트

## 에이전트 구성

| 에이전트 | 타입 | 역할 | 스킬 | 출력 |
|---------|------|------|------|------|
| travel-content | general-purpose | 여행지 조사 & 데이터 구조화 | travel-research | `src/data/places.json` |
| web-builder | general-purpose | React 웹사이트 개발 | web-build | `src/` 전체 |

## 워크플로우

### Phase 1: 프로젝트 준비

1. `/Users/ohchanju/Desktop/travel/` 디렉토리 상태 확인
2. `package.json`이 없으면 Vite + React 프로젝트 초기 세팅 실행:
   ```bash
   cd /Users/ohchanju/Desktop/travel
   npm create vite@latest . -- --template react
   npm install
   ```
3. `_workspace/` 폴더 생성 (중간 산출물용)

### Phase 2: 병렬 실행

두 서브 에이전트를 **병렬로** 실행한다:

#### Agent 1: travel-content (백그라운드)
```
에이전트 정의: .claude/agents/travel-content.md 를 읽고 따른다.
스킬: .claude/skills/travel-research/skill.md 를 읽고 따른다.

작업: 코타키나발루 여행지를 조사하여 src/data/places.json 파일을 생성하라.
6월 여행, 친한 언니와 둘이 가는 여행임을 고려한다.
카테고리별 최소 3개씩, 총 20개 이상 장소를 포함한다.
```

#### Agent 2: web-builder (백그라운드)
```
에이전트 정의: .claude/agents/web-builder.md 를 읽고 따른다.
스킬: .claude/skills/web-build/skill.md 를 읽고 따른다.

작업: React + Vite 기반 여행 계획 웹사이트의 전체 UI를 구현하라.
프로젝트 초기 세팅이 완료된 상태에서 시작한다.
places.json 데이터를 활용하는 컴포넌트들을 구현한다.
places.json이 아직 없을 수 있으므로 임시 샘플 데이터로 먼저 개발하되,
최종적으로 src/data/places.json을 import하는 구조로 만든다.
```

### Phase 3: 통합 및 검증

1. 두 에이전트 결과 수집
2. `places.json` 데이터가 웹사이트에 잘 로드되는지 확인
3. `npm run dev`로 개발 서버 실행하여 동작 확인
4. 빌드 에러가 있으면 직접 수정

### Phase 4: 사용자에게 결과 전달

1. 웹사이트 실행 방법 안내
2. 포함된 여행지 수와 카테고리 요약
3. 추가 커스터마이징 가능한 부분 안내

## 데이터 전달

| 산출물 | 생성자 | 소비자 | 경로 |
|-------|-------|-------|------|
| 여행지 데이터 | travel-content | web-builder | `src/data/places.json` |
| 웹사이트 코드 | web-builder | 사용자 | `src/` 전체 |

## 에러 핸들링

| 에러 유형 | 전략 |
|----------|------|
| Vite 프로젝트 생성 실패 | npm 버전 확인 후 재시도 |
| travel-content 실패 | 오케스트레이터가 직접 기본 데이터 작성 |
| web-builder 실패 | 오케스트레이터가 직접 핵심 컴포넌트만 작성 |
| 빌드 에러 | 에러 메시지 분석 후 직접 수정 |
| 양쪽 모두 실패 | 사용자에게 상황 보고 및 수동 대안 제안 |

## 테스트 시나리오

### 정상 흐름
1. 프로젝트 초기 세팅 → 두 에이전트 병렬 실행 → places.json 생성됨 → 웹사이트 컴포넌트 완성 → `npm run dev` 성공 → 브라우저에서 여행지 목록 표시
2. 예상 소요: 에이전트당 3-5분

### 에러 흐름
1. travel-content가 웹 검색 실패 → 오케스트레이터가 주요 관광지 10개로 기본 데이터 직접 작성 → 웹사이트는 정상 동작
