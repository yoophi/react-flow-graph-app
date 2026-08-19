import {
  Boxes,
  Braces,
  Check,
  Command,
  Component,
  GitBranch,
  MoveRight,
} from "lucide-react";

import { NativeGreetingForm } from "@/features/native-greeting/ui/native-greeting-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const foundations = [
  {
    icon: Component,
    title: "React 19 + Vite 7",
    description: "엄격한 TypeScript 설정과 @/* 경로 별칭",
  },
  {
    icon: Boxes,
    title: "shadcn/ui",
    description: "Tailwind CSS 4 기반 radix-nova 레지스트리",
  },
  {
    icon: Braces,
    title: "Tauri 2",
    description: "Rust 2024와 계층화된 command boundary",
  },
];

export function HomePage() {
  return (
    <main className="relative min-h-svh overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_68%_0%,color-mix(in_oklch,var(--accent)_42%,transparent),transparent_55%)]"
        aria-hidden="true"
      />

      <header className="relative border-b bg-background/82 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <GitBranch className="size-4.5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm leading-none font-semibold tracking-[-0.02em]">
                React Flow Graph
              </p>
              <p className="mt-1 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Desktop foundation
              </p>
            </div>
          </div>
          <Badge variant="accent">
            <span className="size-1.5 rounded-full bg-current" /> Ready
          </Badge>
        </div>
      </header>

      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1.06fr_0.94fr] lg:px-8 lg:py-20">
        <section className="enter-up flex flex-col justify-center">
          <div className="mb-6 flex items-center gap-2 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">
            <Command className="size-3.5" aria-hidden="true" />
            App skeleton / 01
          </div>
          <h1 className="max-w-2xl text-5xl leading-[0.98] font-semibold tracking-[-0.055em] text-balance sm:text-6xl">
            그래프를 위한
            <span className="block text-muted-foreground">단단한 시작점.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">
            기준 프로젝트의 도구 체계와 아키텍처를 유지하면서 제품 코드만 비워낸
            데스크톱 앱 베이스입니다. 바로 기능을 쌓을 수 있습니다.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {foundations.map((foundation, index) => (
              <div
                key={foundation.title}
                className="enter-up rounded-xl border bg-card/75 p-4 shadow-[0_16px_40px_-32px_rgba(0,0,0,0.5)] backdrop-blur"
                style={{ animationDelay: `${120 + index * 70}ms` }}
              >
                <foundation.icon className="mb-8 size-4 text-muted-foreground" aria-hidden="true" />
                <p className="text-sm font-semibold tracking-[-0.01em]">{foundation.title}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {foundation.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="enter-up" style={{ animationDelay: "160ms" }}>
          <Card className="shadow-[0_28px_90px_-50px_rgba(0,0,0,0.55)]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                  Foundation map
                </p>
                <CardTitle className="mt-1">경계가 보이는 구조</CardTitle>
              </div>
              <Badge variant="outline">v0.1.0</Badge>
            </CardHeader>

            <div className="graph-paper relative mx-4 h-64 overflow-hidden rounded-xl border bg-muted/20">
              <svg
                className="absolute inset-0 size-full text-foreground/25"
                viewBox="0 0 520 256"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M148 128 C 205 128, 205 74, 264 74" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M148 128 C 205 128, 205 182, 264 182" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M356 74 C 402 74, 402 128, 444 128" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <path d="M356 182 C 402 182, 402 128, 444 128" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>

              <GraphNode className="left-[7%] top-[42%]" label="pages" detail="composition" />
              <GraphNode className="left-[42%] top-[20%]" label="features" detail="interaction" />
              <GraphNode className="left-[42%] top-[63%]" label="shared" detail="boundary" />
              <GraphNode className="right-[5%] top-[42%]" label="Tauri" detail="native core" accent />
            </div>

            <CardContent>
              <NativeGreetingForm />
            </CardContent>

            <div className="flex flex-wrap gap-x-5 gap-y-2 border-t px-4 pt-4 text-xs text-muted-foreground">
              {["Type-safe", "Storybook-ready", "Native bridge"].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-chart-1" aria-hidden="true" />
                  {item}
                </span>
              ))}
              <span className="ml-auto flex items-center gap-1 font-medium text-foreground">
                Start building <MoveRight className="size-3.5" aria-hidden="true" />
              </span>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}

function GraphNode({
  className,
  label,
  detail,
  accent = false,
}: {
  className: string;
  label: string;
  detail: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`absolute w-24 rounded-lg border p-2.5 shadow-sm ${
        accent ? "border-accent-foreground/20 bg-accent" : "bg-card"
      } ${className}`}
    >
      <div className="mb-2 size-1.5 rounded-full bg-current opacity-50" />
      <p className="text-xs font-semibold">{label}</p>
      <p className="mt-0.5 text-[9px] tracking-wide opacity-55 uppercase">{detail}</p>
    </div>
  );
}
