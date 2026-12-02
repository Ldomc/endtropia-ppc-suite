import assert from "node:assert/strict";
import test from "node:test";
import {
  buildOtpAuthUri,
  computeTotpCodeForStep,
  decodeBase32,
  decryptTotpSecret,
  encodeBase32,
  encryptTotpSecret,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  verifyTotpCode,
} from "./totp.ts";

test("RFC 6238 SHA1 test vector matches standard 6-digit TOTP output", () => {
  // Official RFC 6238 ASCII secret "12345678901234567890" -> Base32 GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ
  const secret = encodeBase32(Buffer.from("12345678901234567890", "utf8"));
  assert.equal(secret, "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ");
  assert.equal(decodeBase32(secret).toString("utf8"), "12345678901234567890");
  // Time 59s -> step 1 -> 94287082 -> last 6 digits 287082
  assert.equal(computeTotpCodeForStep(secret, 1), "287082");
  // Time 1111111109s -> step 37037036 -> 07081804 -> last 6 digits 081804
  assert.equal(computeTotpCodeForStep(secret, 37037036), "081804");
});

test("verifyTotpCode accepts +-1 window and rejects replay on same/older step", () => {
  const secret = generateTotpSecret();
  const nowMs = 1_700_000_010_000;
  const currentStep = Math.floor(nowMs / 1000 / 30);
  const code = computeTotpCodeForStep(secret, currentStep);
  const prevCode = computeTotpCodeForStep(secret, currentStep - 1);

  const ok = verifyTotpCode(secret, code, { nowMs });
  assert.deepEqual(ok, { valid: true, step: currentStep });

  const prevOk = verifyTotpCode(secret, prevCode, { nowMs });
  assert.deepEqual(prevOk, { valid: true, step: currentStep - 1 });

  // Anti-replay: same step must be rejected once recorded
  const replay = verifyTotpCode(secret, code, { nowMs, lastUsedStep: currentStep });
  assert.deepEqual(replay, { valid: false });
});

test("encryptTotpSecret and decryptTotpSecret roundtrip with AES-256-GCM", () => {
  const secret = generateTotpSecret();
  const encrypted = encryptTotpSecret(secret, "super-secret-session-key");
  assert.ok(encrypted.startsWith("v1:"));
  assert.equal(decryptTotpSecret(encrypted, "super-secret-session-key"), secret);
  assert.throws(() => decryptTotpSecret(encrypted, "wrong-key"));
});

test("buildOtpAuthUri and recovery codes format/hash consistently", () => {
  const uri = buildOtpAuthUri({ secret: "JBSWY3DPEHPK3PXP", email: "leo@movilines.com" });
  assert.ok(uri.startsWith("otpauth://totp/Endtropia%20Hub:leo%40movilines.com?"));
  assert.ok(uri.includes("secret=JBSWY3DPEHPK3PXP"));

  const codes = generateRecoveryCodes(8);
  assert.equal(codes.length, 8);
  assert.match(codes[0]!, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(hashRecoveryCode(codes[0]!), hashRecoveryCode(` ${codes[0]!.toLowerCase().replace("-", "")} `));
});
