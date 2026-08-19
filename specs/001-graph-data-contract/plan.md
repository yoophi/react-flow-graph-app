# Implementation Plan: Graph Data Contract

**Branch**: `001-graph-data-contract` | **Date**: 2026-08-19 | **Spec**: [spec.md](./spec.md)
**Input**: `specs/001-graph-data-contract/spec.md`의 기능 명세

## Summary

Issue #1의 첫 선행 작업으로 정적 그래프 JSON v1 계약을 정의한다. 원본 문자열의 UTF-8 크기를 먼저 제한하고 JSON 문법, Zod 구조, 중복 ID와 dangling edge 의미 규칙을 순서대로 검증한다. 검증 결과는 예외 대신 판별 가능한 성공·실패 union으로 제공하며, 현재 프로젝트의 Phase 1~5 의존성 그래프를 향후 Tauri resource로 사용할 샘플 파일에 담는다.

## Technical Context

**Language/Version**: TypeScript 5.6, JSON v1 document contract
**Primary Dependencies**: Zod 4.4.3; 기존 React 19 애플리케이션과 분리된 entity model
**Storage**: `src-tauri/resources/graphs/project-phases.graph.json` 정적 읽기 전용 fixture
**Testing**: Vitest 4.1.9, TypeScript strict mode
**Target Platform**: Tauri 2 데스크톱 앱의 webview와 Node 기반 test runner
**Project Type**: Tauri desktop application with React frontend and Rust backend
**Performance Goals**: 1,000개 노드와 5,000개 edge의 경계 문서를 일반 개발 환경에서 1초 이내 검증
**Constraints**: 최대 1 MiB UTF-8, 1,000 nodes, 5,000 edges; offline; read-only; 검증 실패 시 throw 금지
**Scale/Scope**: Graph Document v1 schema, parser/semantic validator, public entity API, valid fixture와 필수 오류 fixture tests

## Constitution Check

*GATE: Phase 0 연구 전 통과, Phase 1 설계 후 재검토 완료.*

| Principle | Before Research | After Design | Evidence |
| --- | --- | --- | --- |
| FSD frontend boundaries | PASS | PASS | 계약·검증은 `entities/graph/model`, public API는 slice root에 둔다. Tauri import가 없다. |
| Hexagonal native boundaries | PASS | PASS | 이번 범위는 Rust 로딩을 구현하지 않고 Phase 2의 port/adapter 경계를 침범하지 않는다. |
| Validate at trust boundaries | PASS | PASS | raw byte limit → JSON syntax → strict schema → semantic validation 순서를 계약으로 고정한다. |
| Tests are delivery evidence | PASS | PASS | 정상, 문법, version, duplicate, dangling, limit 테스트를 구현 작업보다 먼저 둔다. |
| Evidence before complexity | PASS | PASS | 상태 관리·layout·Rust parsing 없이 단일 Zod 계약과 선형 의미 검증만 추가한다. |

Gate 위반이나 정당화가 필요한 복잡성은 없다.

## Project Structure

### Documentation

```mermaid
flowchart TB
    SPEC[specs/001-graph-data-contract]
    SPEC --> SPEC_MD[spec.md]
    SPEC --> PLAN[plan.md]
    SPEC --> RESEARCH[research.md]
    SPEC --> MODEL[data-model.md]
    SPEC --> QUICK[quickstart.md]
    SPEC --> CONTRACTS[contracts/graph-document-v1.md]
    SPEC --> CHECKLIST[checklists/requirements.md]
    SPEC -. speckit-tasks .-> TASKS[tasks.md]
```

### Source Code

```mermaid
flowchart TB
    ROOT[repository]
    ROOT --> ENTITY[src/entities/graph]
    ENTITY --> PUBLIC[index.ts]
    ENTITY --> MODEL_DIR[model]
    MODEL_DIR --> SCHEMA[graph-document-schema.ts]
    MODEL_DIR --> VALIDATE[validate-graph-document.ts]
    MODEL_DIR --> TEST[validate-graph-document.test.ts]
    ROOT --> RES[src-tauri/resources/graphs]
    RES --> FIXTURE[project-phases.graph.json]
    ROOT --> PACKAGE[package.json and pnpm-lock.yaml]
```

**Structure Decision**: 그래프 원본 계약은 FSD의 `entities/graph/model`에 두고 slice root `src/entities/graph/index.ts`만 외부 공개 경계로 사용한다. 샘플은 Phase 2에서 그대로 Tauri bundle resource로 등록할 수 있도록 `src-tauri/resources/graphs`에 둔다. 이번 Phase에서는 Rust command, React UI, mapper와 layout을 추가하지 않는다.

## Design Sequence

```mermaid
flowchart LR
    RAW[unknown source text] --> SIZE[UTF-8 byte limit]
    SIZE --> JSON[JSON syntax]
    JSON --> SHAPE[strict v1 schema]
    SHAPE --> IDS[unique node and edge IDs]
    IDS --> REFERENCES[edge reference integrity]
    REFERENCES --> DOCUMENT[validated GraphDocument]
```

## Complexity Tracking

Constitution 위반이 없으므로 추가 복잡성 예외는 없다.
