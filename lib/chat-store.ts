import { db } from "@/db";
import { assistantChats } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import type { UIMessage } from "ai";

export type AssistantChatRecord = {
  id: string;
  userId: string;
  messages: UIMessage[];
  activeStreamId: string | null;
};

export async function createAssistantChat(userId: string) {
  const [chat] = await db
    .insert(assistantChats)
    .values({
      userId,
      messages: [],
      activeStreamId: null,
    })
    .returning({
      id: assistantChats.id,
      userId: assistantChats.userId,
      messages: assistantChats.messages,
      activeStreamId: assistantChats.activeStreamId,
    });

  return chat;
}

export async function readAssistantChat({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) {
  const [chat] = await db
    .select({
      id: assistantChats.id,
      userId: assistantChats.userId,
      messages: assistantChats.messages,
      activeStreamId: assistantChats.activeStreamId,
    })
    .from(assistantChats)
    .where(and(eq(assistantChats.id, id), eq(assistantChats.userId, userId)));

  return chat ?? null;
}

export async function saveAssistantChat({
  id,
  userId,
  messages,
  activeStreamId,
}: {
  id: string;
  userId: string;
  messages?: UIMessage[];
  activeStreamId?: string | null;
}) {
  const values: Partial<typeof assistantChats.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (messages !== undefined) {
    values.messages = messages;
  }

  if (activeStreamId !== undefined) {
    values.activeStreamId = activeStreamId;
  }

  const [chat] = await db
    .update(assistantChats)
    .set(values)
    .where(and(eq(assistantChats.id, id), eq(assistantChats.userId, userId)))
    .returning({
      id: assistantChats.id,
      userId: assistantChats.userId,
      messages: assistantChats.messages,
      activeStreamId: assistantChats.activeStreamId,
    });

  return chat ?? null;
}
