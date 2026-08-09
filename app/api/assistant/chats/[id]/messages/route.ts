import { readAssistantChat, saveAssistantChat } from "@/lib/chat-store";
import { getResumableStreamContext } from "@/lib/resumable-stream";
import { streamGuardianAssistant } from "@/lib/assistant-agent";
import { auth } from "@/lib/auth";
import {
  createUIMessageStreamResponse,
  generateId,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { headers } from "next/headers";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });

    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = (await req.json()) as { message?: UIMessage };

    if (!body.message) {
      return Response.json(
        { error: "Request must include a message." },
        { status: 400 },
      );
    }

    const chat = await readAssistantChat({ id, userId: session.user.id });

    if (!chat) {
      return Response.json({ error: "Chat not found." }, { status: 404 });
    }

    const messages = [...chat.messages, body.message];

    await saveAssistantChat({
      id: chat.id,
      userId: session.user.id,
      messages,
      activeStreamId: null,
    });

    const result = await streamGuardianAssistant({
      messages,
      user: {
        id: session.user.id,
        email: session.user.email,
        role: session.user.role,
      },
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({
        stream: result.stream,
        originalMessages: messages,
        generateMessageId: generateId,
        onEnd: async ({ messages }) => {
          await saveAssistantChat({
            id: chat.id,
            userId: session.user.id,
            messages,
            activeStreamId: null,
          });
        },
      }),
      async consumeSseStream({ stream }) {
        const streamId = generateId();
        const streamContext = getResumableStreamContext();

        await streamContext.createNewResumableStream(streamId, () => stream);

        await saveAssistantChat({
          id: chat.id,
          userId: session.user.id,
          activeStreamId: streamId,
        });
      },
    });
  } catch (error) {
    console.error("Assistant message route error:", error);
    return Response.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
