# Research: Graph Data Contract

## Decision 1: Zod를 실행 가능한 단일 계약으로 사용

**Decision**: Zod 4의 strict object schema를 런타임 계약으로 사용하고 TypeScript 타입은 schema에서 추론한다.

**Rationale**: 신뢰할 수 없는 JSON을 런타임에서 검증하면서 수동 interface와 validator의 불일치를 피할 수 있다. 현재 프로젝트는 TypeScript strict mode이며 조사일 기준 Zod 최신 버전은 4.4.3이다.

**Alternatives considered**:

- 수동 type guard: 의존성은 줄지만 중첩 필드 경로와 오류 유지 비용이 커진다.
- JSON Schema와 별도 TypeScript interface: 외부 도구 호환성은 좋지만 첫 Phase에서 계약을 두 벌 관리하게 된다.
- Rust와 TypeScript 양쪽 검증: Phase 1에는 Rust가 graph 의미를 소비하지 않아 같은 규칙을 중복 구현한다.

## Decision 2: raw text부터 단계적으로 검증

**Decision**: UTF-8 byte size, JSON parse, strict shape, 고유 ID, edge 참조 무결성 순으로 검증한다.

**Rationale**: 큰 입력을 parsing 전에 차단하고 구조가 확인된 뒤에만 선형 시간의 의미 검증을 실행할 수 있다. 각 단계가 독립된 오류 분류를 제공해 수정 가능한 메시지를 만들 수 있다.

**Alternatives considered**:

- `JSON.parse` 결과만 schema에 전달: 파일 크기와 JSON 문법 실패를 계약 오류와 구분하기 어렵다.
- 모든 오류를 한 번에 수집: 작성 편의는 높지만 초기 계약에 불필요한 복잡성을 추가한다. v1은 첫 번째 안정적 오류를 반환한다.

## Decision 3: 판별 가능한 Result union으로 실패 반환

**Decision**: 공개 validator는 throw하지 않고 `{ success: true, data }` 또는 `{ success: false, error }`를 반환한다.

**Rationale**: 이후 page가 loading/success/error 상태를 명시적으로 처리할 수 있고, parse와 semantic failure를 같은 호출 계약으로 다룰 수 있다.

**Alternatives considered**:

- 예외 throw: 호출부마다 try/catch가 필요하고 예상 가능한 사용자 입력 오류와 프로그래밍 오류가 섞인다.
- 문자열 오류만 반환: 분기와 자동 테스트에 사용할 안정적인 오류 code와 path가 사라진다.

## Decision 4: 일반 graph 계약과 프로젝트 Phase fixture 분리

**Decision**: schema는 일반 방향 graph를 표현하고, 현재 프로젝트 진행 Phase는 별도의 canonical fixture로 제공한다.

**Rationale**: 제품 계약을 특정 프로젝트 workflow에 결합하지 않으면서 사용자가 요구한 실제 샘플과 이후 렌더링 기준 데이터를 제공한다. fixture는 향후 Tauri bundled resource 위치에 미리 둔다.

**Alternatives considered**:

- Phase 전용 schema: 첫 샘플은 쉽지만 다른 정적 graph를 표현할 수 없다.
- test 폴더 전용 fixture: Phase 2에서 resource 위치로 옮겨야 하며 배포 데이터와 test 데이터가 달라질 수 있다.

## Decision 5: 선형 의미 검증과 명시적 상한

**Decision**: node와 edge ID는 `Set`으로 검사하고 edge 참조도 node ID set으로 확인한다. 상한은 1 MiB, 1,000 nodes, 5,000 edges다.

**Rationale**: 최대 입력에서도 O(nodes + edges)로 검증할 수 있고 이후 Dagre 및 React Flow 성능 측정의 고정된 기준이 된다.

**Alternatives considered**:

- 중첩 반복 검색: 작은 fixture에는 충분하지만 최대 규모에서 불필요하게 O(nodes × edges)가 된다.
- 무제한 입력: 로컬 파일도 신뢰할 수 없는 입력이므로 UI 자원 고갈 위험을 남긴다.

## Primary References

- [Zod documentation](https://zod.dev/)
- [Static-data React Flow technology recommendation](../../docs/static-data-react-flow-technology-recommendation.md)
