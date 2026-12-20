// MX-004-style live probe of AGROmind session_auth + API (CI gate G05).
// Run against a fresh `mlog serve main.mlog` on 127.0.0.1:8080. Exit 0 = all checks pass.
// Replicates the STAPEL MX-004 matrix (16/16 upstream) adapted to AGROmind routes.
const BASE = process.env.PROBE_BASE || "http://127.0.0.1:8080";
const jar = {};
let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log("OK  " + name + (extra ? "  [" + extra + "]" : "")); }
  else { fail++; console.log("FAIL " + name + (extra ? "  [" + extra + "]" : "")); }
}
function absorb(res) {
  const sc = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  for (const c of sc) { const [kv] = c.split(";"); const i = kv.indexOf("="); jar[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); }
}
async function req(method, path, body, useCsrf) {
  const headers = {};
  const cookies = Object.entries(jar).map(([k, v]) => k + "=" + v).join("; ");
  if (cookies) headers["Cookie"] = cookies;
  if (useCsrf && jar["_mlog_csrf"]) headers["X-CSRF-Token"] = jar["_mlog_csrf"];
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined, redirect: "manual" });
  absorb(res);
  return { status: res.status, text: await res.text() };
}
const run = async () => {
  let r = await req("GET", "/");
  check("1 GET / public shell", r.status === 200 && r.text.includes("AGROmind"), "status " + r.status);
  check("2 GET issues _mlog_csrf", !!jar["_mlog_csrf"]);
  r = await req("GET", "/api/cards?id=spring-nitrogen");
  let card = {}; try { card = JSON.parse(r.text); } catch {}
  check("3 GET /api/cards public JSON", r.status === 200 && card.kind === "calculator", "kind " + card.kind);
  r = await req("GET", "/api/me");
  check("4 GET /api/me without session -> 401", r.status === 401, "status " + r.status);
  r = await req("POST", "/_auth/register", { username: "gardener1", password: "password123", roles: ["owner"] }, false);
  check("5 POST register without CSRF -> 403", r.status === 403, "status " + r.status);
  r = await req("POST", "/_auth/register", { username: "gardener1", password: "password123", roles: ["owner"] }, true);
  check("6 POST register with CSRF -> 201", r.status === 201, "status " + r.status);
  r = await req("POST", "/_auth/register", { username: "gardener1", password: "password123", roles: ["owner"] }, true);
  check("7 POST register duplicate -> 409", r.status === 409, "status " + r.status);
  r = await req("POST", "/_auth/login", { username: "gardener1", password: "wrongpass" }, true);
  check("8 POST login wrong password -> 401", r.status === 401, "status " + r.status);
  r = await req("POST", "/_auth/login", { username: "nobody", password: "password123" }, true);
  check("9 POST login unknown user -> 401 (no enumeration)", r.status === 401, "status " + r.status);
  r = await req("POST", "/_auth/login", { username: "gardener1", password: "password123" }, true);
  check("10 POST login correct -> 200", r.status === 200, "status " + r.status);
  check("11 session cookie issued", !!jar["_mlog_session"]);
  r = await req("GET", "/api/me");
  check("12 GET /api/me with session -> 200 owner-area", r.status === 200 && r.text.includes("owner-area"), "status " + r.status);
  await req("GET", "/");
  r = await req("GET", "/api/garden/demo");
  let demo = {}; try { demo = JSON.parse(r.text); } catch {}
  check("13 GET /api/garden/demo (owner) -> JSON export", r.status === 200 && Array.isArray(demo.plants) && demo.plants.length === 2, "plants " + (demo.plants ? demo.plants.length : "?"));
  r = await req("POST", "/_auth/logout", {}, true);
  check("14 POST logout with session-bound CSRF -> 200", r.status === 200, "status " + r.status);
  r = await req("GET", "/api/me");
  check("15 GET /api/me after logout -> 401", r.status === 401, "status " + r.status);
  console.log("\n" + pass + "/" + (pass + fail) + " checks passed");
  process.exit(fail ? 1 : 0);
};
run().catch((e) => { console.error("PROBE ERROR", e); process.exit(2); });
