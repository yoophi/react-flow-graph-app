import { invoke } from "@tauri-apps/api/core";

export async function greetFromNative(name: string): Promise<string> {
  if (!("__TAURI_INTERNALS__" in window)) {
    return `안녕하세요, ${name}님. 브라우저 프리뷰가 정상 동작 중입니다.`;
  }

  return invoke<string>("greet", { name });
}
