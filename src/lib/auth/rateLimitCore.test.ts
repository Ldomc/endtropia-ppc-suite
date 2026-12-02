import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAuthLimitKeys,
  computeLockoutSeconds,
  extractClientIp,
  formatRetryWaitEs,
} from "./rateLimitCore.ts";

test("computeLockoutSeconds applies progressive backoff from threshold and caps at 1h", () => {
  assert.equal(computeLockoutSeconds(1, 5), 0);
  assert.equal(computeLockoutSeconds(4, 5), 0);
  assert.equal(computeLockoutSeconds(5, 5), 300);
  assert.equal(computeLockoutSeconds(8, 5), 900);
  assert.equal(computeLockoutSeconds(11, 5), 2700);
  assert.equal(computeLockoutSeconds(14, 5), 3600);
  assert.equal(computeLockoutSeconds(99, 5), 3600);
});

test("extractClientIp prioritizes cf-connecting-ip, x-real-ip, and first x-forwarded-for", () => {
  assert.equal(
    extractClientIp(
      new Headers({
        "cf-connecting-ip": "203.0.113.10",
        "x-forwarded-for": "198.51.100.1, 10.0.0.1",
      })
    ),
    "203.0.113.10"
  );
  assert.equal(
    extractClientIp(new Headers({ "x-forwarded-for": "198.51.100.2, 10.0.0.1" })),
    "198.51.100.2"
  );
  assert.equal(extractClientIp(new Headers()), null);
});

test("buildAuthLimitKeys normalizes email and omits missing IP", () => {
  assert.deepEqual(buildAuthLimitKeys("login", { email: " Leo@Movilines.com ", ip: null }), [
    "login:email:leo@movilines.com",
  ]);
  assert.deepEqual(buildAuthLimitKeys("login", { email: "a@b.es", ip: "1.2.3.4" }), [
    "login:email:a@b.es",
    "login:ip:1.2.3.4",
  ]);
});

test("formatRetryWaitEs formats seconds and minutes in Spanish", () => {
  assert.equal(formatRetryWaitEs(45), "45 segundos");
  assert.equal(formatRetryWaitEs(60), "1 minuto");
  assert.equal(formatRetryWaitEs(300), "5 minutos");
});
