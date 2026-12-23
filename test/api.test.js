const test = require("node:test");
const assert = require("node:assert");
const app = require("../server");

test("social media API", async (t) => {
  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const base = `http://localhost:${server.address().port}`;

  async function check(expected, method, path, body) {
    const res = await fetch(base + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: typeof body === "string" ? body : body && JSON.stringify(body)
    });
    const text = await res.text();
    if (process.env.LOG) console.log("RESULT " + JSON.stringify({ method, path, body, status: res.status, text }));
    assert.strictEqual(res.status, expected, `${method} ${path}`);
    return text ? JSON.parse(text) : null;
  }

  await check(200, "GET", "/api/users");
  await check(201, "POST", "/api/users", { name: "Ravi", email: "ravi@example.com" });
  await check(400, "POST", "/api/users", { name: "Meera", email: "wrong" });
  await check(200, "PUT", "/api/users/2", { name: "Ravi K", email: "ravik@example.com" });
  await check(204, "DELETE", "/api/users/2");

  await check(200, "GET", "/api/posts");
  await check(200, "GET", "/api/posts/1");
  await check(201, "POST", "/api/posts", { author: "Ravi", text: "Hello everyone" });
  await check(200, "PUT", "/api/posts/2", { author: "Ravi", text: "Hello again" });
  await check(400, "POST", "/api/posts", { author: "Ravi" });
  await check(400, "PUT", "/api/posts/2", { text: "No author" });
  await check(400, "POST", "/api/posts", "{bad json");
  await check(404, "GET", "/api/posts/99");
  await check(204, "DELETE", "/api/posts/2");
  await check(404, "DELETE", "/api/posts/2");
  const next = await check(201, "POST", "/api/posts", { author: "Asha", text: "New post" });
  assert.strictEqual(next.id, 3);
  const docs = await check(200, "GET", "/api/docs");
  assert.strictEqual(docs.endpoints.length, 10);
});
