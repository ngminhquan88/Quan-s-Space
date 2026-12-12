import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createAdminToken } from "../scripts/seed.mjs";

test("tạo JWT Admin API đúng định dạng và thời hạn", () => {
  const token = createAdminToken("test-id:00112233445566778899aabbccddeeff", 1_800_000_000);
  const [headerPart, payloadPart, signature] = token.split(".");
  const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
  const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
  const expectedSignature = createHmac("sha256", Buffer.from("00112233445566778899aabbccddeeff", "hex"))
    .update(`${headerPart}.${payloadPart}`)
    .digest("base64url");

  assert.equal(header.alg, "HS256");
  assert.equal(header.kid, "test-id");
  assert.deepEqual(payload, { iat: 1_800_000_000, exp: 1_800_000_300, aud: "/admin/" });
  assert.equal(signature, expectedSignature);
});

test("từ chối API key sai định dạng thay vì tạo token không hợp lệ", () => {
  assert.throws(() => createAdminToken("bad-key"), /định dạng/);
  assert.throws(() => createAdminToken("id:not-hex"), /hex hợp lệ/);
});

test("dữ liệu mẫu có slug duy nhất và nội dung HTML", async () => {
  const samples = JSON.parse(await readFile(new URL("../content/sample-posts.json", import.meta.url), "utf8"));
  const slugs = samples.map((post) => post.slug);

  assert.ok(samples.length >= 3);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(samples.every((post) => post.title && post.custom_excerpt && post.html && post.tags.length));
});
