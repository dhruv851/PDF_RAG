"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Doc {
  pageContent?: string;
  metadata?: {
    loc?: { pageNumber?: number };
    source?: string;
  };
}

interface IMessage {
  id: string;
  role: "assistant" | "user";
  content?: string;
  documents?: Doc[];
}

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function getFileName(source?: string) {
  if (!source) return "PDF";
  const clean = source.replaceAll("\\", "/");
  return clean.split("/").pop() || source;
}

function PdfIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path
        d="M7 3h7l3 3v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
        className="stroke-current"
        strokeWidth="1.6"
      />
      <path
        d="M14 3v4a1 1 0 0 0 1 1h4"
        className="stroke-current"
        strokeWidth="1.6"
      />
      <path
        d="M8 16h8M8 12h6"
        className="stroke-current"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

const AssistantAvatar = () => (
  <div className="h-10 w-10 shrink-0 rounded-full border bg-muted/40 flex items-center justify-center">
    <span className="text-xs font-semibold text-foreground/80">AI</span>
  </div>
);

const UserAvatar = () => (
  <div className="h-10 w-10 shrink-0 rounded-full border bg-muted/40 flex items-center justify-center">
    <span className="text-xs font-semibold text-foreground/80">U</span>
  </div>
);

/**
 * Minimal renderer:
 * - Supports fenced code blocks: ```lang ... ```
 * - Everything else renders as wrapped text (never overflows)
 */
function MessageContent({ content }: { content?: string }) {
  const text = content ?? "";
  const segments: Array<
    | { type: "text"; value: string }
    | { type: "code"; lang?: string; value: string }
  > = [];

  const re = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = re.exec(text)) !== null) {
    const start = match.index;
    const end = re.lastIndex;

    if (start > lastIndex) {
      segments.push({ type: "text", value: text.slice(lastIndex, start) });
    }

    segments.push({
      type: "code",
      lang: match[1],
      value: match[2] ?? "",
    });

    lastIndex = end;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return (
    <div className="max-w-full">
      {segments.map((seg, idx) => {
        if (seg.type === "code") {
          return (
            <pre
              key={idx}
              className={cx(
                "mt-3 max-w-full overflow-x-auto rounded-xl border bg-muted/30 p-3",
                "text-xs leading-relaxed",
              )}
            >
              <code className="whitespace-pre">{seg.value}</code>
            </pre>
          );
        }

        // Text: wrap aggressively to avoid overflow
        return (
          <div
            key={idx}
            className={cx(
              "text-sm text-foreground whitespace-pre-wrap",
              "break-words [overflow-wrap:anywhere]",
            )}
          >
            {seg.value}
          </div>
        );
      })}
    </div>
  );
}

function ReferencesCard({ docs }: { docs: Doc[] }) {
  if (!docs?.length) return null;

  return (
    <div className="mt-3 max-w-full">
      <details className="group rounded-2xl border bg-muted/20 overflow-hidden max-w-full">
        <summary className="list-none cursor-pointer select-none px-4 py-3 flex items-center justify-between">
          <div className="text-sm font-medium">
            References{" "}
            <span className="text-foreground/60">({docs.length})</span>
          </div>
          <div className="text-foreground/60 transition-transform group-open:rotate-180">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6 9l6 6 6-6"
                className="stroke-current"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </summary>

        <div className="border-t max-w-full">
          {docs.map((d, idx) => {
            const file = getFileName(d.metadata?.source);
            const page = d.metadata?.loc?.pageNumber;
            const snippet = (d.pageContent || "").trim();

            return (
              <div
                key={idx}
                className={cx(
                  "px-4 py-3 flex gap-3 max-w-full",
                  idx !== docs.length - 1 && "border-b",
                )}
              >
                <div className="h-10 w-10 shrink-0 rounded-xl border bg-background/60 flex items-center justify-center">
                  <PdfIcon className="h-5 w-5 text-foreground/70" />
                </div>

                <div className="min-w-0 flex-1 max-w-full">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="text-sm font-medium truncate">{file}</div>
                    {typeof page === "number" && (
                      <div className="text-xs text-foreground/60 shrink-0">
                        p. {page}
                      </div>
                    )}
                  </div>

                  {snippet ? (
                    <p className="mt-1 text-sm text-foreground/70 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                      {snippet}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-foreground/60 italic">
                      No content
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </details>
    </div>
  );
}

function AssistantMessage({ m }: { m: IMessage }) {
  return (
    <div className="flex gap-3 items-start max-w-full">
      <AssistantAvatar />
      <div className="min-w-0 flex-1 max-w-full">
        <div className="max-w-full rounded-2xl border bg-background/70 px-4 py-3 shadow-sm">
          <MessageContent content={m.content} />
        </div>
        {m.documents?.length ? <ReferencesCard docs={m.documents} /> : null}
      </div>
    </div>
  );
}

function UserMessage({ m }: { m: IMessage }) {
  return (
    <div className="flex justify-end gap-3 items-start max-w-full">
      <div className="min-w-0 flex-1 flex justify-end max-w-full">
        <div className="max-w-[92%] rounded-2xl bg-primary text-primary-foreground px-4 py-3 shadow-sm">
          <div className="text-sm whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {m.content || ""}
          </div>
        </div>
      </div>
      <UserAvatar />
    </div>
  );
}

const ChatComponent: React.FC = () => {
  const [message, setMessage] = React.useState("");
  const [messages, setMessages] = React.useState<IMessage[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendChatMessage = async () => {
    const text = message.trim();
    if (!text || isLoading) return;

    const userMsg: IMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMsg]);
    setMessage("");
    setIsLoading(true);

    try {
      const res = await fetch(
        `http://localhost:8000/chat?message=${encodeURIComponent(text)}`,
      );
      const data = await res.json();

      const assistantMsg: IMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data?.message ?? "",
        documents: data?.docs ?? [],
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Sorry — I couldn’t reach the server. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 pb-28">
        <div className="mx-auto w-full max-w-3xl space-y-6">
          {messages.map((m) =>
            m.role === "assistant" ? (
              <AssistantMessage key={m.id} m={m} />
            ) : (
              <UserMessage key={m.id} m={m} />
            ),
          )}

          {isLoading ? (
            <div className="flex gap-3 items-start opacity-80 max-w-full">
              <AssistantAvatar />
              <div className="min-w-0 flex-1 max-w-full">
                <div className="max-w-full rounded-2xl border bg-background/70 px-4 py-3">
                  <div className="text-sm text-foreground/70 animate-pulse">
                    Thinking…
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="sticky bottom-0 w-full border-t bg-background/85 backdrop-blur">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex gap-3">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your message here"
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendChatMessage();
              }}
            />
            <Button
              onClick={handleSendChatMessage}
              disabled={!message.trim() || isLoading}
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;
