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
