import { createAssistantChat } from "@/lib/chat-store";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const chat = await createAssistantChat(session.user.id);

  return Response.json({
    id: chat.id,
    messages: chat.messages,
  });
}

/**
 * When We need a Fresh Conversatin we call this route - Empty New chat
 * Get the currrent Session
 * Edge Case - Reject unautentcated users
 * Create a Empty Chat
 * Return ChatId to Frontend
 */
