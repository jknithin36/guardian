/**
 * Accept the new User message, run the Assisnat, stream the answer,save the conversation and prepare resume stream support.
 * check the user logged-in
 * read chatId from the url
 * read the new User message form request body
 * Load the chat form databse
 * save the user message
 * start the Ai stream
 * convert ai stream to Ai sdk Ui Stream
 * save activeStreamId for resume
 * save final message when stream ends
 *
 * two kinds of storage happeing here
 * postgres -- permanent chat messages
 * redis Temporary active stream chunks
 */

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

        await saveAssistantChat({
          id: chat.id,
          userId: session.user.id,
          activeStreamId: streamId,
        });

        try {
          const streamContext = getResumableStreamContext();

          await streamContext.createNewResumableStream(streamId, () => stream);
        } catch (error) {
          console.error("Resumable stream error:", error);

          await saveAssistantChat({
            id: chat.id,
            userId: session.user.id,
            activeStreamId: null,
          });
        }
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
