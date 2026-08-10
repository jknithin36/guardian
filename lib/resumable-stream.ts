import { after } from "next/server";
import { createResumableStreamContext } from "resumable-stream";

export function getResumableStreamContext() {
  return createResumableStreamContext({
    waitUntil: after,
  });
}

// this file is used to connect AI SDK streaming to redis  so a answer can continue after refresh.

// after is a next.js function

// This file is the Redis stream bridge.
