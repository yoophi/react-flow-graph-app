## Frontend Architecture

- Write frontend code under `src` using Feature-Sliced Design.
- Keep application composition in `app`, screen-level UI in `pages`, user interactions in `features`, and domain code in `entities`.
- Keep cross-domain utilities in `shared` and shadcn/ui registry components in `components/ui`.
- Import application source through the `@/*` alias.
- Register reusable UI in Storybook using atomic design categories.

## Tauri Backend Architecture

- Write backend code under `src-tauri/src` using hexagonal architecture.
- Keep pure models in `domain`, use cases in `application`, Tauri commands in `inbound`, port definitions in `ports`, and adapter implementations in `infrastructure`.
- Do not put business rules or persistence directly in Tauri commands.

## Documentation

- Write project documentation in Korean with English file names.
- Use Mermaid syntax for every diagram or graph in documentation.

<!-- SPECKIT START -->
For additional context about technologies to be used, project structure,
shell commands, and other important information, read `specs/001-graph-data-contract/plan.md`.
<!-- SPECKIT END -->
