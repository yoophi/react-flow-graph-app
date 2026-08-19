# Tasks: Graph Data Contract

**Input**: `specs/001-graph-data-contract/`의 spec, plan, research, data model, contract, quickstart
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/graph-document-v1.md`
**Tests**: 명세 FR-016과 constitution의 delivery gate에 따라 각 사용자 story의 테스트를 구현보다 먼저 작성한다.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 다른 파일을 변경하며 선행 작업이 완료된 뒤 병렬 실행할 수 있다.
- **[Story]**: `spec.md`의 사용자 story 추적 ID다.
- 모든 task는 실제 변경 파일 경로를 포함한다.

## Phase 1: Setup

**Purpose**: 실행 가능한 단일 계약을 위한 dependency를 준비한다.

- [X] T001 Add Zod 4 runtime dependency in `package.json` and `pnpm-lock.yaml`

---

## Phase 2: Foundational

**Purpose**: 사용자 story 테스트가 공유할 entity slice 경계를 준비한다.

- [X] T002 Create the graph entity model and public API file structure in `src/entities/graph/model/` and `src/entities/graph/index.ts`

**Checkpoint**: graph entity가 다른 FSD slice를 import하지 않는 독립 경계로 준비된다.

---

## Phase 3: User Story 1 - 유효한 그래프 문서 제공 (Priority: P1) 🎯 MVP

**Goal**: 일반 Graph Document v1 계약과 현재 프로젝트 Phase 의존성 샘플을 유효한 문서로 제공한다.

**Independent Test**: canonical sample을 검증했을 때 성공하고 5 nodes, 4 edges와 Phase 1→5 순서를 반환한다.

### Tests for User Story 1

- [X] T003 [P] [US1] Add the five-phase canonical dependency graph fixture in `src-tauri/resources/graphs/project-phases.graph.json`
- [X] T004 [US1] Write failing valid-document, empty-graph, Unicode, strict-object, and canonical-fixture tests in `src/entities/graph/model/validate-graph-document.test.ts`

### Implementation for User Story 1

- [X] T005 [US1] Implement strict Graph Document v1 schemas, inferred types, and reusable limits in `src/entities/graph/model/graph-document-schema.ts`
- [X] T006 [US1] Implement successful raw JSON parsing and schema validation Result flow in `src/entities/graph/model/validate-graph-document.ts`
- [X] T007 [US1] Export only the supported graph contract API from `src/entities/graph/index.ts`

**Checkpoint**: sample 교체 없이 canonical project Phase graph와 일반 valid/empty graph가 검증된다.

---

## Phase 4: User Story 2 - 잘못된 문서 원인 식별 (Priority: P2)

**Goal**: 문법·schema·중복 ID·dangling edge 실패를 안정적인 code와 path로 구분한다.

**Independent Test**: 각 invalid fixture가 기대한 code, message, path를 반환하고 throw하지 않는다.

### Tests for User Story 2

- [X] T008 [US2] Write failing malformed JSON, unsupported version, unknown field, duplicate node/edge ID, and dangling source/target tests in `src/entities/graph/model/validate-graph-document.test.ts`

### Implementation for User Story 2

- [X] T009 [US2] Add the public validation error contract and deterministic schema issue mapping in `src/entities/graph/model/validate-graph-document.ts`
- [X] T010 [US2] Add linear duplicate ID and edge reference integrity checks in `src/entities/graph/model/validate-graph-document.ts`

**Checkpoint**: 필수 오류 사례가 모두 사용자 수정이 가능한 실패 결과를 제공한다.

---

## Phase 5: User Story 3 - 안전한 입력 한계 적용 (Priority: P3)

**Goal**: raw document byte size와 node/edge count 상한을 경계값에서 일관되게 적용한다.

**Independent Test**: 상한 이내 문서는 해당 한계로 거부되지 않고, 1 byte 또는 1 item 초과 문서는 정확한 실패를 반환한다.

### Tests for User Story 3

- [X] T011 [US3] Write failing UTF-8 byte-size, node-count, edge-count, and 1,000-node/5,000-edge performance tests in `src/entities/graph/model/validate-graph-document.test.ts`

### Implementation for User Story 3

- [X] T012 [US3] Enforce the raw UTF-8 byte limit before JSON parsing and complete count-limit handling in `src/entities/graph/model/validate-graph-document.ts` and `src/entities/graph/model/graph-document-schema.ts`

**Checkpoint**: 최대 지원 문서가 1초 안에 검증되고 모든 초과 입력이 이후 처리 전에 거부된다.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 계약 문서, 실제 코드와 전체 project gate의 일치를 확인한다.

- [X] T013 Verify `specs/001-graph-data-contract/quickstart.md` scenarios with `pnpm test`, `pnpm check-types`, and `pnpm build`
- [X] T014 [P] Verify unchanged Rust boundaries with `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings`, and `cargo test --manifest-path src-tauri/Cargo.toml`

---

## Dependencies & Execution Order

### Task Phase Dependencies

```mermaid
flowchart LR
    SETUP[Phase 1: Setup] --> FOUNDATION[Phase 2: Foundational]
    FOUNDATION --> US1[Phase 3: US1 Valid contract]
    US1 --> US2[Phase 4: US2 Actionable errors]
    US2 --> US3[Phase 5: US3 Safety limits]
    US3 --> POLISH[Phase 6: Verification]
```

- T001이 dependency와 lockfile을 고정한 뒤 T002를 수행한다.
- T003 fixture와 T004 test는 T002 이후 수행하며 T004가 실패하는 것을 확인한 뒤 T005~T007을 구현한다.
- US2와 US3는 같은 validator 파일을 확장하므로 충돌을 피하기 위해 P1 → P2 → P3 순서로 진행한다.
- T013은 모든 story 완료 후 실행한다. T014는 Rust 파일을 변경하지 않으므로 T013과 병렬 검증할 수 있다.

### Project Delivery Phase Dependencies Represented by the Fixture

```mermaid
flowchart LR
    P1[Phase 1: Data contract and fixtures] --> P2[Phase 2: Rust resource adapter]
    P2 --> P3[Phase 3: Mapper, Dagre, React Flow]
    P3 --> P4[Phase 4: Loading and error UX]
    P4 --> P5[Phase 5: External files and measured extensions]
```

`src-tauri/resources/graphs/project-phases.graph.json`은 위 다섯 node와 네 edge를 canonical sample로 저장한다.

## Parallel Opportunities

- T003은 JSON fixture만 변경하므로 test 설계와 독립적으로 준비할 수 있다.
- T014는 Rust source가 이번 기능에서 변경되지 않아 frontend 검증 T013과 병렬 실행할 수 있다.
- 같은 TypeScript 파일을 다루는 T004~T012는 test-first 순서를 보존하기 위해 순차 실행한다.

## Implementation Strategy

1. Setup과 FSD entity 경계를 준비한다.
2. US1 test를 먼저 실패시키고 valid contract MVP를 완성한다.
3. US2 test를 먼저 실패시키고 actionable failure를 추가한다.
4. US3 test를 먼저 실패시키고 safety limit와 최대 규모 성능을 검증한다.
5. quickstart와 전체 TypeScript/Rust gate를 실행한다.

## Notes

- 완료한 task는 즉시 `[X]`로 변경한다.
- React Flow mapper, Dagre layout, Tauri resource 등록과 command는 이 feature 범위 밖이다.
- test가 예상과 다르게 처음부터 통과하면 기존 구현과 요구사항의 중복 여부를 먼저 확인한다.
