import { type FormEvent, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { greetFromNative } from "@/shared/api/tauri";

export function NativeGreetingForm() {
  const [name, setName] = useState("Builder");
  const [message, setMessage] = useState(
    "이 입력은 Rust application service까지 연결됩니다.",
  );
  const [isPending, setIsPending] = useState(false);

  async function submitGreeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);

    try {
      setMessage(await greetFromNative(name.trim() || "Builder"));
    } catch (error) {
      setMessage(`네이티브 호출에 실패했습니다: ${String(error)}`);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={submitGreeting}>
      <Label htmlFor="builder-name">Native bridge smoke test</Label>
      <div className="flex gap-2">
        <Input
          id="builder-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="이름을 입력하세요"
        />
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight aria-hidden="true" />
          )}
          <span className="sr-only">인사 요청</span>
        </Button>
      </div>
      <p className="min-h-10 rounded-lg border border-dashed bg-muted/45 px-3 py-2 text-xs leading-5 text-muted-foreground">
        {message}
      </p>
    </form>
  );
}
