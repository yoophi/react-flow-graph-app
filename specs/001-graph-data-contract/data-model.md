# Data Model: Graph Data Contract

## GraphDocument

정적 그래프 파일의 최상위 aggregate다.

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| `version` | literal `1` | yes | 다른 값은 지원하지 않는다. |
| `metadata` | `GraphMetadata` | yes | strict object다. |
| `nodes` | `GraphNode[]` | yes | 최대 1,000개, node ID는 문서 안에서 고유하다. |
| `edges` | `GraphEdge[]` | yes | 최대 5,000개, edge ID는 문서 안에서 고유하다. |

알려지지 않은 필드는 모든 object 수준에서 거부한다. 빈 `nodes`와 `edges`는 유효하다.

## GraphMetadata

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| `title` | string | yes | trim 후 1~120자 |
| `description` | string | no | 최대 1,000자 |

## GraphNode

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| `id` | string | yes | 1~128자, whitespace 없음, 문서 내 고유 |
| `label` | string | yes | trim 후 1~120자 |
| `description` | string | no | 최대 1,000자 |
| `category` | string | no | trim 후 1~64자 |
| `status` | enum | no | `planned`, `in-progress`, `complete` |

## GraphEdge

| Field | Type | Required | Validation |
| --- | --- | --- | --- |
| `id` | string | yes | 1~128자, whitespace 없음, 문서 내 고유 |
| `source` | string | yes | 존재하는 node ID |
| `target` | string | yes | 존재하는 node ID |
| `label` | string | no | trim 후 1~120자 |

순환 관계와 `source === target` 관계는 계약에서 허용한다.

## GraphDocumentValidationError

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `code` | enum | yes | 실패 유형의 안정적인 식별자 |
| `message` | string | yes | 사용자에게 전달 가능한 한국어 설명 |
| `path` | `(string \| number)[]` | no | 원본 문서에서 문제가 발생한 위치 |

오류 code는 `document-too-large`, `invalid-json`, `invalid-schema`, `duplicate-node-id`, `duplicate-edge-id`, `dangling-edge`다.

## Validation Flow

```mermaid
stateDiagram-v2
    [*] --> RawText
    RawText --> Rejected: byte limit exceeded
    RawText --> Parsed: size accepted and JSON valid
    RawText --> Rejected: invalid JSON
    Parsed --> Shaped: strict v1 schema valid
    Parsed --> Rejected: schema invalid
    Shaped --> Identified: IDs unique
    Shaped --> Rejected: duplicate ID
    Identified --> Validated: all edge references exist
    Identified --> Rejected: dangling edge
    Validated --> [*]
    Rejected --> [*]
```

검증된 문서는 이후 단계에서 불변 snapshot으로 취급하며 상태 전이는 없다.
