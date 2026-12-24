import test from "node:test";
import assert from "node:assert/strict";
import { app } from "../server.js";
import { consumeGuestQuota, createGuestSession, getGuestSession, guestSessionLimits } from "../services/guestSessionStore.js";

test("guest sessions are independent and enforce their own message allowance", () => {
  const firstId = createGuestSession();
  const secondId = createGuestSession();
  const first = getGuestSession(firstId);
  const second = getGuestSession(secondId);

  assert.notEqual(firstId, secondId);
  for (let index = 0; index < guestSessionLimits.chatMessages; index += 1) {
    consumeGuestQuota(first, "chats", guestSessionLimits.chatMessages);
  }
  assert.throws(
    () => consumeGuestQuota(first, "chats", guestSessionLimits.chatMessages),
    { status: 429, code: "GUEST_LIMIT_REACHED" },
  );
  assert.equal(second.usage.chats, 0);
});

test("guest session creation is public and does not issue an auth cookie", async (context) => {
  const server = app.listen(0, "127.0.0.1");
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await new Promise((resolve) => server.once("listening", resolve));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/guest/session`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.match(body.data.guestSessionId, /^[0-9a-f-]{36}$/i);
  assert.equal(body.data.expiresInMinutes, 30);
  assert.equal(response.headers.get("set-cookie"), null);

  const sampleResponse = await fetch(`http://127.0.0.1:${server.address().port}/api/guest/resume/sample`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ guestSessionId: body.data.guestSessionId }),
  });
  const sampleBody = await sampleResponse.json();
  assert.equal(sampleResponse.status, 200);
  assert.equal(sampleBody.data.sample, true);
  assert.equal(sampleBody.data.saved, false);
  assert.match(sampleBody.data.analysis.summary, /sample candidate/i);

  const invalidChatResponse = await fetch(`http://127.0.0.1:${server.address().port}/api/guest/chat`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ guestSessionId: body.data.guestSessionId, message: " " }),
  });
  assert.equal(invalidChatResponse.status, 400);
  assert.equal((await invalidChatResponse.json()).code, "VALIDATION_FAILED");

  const oversizedForm = new FormData();
  oversizedForm.set("guestSessionId", body.data.guestSessionId);
  oversizedForm.set("resume", new Blob([new Uint8Array(2 * 1024 * 1024 + 1)], { type: "application/pdf" }), "large.pdf");
  const oversizedResponse = await fetch(`http://127.0.0.1:${server.address().port}/api/guest/resume/analyze`, {
    method: "POST",
    body: oversizedForm,
  });
  assert.equal(oversizedResponse.status, 413);
  assert.equal((await oversizedResponse.json()).error, "The resume must be 2 MB or smaller.");
});

test("guest session identifiers expire explicitly when they are not recognized", () => {
  assert.throws(
    () => getGuestSession("00000000-0000-4000-8000-000000000000"),
    { status: 410, code: "GUEST_SESSION_EXPIRED" },
  );
});
