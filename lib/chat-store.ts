// A small data-access layer for assistant chat records

import { db } from "@/db";
import { assistantChats } from "@/db/schema";
import { UIMessage } from "ai";
import { and, eq } from "drizzle-orm";

/**
 * 1. create Assiatnat chat
 * Insert a new row into Assistant Chat table
 * Sets the owner to userId
 * startes messages as an Empty Array
 * Sets ActiveStreamId to null because nothing is streaming yet
 * Returns Newly created Chat
 * eg - await createAssistantChat("user-1234");
 * {
 * id : 'chat-123456',
 * "userId" : 'user-1234'
 * "messages": [],
 * "activeStreamId": null
 * }
 * used to send chat id before it can send messages
 */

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

/**
 * 2. Read Assitant Chats
 * Looks Inside Assistant Chat
 * Finds the row where id matches the chat Id
 * Also Checks user_id matches the current logged-in user.
 * Returns the chat if found
 * returns null in not found
 * even if some people guees id they cant access our date because we are also checking the current session user Id
 */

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

/**
 * 3. saveAssistantChat - used to update messages, the active Stream or both
 *
 */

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
