# Quickstart: Graph Data Contract Verification

## Setup

```bash
pnpm install
```

## Automated verification

```bash
pnpm test -- src/entities/graph/model/validate-graph-document.test.ts
pnpm check-types
pnpm build
```

## Scenario 1: canonical project Phase graph

1. `src-tauri/resources/graphs/project-phases.graph.json`을 읽는다.
2. public graph validator에 원본 문자열을 전달한다.
3. 성공 결과인지 확인한다.
4. node가 5개, edge가 4개인지 확인한다.
5. edge가 Phase 1에서 Phase 5까지 순차 의존성을 표현하는지 확인한다.

## Scenario 2: malformed JSON

닫는 brace가 없는 원본을 검증하고 `invalid-json` 실패를 확인한다.

## Scenario 3: semantic failures

- 같은 node ID를 두 번 사용하면 `duplicate-node-id`와 두 번째 node의 path를 반환한다.
- 존재하지 않는 target을 사용하면 `dangling-edge`와 target field path를 반환한다.
- 지원하지 않는 version은 `invalid-schema`와 version path를 반환한다.

## Scenario 4: safety limits

- 1,048,576 UTF-8 bytes 이내인 입력은 크기 검사만으로 거부하지 않는다.
- 그보다 큰 입력은 JSON parsing 전에 `document-too-large`로 거부한다.
- node 1,001개 또는 edge 5,001개인 문서는 `invalid-schema`로 거부한다.

## Full project verification

```bash
pnpm test
pnpm check-types
pnpm build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets --all-features -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
```
