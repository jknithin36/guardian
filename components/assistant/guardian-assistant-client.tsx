"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  BubbleChatSparkIcon,
  MessageOutgoing01Icon,
  RefreshIcon,
} from "@hugeicons/core-free-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type ChatData = {
  id: string;
  messages: UIMessage[];
  activeStreamId?: string | null;
};

function getMessageText(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("");
}

async function createChat() {
  const response = await fetch("/api/assistant/chats", {
    method: "POST",
  });

  if (!response.ok) {
    throw new Error("Could not create assistant chat.");
  }

  return (await response.json()) as ChatData;
}

async function readChat(chatId: string) {
  const response = await fetch(`/api/assistant/chats/${chatId}`);

  if (!response.ok) {
    throw new Error("Could not load assistant chat.");
  }

  return (await response.json()) as ChatData;
}

export function GuardianAssistantClient({
  initialChatId,
}: {
  initialChatId: string | null;
}) {
  const router = useRouter();
  const [chatData, setChatData] = useState<ChatData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function startNewChat() {
    setLoadError(null);
    const chat = await createChat();
    setChatData(chat);
    router.replace(`/dashboard/assistant?chatId=${chat.id}`);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadChat() {
      try {
        setLoadError(null);
        const chat = initialChatId ? await readChat(initialChatId) : await createChat();

        if (cancelled) return;

        setChatData(chat);

        if (!initialChatId) {
          router.replace(`/dashboard/assistant?chatId=${chat.id}`);
        }
      } catch {
        if (!cancelled) {
          setLoadError("Assistant chat could not be loaded.");
        }
      }
    }

    void loadChat();

    return () => {
      cancelled = true;
    };
  }, [initialChatId, router]);

  if (loadError) {
    return (
      <AssistantShell onNewChat={() => void startNewChat()}>
        <div className="flex min-h-[24rem] items-center justify-center rounded-lg border border-dashed p-6 text-center">
          <div className="max-w-sm space-y-3">
            <p className="text-sm font-medium">{loadError}</p>
            <Button onClick={() => void startNewChat()}>
              <HugeiconsIcon icon={RefreshIcon} strokeWidth={1.7} />
              Retry
            </Button>
          </div>
        </div>
      </AssistantShell>
    );
  }

  if (!chatData) {
    return (
      <AssistantShell onNewChat={() => void startNewChat()}>
        <div className="flex min-h-[24rem] items-center justify-center rounded-lg border border-dashed p-6">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HugeiconsIcon
              icon={RefreshIcon}
              className="size-4 animate-spin"
              strokeWidth={1.7}
            />
            Loading assistant
          </div>
        </div>
      </AssistantShell>
    );
  }

  return (
    <AssistantShell onNewChat={() => void startNewChat()}>
      <AssistantConversation chatData={chatData} />
    </AssistantShell>
  );
}

function AssistantShell({
  children,
  onNewChat,
}: {
  children: React.ReactNode;
  onNewChat: () => void;
}) {
  return (
    <div className="mx-auto flex h-[calc(100vh-8rem)] min-h-[34rem] max-w-5xl flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
            <Image
              src="/bat.png"
              alt="Guardian Assistant"
              width={40}
              height={40}
              className="size-10 object-contain"
              priority
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold">Guardian Assistant</h1>
              <Badge variant="secondary">
                <HugeiconsIcon icon={BubbleChatSparkIcon} strokeWidth={1.7} />
                Live records
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Ask about patient info, medications, appointments, or admin ward analytics.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={onNewChat}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.7} />
          New chat
        </Button>
      </header>

      {children}
    </div>
  );
}

function AssistantConversation({ chatData }: { chatData: ChatData }) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: `/api/assistant/chats/${chatData.id}/messages`,
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            message: messages[messages.length - 1],
          },
        }),
        prepareReconnectToStreamRequest: ({ id }) => ({
          api: `/api/assistant/chats/${id}/stream`,
        }),
      }),
    [chatData.id],
  );

  const { messages, sendMessage, status, error } = useChat({
    id: chatData.id,
    messages: chatData.messages,
    resume: true,
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  function submitMessage() {
    const text = input.trim();

    if (!text || isBusy) return;

    void sendMessage({ text });
    setInput("");
  }

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, status]);

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[1fr_auto] overflow-hidden rounded-lg border bg-background">
      <div ref={scrollRef} className="min-h-0 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center">
            <div className="max-w-md space-y-2">
              <p className="text-sm font-medium">Start with a patient question.</p>
              <p className="text-sm text-muted-foreground">
                Try asking for a patient&apos;s current medications, next appointment, room, or condition.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const text = getMessageText(message);

              if (!text) return null;

              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={cn("flex", isUser ? "justify-end" : "justify-start")}
                >
                  <div
                    className={cn(
                      "max-w-[78%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-relaxed",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "border bg-muted/50",
                    )}
                  >
                    {text}
                  </div>
                </div>
              );
            })}
            {isBusy ? (
              <div className="flex justify-start">
                <div className="rounded-lg border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                  Thinking
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="border-t p-3">
        {error ? (
          <p className="mb-2 text-sm text-destructive">{error.message}</p>
        ) : null}
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                submitMessage();
              }
            }}
            placeholder="Ask Guardian Assistant..."
            className="max-h-36 min-h-11 resize-none"
            disabled={isBusy}
          />
          <Button
            size="icon-lg"
            onClick={submitMessage}
            disabled={!input.trim() || isBusy}
            aria-label="Send message"
          >
            <HugeiconsIcon icon={MessageOutgoing01Icon} strokeWidth={1.7} />
          </Button>
        </div>
      </div>
    </div>
  );
}
