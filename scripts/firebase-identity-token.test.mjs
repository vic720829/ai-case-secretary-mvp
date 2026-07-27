import assert from "node:assert/strict";
import { verifyFirebaseIdentityToken } from "../src/lib/firebaseIdentityToken.ts";

const calls = [];
const identity = await verifyFirebaseIdentityToken("valid-token", {
  apiKey: "test key",
  fetchImpl: async (url, init) => {
    calls.push({ url, init });
    return new Response(JSON.stringify({
      users: [{
        localId: "user-123",
        email: "employee@example.com",
        displayName: "Employee"
      }]
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }
});

assert.deepEqual(identity, {
  uid: "user-123",
  email: "employee@example.com",
  displayName: "Employee"
});
assert.equal(calls.length, 1);
assert.equal(
  calls[0].url,
  "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=test%20key"
);
assert.equal(calls[0].init.method, "POST");
assert.deepEqual(JSON.parse(calls[0].init.body), { idToken: "valid-token" });

await assert.rejects(
  verifyFirebaseIdentityToken("expired-token", {
    apiKey: "test-key",
    fetchImpl: async () => new Response(JSON.stringify({
      error: { message: "TOKEN_EXPIRED" }
    }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    })
  }),
  /TOKEN_EXPIRED/
);

await assert.rejects(
  verifyFirebaseIdentityToken("missing-user-token", {
    apiKey: "test-key",
    fetchImpl: async () => new Response(JSON.stringify({ users: [] }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    })
  }),
  /INVALID_ID_TOKEN/
);

await assert.rejects(
  verifyFirebaseIdentityToken("", {
    apiKey: "test-key",
    fetchImpl: async () => {
      throw new Error("fetch should not run");
    }
  }),
  /INVALID_ID_TOKEN/
);

console.log("Firebase Identity Toolkit token tests passed.");
