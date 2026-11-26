import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password.ts";

test("hashPassword and verifyPassword validate matching passwords and reject wrong/malformed hashes", () => {
  const hash = hashPassword("S3cur3-P@ssw0rd!");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(verifyPassword("S3cur3-P@ssw0rd!", hash), true);
  assert.equal(verifyPassword("wrong-password", hash), false);
  assert.equal(verifyPassword("S3cur3-P@ssw0rd!", "invalid-format"), false);
  assert.equal(verifyPassword("S3cur3-P@ssw0rd!", "scrypt$short$deadbeef"), false);
});
