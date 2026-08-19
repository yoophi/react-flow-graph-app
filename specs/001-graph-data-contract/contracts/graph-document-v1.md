# Contract: Graph Document v1

## Media and encoding

- 형식: JSON object
- 인코딩: UTF-8
- 최대 크기: 1,048,576 bytes
- object 정책: 계약에 없는 field를 허용하지 않음

## Document shape

```json
{
  "version": 1,
  "metadata": {
    "title": "Graph title",
    "description": "Optional description"
  },
  "nodes": [
    {
      "id": "node-1",
      "label": "First node",
      "description": "Optional description",
      "category": "optional-category",
      "status": "planned"
    }
  ],
  "edges": [
    {
      "id": "node-1-to-node-2",
      "source": "node-1",
      "target": "node-2",
      "label": "Optional relationship label"
    }
  ]
}
```

세부 field와 invariant는 [data-model.md](../data-model.md)를 따른다.

## Validation result

성공 결과는 검증된 document를 제공한다.

```json
{
  "success": true,
  "data": {
    "version": 1,
    "metadata": { "title": "Graph title" },
    "nodes": [],
    "edges": []
  }
}
```

실패 결과는 안정적인 code와 message, 가능한 경우 path를 제공한다.

```json
{
  "success": false,
  "error": {
    "code": "dangling-edge",
    "message": "관계가 문서에 없는 노드를 참조합니다.",
    "path": ["edges", 0, "target"]
  }
}
```

## Error codes

| Code | Trigger | Path |
| --- | --- | --- |
| `document-too-large` | UTF-8 source가 1 MiB 초과 | 없음 |
| `invalid-json` | JSON 문법 오류 | 없음 |
| `invalid-schema` | version, field, type, length 또는 count 오류 | 첫 schema issue path |
| `duplicate-node-id` | 이전 node와 같은 ID | `nodes/{index}/id` |
| `duplicate-edge-id` | 이전 edge와 같은 ID | `edges/{index}/id` |
| `dangling-edge` | source 또는 target node가 없음 | `edges/{index}/source|target` |

## Compatibility

- v1 consumer는 `version !== 1` 문서를 거부한다.
- field 추가나 의미 변경은 새 contract version에서 수행한다.
- 화면용 위치, 선택 상태, React Flow 내부 값은 원본 계약에 포함하지 않는다.
