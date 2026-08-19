# React Flow Graph App Constitution

## Core Principles

### I. Feature-Sliced Frontend Boundaries

React 코드는 Feature-Sliced Design을 따른다. 조합은 `app`, 화면은 `pages`, 사용자 행동은 `features`, 도메인 계약·규칙·UI는 `entities`, 공통 기반은 `shared`에 둔다. 의존성은 `app → pages → features → entities → shared` 방향으로만 흐르며 `entities`는 Tauri API를 직접 import하지 않는다. 애플리케이션 내부 import는 `@/*` 별칭을 사용한다.

### II. Hexagonal Native Boundaries

Rust 코드는 hexagonal architecture를 따른다. 순수 모델은 `domain`, use case는 `application`, 외부 기능 계약은 `ports`, Tauri 진입점은 `inbound`, 파일·네트워크 구현은 `infrastructure`에 둔다. `lib.rs`는 composition root이며 Tauri command에는 비즈니스 규칙이나 persistence를 직접 작성하지 않는다.

### III. Validate at Trust Boundaries

정적 파일과 IPC 결과는 검증 전까지 신뢰하지 않는다. 그래프 원본 계약은 화면용 모델과 분리하고 명시적인 버전을 가진다. 입력 크기와 개수에는 상한을 두며, 실패는 안정적인 분류와 사용자가 수정할 수 있는 설명을 제공한다. 광범위한 파일시스템 권한과 임의 경로 읽기 command를 허용하지 않는다.

### IV. Tests Are Delivery Evidence

도메인 schema, 의미 검증, mapper와 layout 같은 결정적 로직에는 자동화 테스트를 둔다. 버그 또는 계약 변경은 실패하는 사례를 먼저 명시하고 구현 후 통과시킨다. PR은 관련 unit test, TypeScript 검사, 프로덕션 빌드와 Rust 검사를 통과해야 한다.

### V. Evidence Before Complexity

현재 요구를 만족하는 가장 단순한 설계를 선택한다. 전역 상태, 복합 layout engine, Web Worker, virtualization 또는 추가 persistence는 실제 fixture를 이용한 측정이나 명시된 사용자 요구가 있을 때만 추가한다. 같은 규칙을 여러 계층에서 중복 구현하지 않는다.

## Project Constraints

- 기본 스택은 Tauri 2, Rust 2024, React 19, TypeScript strict mode, Vite 7, shadcn/ui와 pnpm이다.
- 그래프 UI는 React Flow, 런타임 계약은 Zod, 첫 자동 layout은 Dagre를 우선한다.
- 프로젝트 문서는 한국어로 작성하고 파일명은 영어를 사용한다.
- 문서에 포함하는 모든 다이어그램과 그래프는 Mermaid 문법을 사용한다.
- 재사용 UI는 Storybook에 atomic design category로 등록한다.

## Development Workflow

1. 기능은 검증 가능한 명세, 기술 계획, 의존성 순서의 작업 목록을 먼저 갖춘다.
2. 구현은 작업 목록과 테스트 순서를 따르고 완료한 작업을 즉시 표시한다.
3. 변경 범위에 맞는 `pnpm test`, `pnpm check-types`, `pnpm build`, `cargo fmt --check`, `cargo clippy`, `cargo test`를 실행한다.
4. PR 설명에는 변경 이유, 사용자·개발자 영향, 검증 결과와 관련 Issue를 기록한다.
5. 아키텍처 경계를 넘는 예외는 계획 문서의 Complexity Tracking에서 필요성과 대안을 설명해야 한다.

## Governance

이 문서는 구현 계획과 코드 리뷰의 필수 gate다. 개정 시 변경 이유와 영향을 같은 PR에 기록하고 semantic version을 갱신한다. 기존 원칙과 충돌하는 관행은 이 문서를 우선하며, README와 AGENTS.md는 이 원칙을 실행하기 위한 구체적 지침을 제공한다.

**Version**: 1.0.0 | **Ratified**: 2026-08-19 | **Last Amended**: 2026-08-19
