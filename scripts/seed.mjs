import { createHmac } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const here = new URL(".", import.meta.url);
const samplesPath = new URL("../content/sample-posts.json", here);
const adminApiKey = process.env.GHOST_ADMIN_API_KEY;
const ghostUrl = (process.env.GHOST_URL || "http://127.0.0.1:2368").replace(/\/+$/, "");

export function createAdminToken(key, now = Math.floor(Date.now() / 1000)) {
  const [id, secret, ...extra] = (key || "").split(":");
  if (!id || !secret || extra.length) {
    throw new Error("GHOST_ADMIN_API_KEY phải có định dạng integration-id:hex-secret.");
  }
  if (!/^[\da-f]+$/i.test(secret) || secret.length % 2 !== 0) {
    throw new Error("Phần secret của GHOST_ADMIN_API_KEY phải là chuỗi hex hợp lệ.");
  }

  const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = encode({ alg: "HS256", typ: "JWT", kid: id });
  const payload = encode({ iat: now, exp: now + 300, aud: "/admin/" });
  const unsignedToken = `${header}.${payload}`;
  const signature = createHmac("sha256", Buffer.from(secret, "hex"))
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
}

async function requestAdminApi(path, token, options = {}, baseUrl = ghostUrl) {
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/ghost/api/admin/${path}`, {
    ...options,
    headers: {
      "Accept-Version": "v5.0",
      Authorization: `Ghost ${token}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Ghost Admin API trả về HTTP ${response.status}: ${detail}`);
  }

  return response.json();
}

export async function seedPosts({ key = adminApiKey, baseUrl = ghostUrl } = {}) {
  if (!key) {
    throw new Error("Thiếu GHOST_ADMIN_API_KEY. Hãy tạo Admin API key trong Ghost Admin.");
  }

  const token = createAdminToken(key);
  const samples = JSON.parse(await readFile(samplesPath, "utf8"));
  const { posts = [] } = await requestAdminApi(
    "posts/?limit=all&fields=id%2Cslug",
    token,
    {},
    baseUrl,
  );
  const existingSlugs = new Set(posts.map((post) => post.slug));
  let created = 0;
  let skipped = 0;

  for (const sample of samples) {
    if (existingSlugs.has(sample.slug)) {
      skipped += 1;
      continue;
    }

    await requestAdminApi(
      "posts/?source=html",
      token,
      {
        method: "POST",
        body: JSON.stringify({
          posts: [{
            ...sample,
            tags: sample.tags.map((name) => ({ name })),
            status: "published",
            published_at: new Date().toISOString(),
          }],
        }),
      },
      baseUrl,
    );
    created += 1;
  }

  return { created, skipped };
}

async function main() {
  const result = await seedPosts();
  console.log(`Hoàn tất: đã tạo ${result.created} bài viết; bỏ qua ${result.skipped} bài đã tồn tại.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(`Không thể nhập dữ liệu mẫu: ${error.message}`);
    process.exitCode = 1;
  });
}
