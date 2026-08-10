import { GuardianAssistantClient } from "@/components/assistant/guardian-assistant-client";

export default async function AssistantPage({
  searchParams,
}: {
  searchParams: Promise<{ chatId?: string | string[] }>;
}) {
  const params = await searchParams;
  const chatId = Array.isArray(params.chatId) ? params.chatId[0] : params.chatId;

  return <GuardianAssistantClient initialChatId={chatId ?? null} />;
}
