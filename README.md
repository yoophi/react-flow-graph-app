# React Flow Graph App

`agentic-workspace`의 데스크톱 앱 구성을 바탕으로 만든 Tauri 2 + React 19 + shadcn/ui 베이스 스켈레톤입니다.

## 시작하기

```bash
pnpm install
pnpm tauri:dev
```

브라우저에서 프런트엔드만 실행하려면 `pnpm dev`, 프로덕션 빌드는 `pnpm build`, 네이티브 번들은 `pnpm tauri:build`를 사용합니다.

## 구성

- React 19, TypeScript, Vite 7
- Tailwind CSS 4와 shadcn/ui `radix-nova`
- Tauri 2와 Rust 2024 edition
- Vitest와 Storybook
- 프런트엔드 Feature-Sliced Design
- Tauri 백엔드 hexagonal architecture

```mermaid
flowchart LR
    UI[React pages/features] --> API[shared/api]
    API --> CMD[Tauri inbound commands]
    CMD --> APP[application services]
    APP --> DOMAIN[domain]
    APP --> PORTS[ports]
    PORTS --> INFRA[infrastructure adapters]
```

## 아키텍처 규칙

### React: Feature-Sliced Design

프런트엔드 코드는 `src` 아래에서 Feature-Sliced Design을 따릅니다.

- `app`: 애플리케이션 진입점, 전역 provider, 라우팅과 화면 조합
- `pages`: 라우트에 대응하는 화면 단위 UI
- `features`: 사용자의 행동과 비즈니스 상호작용
- `entities`: 도메인 모델, 도메인 API adapter와 도메인 UI
- `shared`: 특정 도메인에 종속되지 않는 API, 유틸리티와 공용 UI
- `components/ui`: shadcn/ui registry가 생성한 primitive component

의존성은 상위 계층에서 하위 계층으로만 향해야 합니다.

```mermaid
flowchart LR
    APP[app] --> PAGES[pages]
    PAGES --> FEATURES[features]
    PAGES --> ENTITIES[entities]
    PAGES --> SHARED[shared]
    FEATURES --> ENTITIES
    FEATURES --> SHARED
    ENTITIES --> SHARED
    SHADCN[components/ui] --> SHARED_UTIL[lib/utils]
```

- 하위 계층에서 `app`, `pages` 같은 상위 계층을 import하지 않습니다.
- 같은 계층의 서로 다른 slice를 직접 결합하지 않습니다.
- 화면 조합은 `app`과 `pages`, 사용자 행동은 `features`, 도메인 규칙은 `entities`에 둡니다.
- 재사용 컴포넌트는 특정 화면에 결합하지 않고 Storybook에 atomic design 분류로 등록합니다.
- 애플리케이션 내부 import에는 `@/*` 별칭을 사용합니다.

### Rust: Hexagonal Architecture

Tauri 백엔드는 `src-tauri/src` 아래에서 Hexagonal Architecture를 따릅니다.

- `domain`: 순수 도메인 모델과 규칙
- `application`: use case와 application service
- `ports`: application이 외부 기능을 사용하기 위한 interface
- `inbound`: Tauri command 등 애플리케이션을 호출하는 adapter
- `infrastructure`: 파일, 데이터베이스, 네트워크 등 outbound port 구현
- `lib.rs`: adapter와 service를 조립하는 composition root

```mermaid
flowchart LR
    TAURI[Tauri commands] --> INBOUND[inbound adapters]
    INBOUND --> APPLICATION[application services]
    APPLICATION --> DOMAIN[domain]
    APPLICATION --> PORTS[ports]
    INFRA[infrastructure adapters] -. implements .-> PORTS
    INFRA --> DOMAIN
    ROOT[composition root] --> INBOUND
    ROOT --> INFRA
```

- `domain`은 Tauri, 파일시스템, 네트워크, JSON 저장 방식에 의존하지 않습니다.
- `ports`에는 interface만 두고 구현은 `infrastructure`에 둡니다.
- Tauri command는 입력 변환과 application service 호출만 담당합니다.
- 비즈니스 규칙이나 persistence 로직을 Tauri command에 직접 작성하지 않습니다.
- 외부 연동을 추가할 때는 port를 먼저 정의하고 adapter가 이를 구현하도록 합니다.

### 공통 규칙

- 프로젝트 문서는 한국어로 작성하고 파일명은 영어를 사용합니다.
- 문서의 다이어그램과 그래프는 Mermaid 문법으로 작성합니다.
- 재사용 가능한 모듈과 컴포넌트를 우선하고 화면 또는 adapter에 불필요하게 결합하지 않습니다.
