# Guardian Assistant Backend

This document explains the current backend architecture for Guardian Assistant.
Use it as context before changing the assistant frontend or backend.

## Purpose

The assistant backend handles:

- authenticated assistant chats
- per-user chat ownership
- saved AI SDK `UIMessage[]` history
- streaming assistant responses
- Redis-backed resume streams
- patient access checks
- admin-only aggregate database analysis

The backend is designed so the browser does not own the conversation. The server owns the chat record, message history, and active stream pointer.

## Core Files

Read these files in this order:

```txt
1. db/schema.ts
2. lib/chat-store.ts
3. lib/resumable-stream.ts
4. lib/assistant-agent.ts
5. app/api/assistant/chats/route.ts
6. app/api/assistant/chats/[id]/route.ts
7. app/api/assistant/chats/[id]/messages/route.ts
8. app/api/assistant/chats/[id]/stream/route.ts
```

## Database Table

The assistant uses this table in `db/schema.ts`:

```txt
assistant_chats
```

Important columns:

```txt
id                chat/conversation id
user_id           owner user id
messages          saved AI SDK UIMessage[] conversation
active_stream_id  Redis/resumable-stream id while an answer is running
created_at        creation time
updated_at        last update time
```

`messages` is `jsonb` and typed as `UIMessage[]`.

`active_stream_id` is `null` when no response is currently running.

## Backend Routes

### Create Chat

```txt
POST /api/assistant/chats
```

Creates a new empty assistant chat for the current logged-in user.

Returns:

```json
{
  "id": "chat-id",
  "messages": []
}
```

The frontend should use this server-created id. Do not invent chat ids in the browser.

### Read Chat

```txt
GET /api/assistant/chats/[id]
```

Loads one chat if it belongs to the current logged-in user.

Returns:

```json
{
  "id": "chat-id",
  "messages": [],
  "activeStreamId": null
}
```

The route reads by `id + userId`, not by id alone.

### Send Message

```txt
POST /api/assistant/chats/[id]/messages
```

Starts a new assistant response.

Request body:

```json
{
  "message": {
    "id": "message-id",
    "role": "user",
    "parts": [{ "type": "text", "text": "question" }]
  }
}
```

Flow:

```txt
1. authenticate user
2. load chat by id + userId
3. append user message to saved messages
4. save messages and clear old activeStreamId
5. call streamGuardianAssistant()
6. return AI SDK UI message stream
7. save activeStreamId for Redis resume
8. on stream end, save final messages and clear activeStreamId
```

This is the main assistant backend route.

### Resume Stream

```txt
GET /api/assistant/chats/[id]/stream
```

Resumes an active stream after refresh/reconnect.

Flow:

```txt
1. authenticate user
2. load chat by id + userId
3. if activeStreamId is null, return 204
4. resume Redis stream by activeStreamId
5. if stream exists, return 200 text/event-stream
6. if stream cannot resume, return 204
```

This route does not start a new AI response. It only resumes an existing active response.

## Library Files

### `lib/chat-store.ts`

Safe database access layer for assistant chats.

Functions:

```txt
createAssistantChat(userId)
readAssistantChat({ id, userId })
saveAssistantChat({ id, userId, messages?, activeStreamId? })
```

Important security rule:

```txt
Always read/update chats by chat id + current user id.
```

This prevents users from reading or updating another user's chat.

### `lib/resumable-stream.ts`

Creates the Redis-backed resumable stream context:

```ts
createResumableStreamContext({
  waitUntil: after,
})
```

It uses `REDIS_URL` from `.env`.

Required format:

```env
REDIS_URL=rediss://default:password@host.upstash.io:6379
```

Do not use the full Upstash CLI command as `REDIS_URL`.

Wrong:

```env
REDIS_URL=redis-cli --tls -u redis://...
```

Right:

```env
REDIS_URL=rediss://default:password@host.upstash.io:6379
```

### `lib/assistant-agent.ts`

Defines the Guardian Assistant behavior.

It receives:

```txt
messages: UIMessage[]
user: { id, email, role }
```

It returns:

```txt
streamText(...) result
```

The assistant uses `gpt-4.1-mini` through `@ai-sdk/openai`.

Current tools:

```txt
getPatientMedications
getPatientInfo
getPatientAppointments
queryDatabase
```

Patient tools use `canAccessPatient()`.

A user can access a patient if:

```txt
1. user is admin
2. user is assigned doctor
3. user is assigned nurse
4. user's email matches patient.guardianEmail
```

`queryDatabase` is admin-only and uses `readonlyDb`.

## Storage Model

Postgres stores permanent chat state:

```txt
messages
activeStreamId pointer
```

Redis stores temporary active stream data:

```txt
stream chunks while response is running
```

When the stream finishes:

```txt
messages are saved in Postgres
activeStreamId is cleared
```

## Resume Stream Lifecycle

Normal send:

```txt
frontend POST /messages
backend saves user message
backend starts AI stream
backend saves activeStreamId
backend copies stream into Redis
backend streams response to browser
backend saves final messages on end
backend clears activeStreamId on end
```

Refresh during stream:

```txt
frontend keeps chatId in URL
frontend loads chat
frontend useChat({ resume: true }) calls GET /stream
backend reads activeStreamId
backend resumes Redis stream
browser continues receiving answer
```

Successful resume logs previously showed:

```txt
activeStreamId: "..."
resumed: true
GET /api/assistant/chats/[id]/stream 200
```

## Environment Variables

Required for assistant backend:

```env
DATABASE_URL=...
DATABASE_URL_READONLY=...
OPENAI_API_KEY=...
REDIS_URL=rediss://default:password@host.upstash.io:6379
```

The Upstash REST variables can exist, but the current implementation does not use them:

```env
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

## Current Frontend Contract

The current frontend should:

```txt
1. create/load a chat
2. keep chatId in URL
3. call POST /api/assistant/chats/[id]/messages with only the newest message
4. use resume: true
5. reconnect with GET /api/assistant/chats/[id]/stream
```

The assistant UI currently renders text parts only.

It does not yet render:

```txt
tables
charts
pagination
structured tool result cards
markdown
```

The backend tools can return structured data internally, but rich UI data parts are not yet intentionally streamed to the frontend.

## Current Status

The backend is working for:

```txt
text chat
message persistence
authenticated chat ownership
AI SDK streaming
Redis-backed resume streams
patient lookup tools
admin SQL analytics
```

Known limitation:

```txt
No explicit rich UI data-part protocol yet.
```

Add that later if the frontend should render tables, charts, or structured cards.
