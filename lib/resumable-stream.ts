import { after } from "next/server";
import { createResumableStreamContext } from "resumable-stream";

export function getResumableStreamContext() {
  return createResumableStreamContext({
    waitUntil: after,
  });
}
