# 정적 데이터 기반 그래프 뷰어 기술 제안

> 조사 기준일: 2026-08-19
> 대상 구성: React 19, Vite 7, Tauri 2, TypeScript, shadcn/ui, Feature-Sliced Design, Rust hexagonal architecture

## 결론

첫 번째 제품 범위는 **버전이 명시된 JSON 파일을 Tauri 번들 리소스로 읽고, Zod로 검증한 뒤, Dagre가 계산한 위치를 React Flow로 표시하는 읽기 전용 그래프 뷰어**로 잡는 것이 적절하다.

핵심 의존성은 다음 세 개면 충분하다.

```bash
pnpm add @xyflow/react@^12 zod@^4 @dagrejs/dagre@^3
```

- `@xyflow/react`: 노드·엣지 렌더링, 줌, 패닝, 선택, 뷰 맞춤을 담당한다. 공식 패키지는 React 17 이상을 peer dependency로 선언하므로 현재 React 19 구성과 호환된다. 조사 시점의 공식 저장소 버전은 12.11.x다. [React Flow Quick Start](https://reactflow.dev/learn), [공식 package.json](https://github.com/xyflow/xyflow/blob/main/packages/react/package.json)
- `zod`: 외부 파일과 IPC 응답을 `unknown`으로 취급해 런타임에서 검증하고, 같은 스키마로 TypeScript 타입을 추론한다. Zod 4는 안정 버전이며 TypeScript 5.5 이상과 `strict` 모드를 요구하는데, 현재 프로젝트의 TypeScript 5.6 및 `strict: true` 설정과 맞는다. [Zod 공식 문서](https://zod.dev/)
- `@dagrejs/dagre`: 방향성이 있는 중소 규모 그래프의 계층형 자동 배치를 브라우저에서 동기적으로 계산한다. React Flow 공식 문서도 단순 트리·방향 그래프의 첫 선택으로 Dagre를 제시한다. [React Flow layouting overview](https://reactflow.dev/learn/layouting/layouting), [Dagre 공식 문서](https://github.com/dagrejs/dagre/wiki)

Tauri와 Rust는 새 프레임워크를 추가하지 않고 현재 `tauri`와 IPC 직렬화용 `serde`를 유지한다. 이 제안처럼 React/Zod가 JSON 계약의 단일 검증자가 되면 Rust load 경로에는 `serde_json` parsing이 필요하지 않다. Rust가 나중에 graph 의미를 직접 소비할 때는 기존 `serde_json`을 사용하면 된다. 사용자 파일 선택 기능이 실제 요구가 될 때만 `tauri-plugin-dialog` 2를 추가한다. `tauri-plugin-fs`는 JavaScript에서 파일을 직접 읽어야 할 때만 필요하며, 권장 Rust adapter 방식에서는 `std::fs`로 충분하다. Tauri도 Rust 측 파일 작업에는 `std::fs` 또는 `tokio::fs` 사용을 안내한다. [Tauri file system plugin](https://v2.tauri.app/plugin/file-system/)

## 목표 범위와 기본 가정

이 제안에서 “정적 데이터 파일”은 다음과 같이 해석한다.

- 서버나 데이터베이스 없이 JSON 파일 하나가 그래프의 노드와 관계를 제공한다.
- 첫 버전의 파일은 앱과 함께 배포되는 읽기 전용 기본 데이터다.
- 앱은 편집기보다 뷰어에 가깝고, 노드 이동 결과를 원본 파일에 저장하지 않는다.
- 이후 사용자가 임의의 로컬 JSON 파일을 선택해 여는 기능은 확장할 수 있다.

사용자가 항상 외부 파일을 선택하는 것이 핵심 요구라면 아래의 “외부 파일 열기” 단계를 첫 릴리스에 포함하면 된다. 나머지 데이터 계약과 React 구조는 달라지지 않는다.

## 권장 기술 조합

| 구분 | 기술 | 판단 | 사용 위치 |
| --- | --- | --- | --- |
| 그래프 UI | `@xyflow/react` 12 | 핵심 | `entities/graph/ui` |
| 런타임 데이터 계약 | `zod` 4 | 핵심 | `entities/graph/model` |
| 자동 레이아웃 | `@dagrejs/dagre` 3 | 위치가 없는 데이터에 핵심 | `entities/graph/lib` |
| 데스크톱 파일 접근 | Tauri 2 command + Rust `std::fs` | 핵심 | Rust inbound/application/ports/infrastructure |
| 앱 내장 파일 | Tauri `bundle.resources` + `BaseDirectory::Resource` | 핵심 | `src-tauri/resources`, infrastructure adapter |
| 네이티브 파일 선택 | `tauri-plugin-dialog` 2 | 2단계 선택 | Rust inbound adapter |
| 복합 레이아웃 | `elkjs` 0.x | 조건부 선택 | Dagre의 한계가 확인된 뒤 교체 |
| 그래프 전역 상태 | Zustand | 조건부 선택 | 편집 기능과 여러 feature가 같은 그래프를 갱신할 때 |
| UI primitive | 기존 shadcn/ui | 유지 | `components/ui` |
| 테스트 | 기존 Vitest, Storybook | 유지 | schema/mapper/layout 및 재사용 UI |

패치 버전은 설치 시점의 lockfile로 고정한다. 조사 시점의 최신 배포판은 `@xyflow/react` 12.11.3, Zod 4.4.3, Dagre 3.1.1 및 elkjs 0.12.0이다. 위 설치 명령은 patch를 직접 고정하지 않고 major 호환 범위를 표시하며, 실제 재현 버전은 `pnpm-lock.yaml`이 맡는다. [React Flow package source](https://github.com/xyflow/xyflow/blob/main/packages/react/package.json), [Zod package source](https://github.com/colinhacks/zod/blob/main/packages/zod/package.json), [Dagre v3.1.1 package source](https://github.com/dagrejs/dagre/blob/v3.1.1/package.json), [elkjs 0.12.0 release](https://github.com/kieler/elkjs/releases/tag/0.12.0)

## 정적 파일 접근 방식

### 1. 앱에 포함된 기본 데이터: Tauri resource 권장

`src-tauri/resources/graphs/default.graph.json`을 만들고 `tauri.conf.json`의 `bundle.resources`에 `resources/graphs/*.json`을 등록한다. Tauri는 추가 파일을 앱의 resource 디렉터리에 원래 구조를 보존해 포함하며, Rust에서는 `PathResolver::resolve(..., BaseDirectory::Resource)`로 실제 위치를 구할 수 있다. [Tauri embedding additional files](https://v2.tauri.app/develop/resources/)

이 방식은 다음 이유로 현재 구조에 가장 잘 맞는다.

- Vite의 프런트엔드 배포물과 도메인 데이터의 수명주기를 분리한다.
- 개발 환경과 설치 앱에서 resource 경로 계산을 Tauri에 맡긴다.
- 향후 파일 시스템, 원격 API, 테스트 fixture를 같은 outbound port의 다른 adapter로 교체할 수 있다.
- React 페이지가 파일 경로나 Tauri API를 알지 않게 유지한다.

번들 resource는 설치 위치에 따라 쓰기 불가능할 수 있으므로 읽기 전용 원본으로 취급한다. Tauri 공식 문서도 Linux와 macOS의 resource 폴더에는 쓰기 권한이 없다고 명시한다. [Tauri file system platform notes](https://v2.tauri.app/plugin/file-system/)

### 2. 사용자가 외부 JSON을 여는 경우: 네이티브 dialog를 좁게 추가

`tauri-plugin-dialog`의 파일 선택기는 데스크톱에서 파일 시스템 경로를 반환하며 확장자 filter를 줄 수 있다. [Tauri dialog plugin](https://v2.tauri.app/plugin/dialog/)

보안을 위해 webview가 임의의 절대 경로를 custom command에 넘기는 범용 `read_file(path)` API는 만들지 않는다. 대신 Rust inbound adapter에서 JSON 파일 선택 dialog를 열고, 사용자가 고른 경로만 application service에 전달하는 `pick_and_load_graph_document`처럼 의도를 좁힌 command를 둔다. 파일 크기 상한, UTF-8 여부, `.json` 확장자 검사는 application service가 담당한다.

JavaScript에서 dialog와 `@tauri-apps/plugin-fs`를 직접 조합하는 방식도 가능하다. 공식 dialog 구현은 선택된 경로를 실행 중인 filesystem/asset scope에 추가한다. 그러나 공식 구현 역시 보안이 사용 편의성보다 중요하면 dedicated command를 권한다. [Tauri dialog 공식 소스](https://github.com/tauri-apps/plugins-workspace/blob/v2/plugins/dialog/guest-js/index.ts), [Tauri capabilities](https://v2.tauri.app/security/capabilities/)

전체 홈 디렉터리나 `**/*`에 read 권한을 주는 capability는 피한다. Tauri 2의 capability와 scope는 webview마다 노출되는 command 및 접근 경로를 제한하기 위한 보안 경계다. [Tauri capabilities](https://v2.tauri.app/security/capabilities/), [Tauri plugin permissions](https://v2.tauri.app/learn/security/using-plugin-permissions/)

### 3. node가 로컬 이미지를 표시하는 경우: asset protocol은 그때만 사용

그래프 JSON을 Tauri command가 문자열로 반환하는 기본 흐름에는 asset protocol이 필요 없다. node가 resource 폴더의 이미지나 사용자가 고른 로컬 이미지를 직접 표시해야 할 때만 `convertFileSrc`, `assetProtocol.enable`, CSP의 `img-src` 및 `$RESOURCE/graph-assets/**/*`처럼 좁은 scope를 함께 설정한다. asset protocol도 허용 scope 밖의 파일은 차단하므로 broad scope를 주지 않는다. [Tauri asset protocol scope](https://v2.tauri.app/security/asset-protocol/), [Tauri convertFileSrc](https://v2.tauri.app/reference/javascript/api/namespacecore/#convertfilesrc)

## 데이터 계약

원본 JSON은 React Flow의 `Node`와 `Edge` 타입을 그대로 저장하지 않는다. `position`, `selected`, `measured` 같은 렌더러 상태를 도메인 데이터와 섞으면 라이브러리 변경과 화면 배치가 파일 형식을 지배하게 된다. 대신 버전형 도메인 계약을 정의하고 별도 mapper가 React Flow 객체를 만든다.

권장 최소 형식은 다음과 같다.

```json
{
  "version": 1,
  "nodes": [
    {
      "id": "source",
      "kind": "system",
      "label": "Static data"
    },
    {
      "id": "viewer",
      "kind": "screen",
      "label": "Graph viewer"
    }
  ],
  "edges": [
    {
      "id": "source-viewer",
      "source": "source",
      "target": "viewer",
      "label": "renders"
    }
  ],
  "layout": {
    "direction": "LR"
  }
}
```

파일이 의도한 수동 배치 좌표를 이미 갖는다면 node에 선택적인 `position`을 둘 수 있고 Dagre 의존성을 생략할 수 있다. 위치가 없는 node만 자동 배치할지, 좌표가 하나라도 없으면 전체를 재배치할지는 `version: 1` 계약에서 한 가지로 고정한다. 위 최소 형식처럼 관계만 저장하는 경우에는 모든 node를 Dagre로 배치한다.

검증 규칙은 두 층으로 나눈다.

- Zod 구조 검증: `version`, 배열, 문자열, 허용된 `kind`, `layout.direction`을 검사하고 `z.infer`로 `GraphDocument` 타입을 만든다. `safeParse`를 사용하면 앱을 중단시키지 않고 오류 상태를 UI에 전달할 수 있다. Zod는 TypeScript 우선 런타임 schema validation과 정적 타입 추론을 함께 제공한다. [Zod introduction](https://zod.dev/), [Zod package guide](https://zod.dev/packages/zod)
- 도메인 의미 검증: node/edge ID 중복, `source`와 `target`이 실제 node ID를 참조하는지, 허용 개수와 파일 버전을 확인한다. 이 로직은 `entities/graph/model`에 두고 화면이나 Tauri command에 두지 않는다.

Zod 4의 `z.toJSONSchema()`로 사용자용 JSON Schema를 생성할 수 있으므로, 데이터 파일을 외부에 공개할 때 editor 자동 완성용 schema를 빌드 산출물로 추가할 수 있다. MVP에는 생성 파이프라인까지 넣지 않아도 된다. [Zod JSON Schema](https://zod.dev/json-schema)

## 데이터 흐름과 아키텍처 경계

Rust는 파일의 위치·권한·읽기 실패를 처리하고 UTF-8 텍스트를 반환한다. React는 JSON 계약의 유일한 런타임 검증자이며, 검증된 도메인 데이터를 React Flow용 view model로 변환한다. 이렇게 하면 Rust `serde` 모델과 Zod schema를 수작업으로 이중 관리하지 않는다. Rust가 향후 그래프 의미를 직접 소비하게 될 때만 authoritative schema를 Rust로 옮기거나 코드 생성을 도입한다.

```mermaid
flowchart LR
    RESOURCE[Bundled JSON resource] --> FS[FileGraphDocumentReader<br/>infrastructure]
    DIALOG[Native file dialog<br/>optional inbound] --> USECASE[LoadGraphDocument<br/>application]
    FS -. implements .-> PORT[GraphDocumentReader<br/>port]
    USECASE --> PORT
    COMMAND[Tauri command<br/>inbound] --> USECASE
    PAGE[GraphViewerPage<br/>page] --> FEATURE[OpenGraphDocument<br/>feature]
    FEATURE --> BRIDGE[Tauri API bridge<br/>shared/api]
    BRIDGE --> COMMAND
    COMMAND --> RAW[UTF-8 JSON text]
    RAW --> SCHEMA[Zod schema + domain validation<br/>entity]
    SCHEMA --> MAPPER[React Flow mapper<br/>entity]
    MAPPER --> LAYOUT[Dagre layout<br/>entity]
    LAYOUT --> CANVAS[ReactFlow canvas<br/>entity UI]
```

경계별 책임은 다음과 같다.

- `inbound`: Tauri command 입력·출력 변환, 필요하면 native dialog 호출. 파일 읽기와 그래프 규칙을 직접 구현하지 않는다.
- `application`: “기본 그래프 문서 로드”, “선택한 그래프 문서 로드” use case, 파일 크기 등 애플리케이션 정책.
- `ports`: `GraphDocumentReader` interface.
- `infrastructure`: resource 경로 해석과 `std::fs` 읽기.
- `entities/graph`: 데이터 schema, 의미 검증, React Flow 타입, layout mapper, graph UI.
- `features/open-graph-document`: 파일 열기 동작과 loading/error 상태.
- `pages/graph-viewer`: toolbar, 상태 패널, canvas를 조합한다.

## React Flow 구성

`ReactFlow`의 최소 구성은 `nodes`, `edges`, `nodeTypes`, `fitView`, `Background`, `Controls`다. 공식 quick start에 따라 전역 CSS에서 Tailwind CSS 다음에 `@xyflow/react/dist/style.css`를 import하고, canvas 부모에 명시적인 width와 height를 줘야 한다. 특히 공식 문서는 Tailwind CSS 4에서는 React Flow stylesheet를 Tailwind 뒤에 배치하라고 명시한다. [React Flow Quick Start](https://reactflow.dev/learn)

도메인별 표현이 필요하면 `kind`를 React Flow `type`으로 mapping하고 custom node를 사용한다. React Flow는 custom node를 일반 React component로 만들고 `nodeTypes`에 등록하는 방식을 권장하며, TypeScript의 `Node<Data, Type>` union으로 node data를 안전하게 좁힐 수 있다. `nodeTypes`는 component 밖의 상수로 선언한다. [React Flow custom nodes](https://reactflow.dev/learn/customization/custom-nodes), [React Flow TypeScript](https://reactflow.dev/learn/advanced-use/typescript)

첫 버전의 자동 배치는 고정 node 크기와 Dagre `rankdir: "LR"` 또는 `"TB"`를 사용한다. Dagre는 node의 width와 height를 입력받아 중심점 좌표를 반환하므로 React Flow의 좌상단 position으로 변환해야 한다. 공식 React Flow 예제도 이 방식으로 정적 layout을 계산한다. [React Flow Dagre example](https://reactflow.dev/examples/layout/dagre), [Dagre layout configuration](https://github.com/dagrejs/dagre/wiki#configuring-the-layout)

노드 내용 때문에 크기가 동적으로 바뀌어야 한다면 React Flow가 node 측정을 끝낸 뒤 `useNodesInitialized()`를 기준으로 layout을 한 번 재계산한다. 처음부터 복잡한 동적 layout loop를 만들지 않는다. [React Flow useNodesInitialized](https://reactflow.dev/api-reference/hooks/use-nodes-initialized)

읽기 전용 MVP에서는 React local state 또는 `useNodesState`/`useEdgesState`면 충분하다. React Flow 공식 문서도 local component state로 시작할 수 있다고 설명하며, Zustand는 개별 node와 여러 component가 graph state를 함께 갱신해 prop 전달이 복잡해질 때 도입하는 선택지다. [React Flow state management](https://reactflow.dev/learn/advanced-use/state-management), [useNodesState](https://reactflow.dev/api-reference/hooks/use-nodes-state)

## Dagre와 ELK 선택 기준

| 요구 | Dagre | ELK/elkjs |
| --- | --- | --- |
| 단순 방향 그래프·트리 | 권장 | 가능하지만 과함 |
| 설정 난이도 | 낮음 | 높음 |
| 실행 모델 | 동기 | 비동기 Promise |
| node 크기 반영 | 가능 | 가능 |
| compound/sub-flow | 외부 연결이 있는 sub-flow에 알려진 제약 | 강함 |
| edge routing·여러 port | 제한적 | 강함 |
| UI thread 분리 | 보통 불필요 | Web Worker 지원 |

React Flow는 Dagre를 간단한 drop-in 해법, ELK를 매우 설정 가능한 대신 가장 복잡한 해법으로 설명한다. 따라서 Dagre로 시작하고 다음 조건 중 하나가 실제 fixture에서 확인될 때 `GraphLayoutEngine` interface 뒤의 adapter만 elkjs로 교체한다. [React Flow layouting overview](https://reactflow.dev/learn/layouting/layouting)

- compound graph와 외부 연결을 동시에 정확히 배치해야 한다.
- node마다 여러 handle/port가 있고 port 순서와 방향이 중요하다.
- 직교 edge routing이나 교차 최소화 옵션이 필요하다.
- 큰 layout 계산이 UI를 멈춰 Web Worker가 필요하다.

elkjs는 방향과 port가 있는 node-link diagram에 적합한 layer-based algorithm, 풍부한 layout option, Promise API와 Web Worker 실행을 제공한다. 이 장점이 필요해지기 전에는 bundle과 설정 복잡도를 감수할 이유가 없다. [elkjs 공식 저장소](https://github.com/kieler/elkjs), [ELK reference](https://eclipse.dev/elk/reference.html)

## 권장 디렉터리 구조

새 파일을 실제로 추가할 때의 목표 구조다. 현재 파일을 한 번에 모두 만들 필요는 없다.

```mermaid
flowchart TB
    ROOT[project]
    ROOT --> REACT[src]
    ROOT --> TAURI[src-tauri]
    REACT --> APP[app/providers<br/>react-flow-provider.tsx]
    REACT --> PAGES[pages/graph-viewer/ui<br/>graph-viewer-page.tsx]
    REACT --> FEATURES[features/open-graph-document<br/>api · model · ui · index.ts]
    REACT --> ENTITIES[entities/graph]
    ENTITIES --> MODEL[model<br/>schema · types · validation]
    ENTITIES --> LIB[lib<br/>React Flow mapper · Dagre layout]
    ENTITIES --> UI[ui<br/>graph-canvas · graph-node]
    REACT --> SHARED[shared<br/>api/tauri.ts · lib/result.ts]
    REACT --> COMPONENTS[components/ui<br/>shadcn primitives]
    TAURI --> RESOURCES[resources/graphs<br/>default.graph.json]
    TAURI --> RUST[src]
    RUST --> DOMAIN[domain<br/>graph_document.rs]
    RUST --> APPLICATION[application<br/>load_graph_document.rs]
    RUST --> PORTS[ports<br/>graph_document_reader.rs]
    RUST --> INFRA[infrastructure<br/>file_graph_document_reader.rs]
    RUST --> INBOUND[inbound<br/>tauri_commands.rs]
    RUST --> ROOTFILE[lib.rs<br/>composition root]
```

FSD 의존 방향은 `pages -> features -> entities -> shared`를 유지한다. `entities/graph`는 Tauri API를 import하지 않고, `features/open-graph-document`가 `shared/api/tauri.ts`와 graph entity의 public API를 조합한다. shadcn registry component는 기존 규칙대로 `components/ui`에 두고, `GraphNode`처럼 재사용할 사용자 UI는 Storybook의 atomic design category에 등록한다.

Rust에서는 application이 `GraphDocumentReader` port에만 의존하고 `file_graph_document_reader`가 이를 구현한다. `lib.rs`는 adapter와 service를 조립하며, Tauri command는 service 호출과 오류 DTO 변환만 담당한다.

## 단계적 구현안

### 1단계: 데이터 계약과 fixture

- `version: 1` JSON 형식과 기본 fixture를 만든다.
- Zod schema test에 정상 파일, JSON 문법 오류, 중복 node ID, dangling edge, 미지원 version을 넣는다.
- file size와 node/edge 개수 상한을 먼저 정해 비정상 파일이 UI를 점유하지 못하게 한다.

완료 기준: fixture가 schema 및 의미 검증을 통과하고 잘못된 fixture마다 사용자가 이해할 오류가 반환된다.

### 2단계: Rust resource adapter

- `bundle.resources`에 기본 JSON을 등록한다.
- port, application service, filesystem adapter, 좁은 `load_default_graph_document` command를 만든다.
- adapter unit test에는 임시 파일이나 fixture 경로를 주입하고, Tauri command에는 business rule을 넣지 않는다.

완료 기준: 개발 실행과 Tauri bundle 실행에서 같은 기본 문서 텍스트를 로드한다.

### 3단계: mapper, Dagre, React Flow canvas

- 검증된 `GraphDocument`를 typed `Node`/`Edge` union으로 mapping한다.
- 고정 node 크기로 Dagre layout을 한 번 계산한다.
- `ReactFlow`, `Background`, `Controls`, `fitView`와 최소 custom node를 렌더링한다.
- schema, mapper, layout은 Vitest로 검증하고 custom node는 Storybook에 등록한다.

완료 기준: 기본 JSON만 바꾸면 코드 수정 없이 node/edge와 label이 화면에 반영된다.

### 4단계: 로딩·빈 상태·오류 UX

- page가 loading, success, empty, parse error, read error 상태를 명시적으로 표현한다.
- 오류에는 파일명, 실패 위치 또는 필드 경로, 해결 힌트를 표시하되 내부 절대 경로 전체는 불필요하게 노출하지 않는다.
- toolbar와 오류 panel은 기존 shadcn/ui primitive를 재사용한다.

완료 기준: 잘못된 파일로도 빈 화면이나 앱 crash가 발생하지 않는다.

### 5단계: 외부 파일 열기와 확장

- 실제 사용자 요구가 확인되면 Rust dialog 기반 `pick_and_load_graph_document`를 추가한다.
- 마지막 파일 자동 재열기가 필요할 때만 persisted scope 또는 app 설정 저장을 검토한다.
- 실제 graph fixture로 측정한 뒤에만 Zustand, ELK, Web Worker, node virtualization에 투자한다.

완료 기준: 사용자가 선택한 JSON만 읽을 수 있고 broad filesystem capability가 없다.

## 성능 기준

초기부터 별도 최적화 라이브러리를 추가할 필요는 없지만 다음 기본 규칙은 지킨다.

- `nodeTypes`, `edgeTypes`는 render 바깥 상수로 두고 custom node는 `React.memo`를 적용한다.
- handler는 `useCallback`, option object는 `useMemo` 또는 module constant로 안정화한다.
- node drag 때 전체 `nodes` 배열을 구독하는 sidebar를 만들지 않는다.
- 큰 트리는 필요할 때만 펼치고, shadow·gradient·edge animation을 남용하지 않는다.

React Flow 공식 성능 가이드는 node 이동이 잦은 state update를 만들기 때문에 component, function, object reference의 memoization과 전체 nodes/edges 구독 회피를 권한다. [React Flow performance](https://reactflow.dev/learn/advanced-use/performance)

성능 검증은 임의의 추측 대신 실제 데이터 크기를 대표하는 fixture로 한다. 예를 들어 100, 500, 1,000 node fixture에서 파일 읽기, 검증, layout, 첫 화면 표시 시간을 각각 측정한다. Dagre가 목표 응답 시간을 넘거나 복합 graph 품질이 부족할 때만 ELK/Web Worker로 넘어간다.

## 피해야 할 과잉설계

- React Flow의 내부 `Node[]`/`Edge[]`를 원본 데이터 계약으로 사용하지 않는다.
- 같은 JSON 계약을 Rust `serde`와 Zod 양쪽에서 독립적으로 수작업 검증하지 않는다.
- 첫 버전에 JSON, YAML, CSV, GraphML을 모두 지원하지 않는다. JSON 하나로 시작한다.
- 읽기 전용 graph에 Redux/Zustand, TanStack Query, database, ORM, GraphQL을 추가하지 않는다.
- Dagre로 충분한지 확인하기 전에 ELK와 Web Worker를 넣지 않는다.
- layout을 Rust와 TypeScript 양쪽에서 계산하지 않는다.
- Tauri capability에 홈 디렉터리 또는 `**/*` read scope를 주지 않는다.
- Tauri command가 임의 경로를 받아 그대로 `std::fs::read_to_string`하도록 만들지 않는다.
- 매 node drag마다 자동 layout을 재실행하지 않는다. 데이터가 로드되거나 사용자가 “자동 정렬”을 요청할 때만 실행한다.
- 편집과 저장 요구가 생기기 전에 undo/redo, autosave, save/restore format을 설계하지 않는다. React Flow의 `toObject`는 화면 상태 저장이 실제 요구가 될 때 사용할 수 있다. [React Flow save and restore](https://reactflow.dev/examples/interaction/save-and-restore)

## 의사결정 요약

```mermaid
flowchart TD
    START[정적 JSON 그래프] --> SOURCE{데이터 출처}
    SOURCE -->|앱과 함께 배포| RESOURCE[Tauri bundled resource]
    SOURCE -->|사용자가 선택| DIALOG[Tauri native dialog]
    RESOURCE --> VALIDATE[Zod + 의미 검증]
    DIALOG --> VALIDATE
    VALIDATE --> SHAPE{그래프 요구}
    SHAPE -->|단순 방향/트리| DAGRE[Dagre]
    SHAPE -->|compound/ports/routing| ELK[ELK 검토]
    DAGRE --> FLOW[React Flow]
    ELK --> FLOW
    FLOW --> STATE{여러 feature가 편집?}
    STATE -->|아니오| LOCAL[Local React state]
    STATE -->|예| ZUSTAND[Zustand 검토]
```

현재 요구에는 `Tauri resource -> Rust port/use case/adapter -> Zod -> domain mapper -> Dagre -> React Flow`가 가장 작은 완성형이다. 외부 파일 dialog, Zustand, ELK는 요구가 확인될 때 독립적으로 추가할 수 있도록 seam만 남긴다.

## 주요 1차 출처

- [React Flow Quick Start](https://reactflow.dev/learn): 설치, 필수 stylesheet, container 크기, Tailwind CSS 4 import 순서.
- [React Flow TypeScript](https://reactflow.dev/learn/advanced-use/typescript): typed node/edge와 custom type union.
- [React Flow layouting overview](https://reactflow.dev/learn/layouting/layouting): Dagre와 ELK의 기능 및 복잡도 비교.
- [React Flow Dagre example](https://reactflow.dev/examples/layout/dagre): 고정 node 크기, 중심 좌표 변환, 정적 layout 구현.
- [React Flow performance](https://reactflow.dev/learn/advanced-use/performance): memoization, store 구독, 큰 graph 렌더링 지침.
- [Tauri embedding additional files](https://v2.tauri.app/develop/resources/): `bundle.resources`와 resource 경로 해석.
- [Tauri file system plugin](https://v2.tauri.app/plugin/file-system/): Rust 파일 API 선택, path scope와 capability, resource 쓰기 제약.
- [Tauri dialog plugin](https://v2.tauri.app/plugin/dialog/): native file selector와 반환 경로.
- [Zod 공식 문서](https://zod.dev/): Zod 4, runtime validation, 타입 추론, TypeScript 요구사항.
- [Dagre 공식 문서](https://github.com/dagrejs/dagre/wiki): directed graph layout, node 크기와 layout option.
- [elkjs 공식 저장소](https://github.com/kieler/elkjs): ELK JSON, Promise API, layout option과 Web Worker.
- [ELK reference](https://eclipse.dev/elk/reference.html): ELK algorithm 및 option reference.
