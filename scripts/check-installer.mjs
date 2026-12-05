import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script>([\\s\\S]*?)<\\/script>/gi)].map(match => match[1]);
assert.equal(scripts.length, 1, "Installer must have exactly one inline application script");
new vm.Script(scripts[0], { filename: "index.html:inline-script" });

assert.match(html, /function redactSecret\\(/, "Diagnostics must redact the active token");
assert.match(html, /activeToken="";\\$\\("token"\\)\\.value="";setBusy\\(false\\)/, "Token reference and input must be cleared after every operation");
assert.match(html, /addEventListener\\("pagehide",\\(\\)=>\\{activeToken="";/, "Token must be cleared when the page is left");
assert.match(html, /Authorization:"Bearer "\\+activeToken/, "Cloudflare requests must use the in-memory token");
assert.doesNotMatch(html, /localStorage\\.setItem\\([^,]*(?:TOKEN|token)/, "Token must never be written to LocalStorage");

const preflight = html.indexOf("const source=await getRepoSnapshot()");
const createDatabase = html.indexOf('cf("/accounts/"+account.id+"/d1/database"');
assert.ok(preflight >= 0 && createDatabase > preflight, "Source access must be verified before creating D1 resources");
assert.match(html, /repoMeta\\.private/, "Private source repositories must be rejected before provisioning");
console.log("Installer static security checks passed.");
