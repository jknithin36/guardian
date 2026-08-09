import { readAssistantChat } from "@/lib/chat-store";
import { getResumableStreamContext } from "@/lib/resumable-stream";
import { auth } from "@/lib/auth";
import { UI_MESSAGE_STREAM_HEADERS } from "ai";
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

  if (!chat || chat.activeStreamId == null) {
    return new Response(null, { status: 204 });
  }

  const streamContext = getResumableStreamContext();
  const stream = await streamContext.resumeExistingStream(chat.activeStreamId);

  if (!stream) {
    return new Response(null, { status: 204 });
  }

  return new Response(stream, {
    headers: UI_MESSAGE_STREAM_HEADERS,
  });
}
