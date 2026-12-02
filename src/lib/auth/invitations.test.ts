import assert from "node:assert/strict";
import test from "node:test";
import { isHttpsRequest } from "./cookieSecurity.ts";
import {
  buildInviteUrl,
  buildResetUrl,
  generateInvitationToken,
  hashInvitationToken,
  isPublicSignupEnabled,
} from "./invitations.ts";

test("generateInvitationToken returns stable sha256 hash", () => {
  const { token, tokenHash } = generateInvitationToken();
  assert.ok(token.length >= 30);
  assert.equal(tokenHash.length, 64);
  assert.equal(hashInvitationToken(token), tokenHash);
});

test("isPublicSignupEnabled defaults to false unless explicitly true", () => {
  assert.equal(isPublicSignupEnabled(undefined), false);
  assert.equal(isPublicSignupEnabled(""), false);
  assert.equal(isPublicSignupEnabled("false"), false);
  assert.equal(isPublicSignupEnabled("1"), false);
  assert.equal(isPublicSignupEnabled("true"), true);
  assert.equal(isPublicSignupEnabled(" TRUE "), true);
});

test("buildInviteUrl and buildResetUrl strip trailing slashes and encode token", () => {
  assert.equal(
    buildInviteUrl("https://hub.drxo.es///", "abc_123-xyz"),
    "https://hub.drxo.es/invite/abc_123-xyz"
  );
  assert.equal(
    buildResetUrl("https://hub.endtropia.com/", "rst_999"),
    "https://hub.endtropia.com/reset-password/rst_999"
  );
});

test("isHttpsRequest detects HTTPS proxy vs plain LAN HTTP", () => {
  assert.equal(isHttpsRequest(new Headers({ "x-forwarded-proto": "https" })), true);
  assert.equal(isHttpsRequest(new Headers({ origin: "http://192.168.1.40:39080" })), false);
  assert.equal(isHttpsRequest(new Headers({ origin: "https://hub.drxo.es" })), true);
});
