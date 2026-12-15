import test from "node:test";
import assert from "node:assert/strict";
import { getProjects, getProject, createProject, updateProject, deleteProject } from "../src/api/projects.js";
import { getBlogs, getBlog, createBlog, updateBlog, deleteBlog } from "../src/api/blogs.js";
import { ApiError } from "../src/api/client.js";

const payloads = {
  projects: { titel: "Demo", beschrijving: "Test", categorie: "School", datum: "2026-12-15", afbeeldingUrl: "/images/autohome.jpg", afbeeldingAlt: "Demo", zelfvoldoening: 5 },
  blogposts: { titel: "Demo", inhoud: "Test", publicatiedatum: "2026-12-15" }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
}

for (const [resource, methods] of [
  ["projects", { all: getProjects, one: getProject, create: createProject, update: updateProject, remove: deleteProject }],
  ["blogposts", { all: getBlogs, one: getBlog, create: createBlog, update: updateBlog, remove: deleteBlog }]
]) {
  test(`${resource}: GET lijst/detail, POST, PUT, DELETE en CSRF`, async (t) => {
    const originalFetch = globalThis.fetch;
    const calls = [];
    globalThis.fetch = async (url, options = {}) => {
      calls.push({ url, options });
      if (url === "/api/auth/csrf") return json({ token: "test-token" });
      assert.equal(options.credentials, "include");
      if (!options.method) return json(url.endsWith("/7") ? { id: 7 } : [{ id: 7 }]);
      assert.equal(options.headers["X-CSRF-TOKEN"], "test-token");
      if (options.method === "POST") return json({ id: 7, ...payloads[resource] }, 201);
      return new Response(null, { status: 204 });
    };
    t.after(() => { globalThis.fetch = originalFetch; });

    const signal = new AbortController().signal;
    assert.deepEqual(await methods.all({ signal }), [{ id: 7 }]);
    assert.deepEqual(await methods.one(7), { id: 7 });
    assert.equal(calls[0].options.signal, signal);
    assert.equal((await methods.create(payloads[resource])).id, 7);
    assert.equal(await methods.update(7, payloads[resource]), null);
    assert.equal(await methods.remove(7), null);

    const resourceCalls = calls.filter((call) => call.url !== "/api/auth/csrf");
    assert.deepEqual(resourceCalls.map(({ url, options }) => [url, options.method ?? "GET"]), [
      [`/api/${resource}`, "GET"],
      [`/api/${resource}/7`, "GET"],
      [`/api/${resource}`, "POST"],
      [`/api/${resource}/7`, "PUT"],
      [`/api/${resource}/7`, "DELETE"]
    ]);
    for (const call of resourceCalls.filter(({ options }) => options.method === "POST" || options.method === "PUT")) {
      assert.equal(call.options.headers["Content-Type"], "application/json");
      assert.deepEqual(JSON.parse(call.options.body), payloads[resource]);
    }
    assert.equal(resourceCalls.at(-1).options.body, undefined);
  });

  test(`${resource}: backendfouten blijven beschikbaar voor pagina's`, async (t) => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url) => url === "/api/auth/csrf"
      ? json({ token: "test-token" })
      : json({ title: "Niet gevonden" }, 404);
    t.after(() => { globalThis.fetch = originalFetch; });
    await assert.rejects(methods.one(999), (error) => error instanceof ApiError && error.status === 404);
    await assert.rejects(methods.remove(999), (error) => error instanceof ApiError && error.status === 404);
  });
}
