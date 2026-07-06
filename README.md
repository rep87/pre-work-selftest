# 일 시작 전 점검 MVP

> **TL;DR (EN):** A small single-page tool for checking readiness before starting work.
> What worked: a short breathing step, self-state labels, optional focus check, reaction test, and localStorage history can run without a server.
> What still needs human judgment: health interpretation, baseline calibration, and whether the result should change the day's workload. (as of 2026-04, using Codex)

일을 시작하기 전에 아주 짧게 멈추고 현재 상태를 다시 보게 하는 한국어 루틴 MVP입니다.

이 앱은 진단 도구가 아닙니다. “나는 지금 어떤 강도로 일을 시작하는 게 현실적인가?”를 정하기 위한 작은 참고 도구입니다.

## What This Tests

이 프로젝트는 기분을 묻는 설문만으로는 자기 상태를 잘 알기 어렵다는 문제의식에서 출발했습니다.

확인하려던 것은 다음입니다.

- 일을 시작하기 전 30~60초 안에 상태를 점검할 수 있는가
- 주관적 상태 선택과 작은 반응 테스트를 함께 둘 수 있는가
- 결과를 점수보다 행동 패키지로 보여주는 편이 더 실제 사용에 맞는가
- 서버 없이 단일 HTML/CSS/JS와 localStorage만으로 루틴 도구를 만들 수 있는가

## Flow

`홈 → 5초 숨 고르기 → 상태 확인 → 초점 확인 → 3회 반응 테스트 → 행동 패키지 → 최근 기록`

## What Works

- 5초 숨 고르기 단계
- 상태 라벨 1~2개 선택
- 시작감 1개 선택
- 선택적으로 건너뛸 수 있는 초점 확인 2문항
- 3회 반응 테스트
- 행동 중심 결과 패키지
  - 지금 당장
  - 오늘 강도
  - 시작 방식
  - 잠깐 피할 것
- 최근 기록 7개 표시
- localStorage 저장

## Usage

1. `index.html` 파일을 브라우저에서 바로 엽니다.
2. 별도 설치나 빌드 없이 동작합니다.
3. 기록은 브라우저 `localStorage`에 저장됩니다.

## Limits and Next Steps

(2026-04, Codex 기준) 작은 루틴 도구는 빠르게 만들 수 있었지만, 자기 상태를 더 객관적으로 보려면 반복 가능한 테스트와 개인 기준선이 필요합니다.

- 의료/심리 진단 도구가 아닙니다.
- 반응 테스트는 3회뿐이라 통계적으로 약합니다.
- 개인 기준선 학습이 없습니다.
- 수면, 작업 종류, 장기 추세 분석은 없습니다.
- 다음 단계는 여러 종류의 인지 테스트, 개인 baseline, 차트/통계, export/import입니다.

## Files

- `index.html`: 단일 페이지 구조
- `styles.css`: 모바일 우선 UI 스타일
- `app.js`: 단계 전환, `signals -> interpretation -> actions` 규칙, `localStorage` 기록

## Publishing Notes

- 개인 건강/심리 진단처럼 보이지 않게 설명합니다.
- 공개 샘플을 넣을 경우 실제 개인 기록은 포함하지 않습니다.
- “힘나는 문구”보다 짧고 반복 가능한 테스트 중심의 도구라는 점을 유지합니다.
