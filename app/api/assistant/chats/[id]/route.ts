import { readAssistantChat } from "@/lib/chat-store";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const chat = await readAssistantChat({ id, userId: session.user.id });

  if (!chat) {
    return Response.json({ error: "Chat not found." }, { status: 404 });
  }

  return Response.json({
    id: chat.id,
    messages: chat.messages,
    activeStreamId: chat.activeStreamId,
  });
}

/**
 * Load the Existing chat
 * check the session andextract user
 * Read the Dynamic Route id
 * use readAssiatnat function we created in lib folder and Load the chat safely
 * return data
 * the agent is anseersing it recives activeStreamId with redis if no just null
 */
