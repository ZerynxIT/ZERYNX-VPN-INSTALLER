import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = fs.readFileSync("index.html", "utf8");
const start = html.indexOf("<script>");
const end = html.indexOf("</script>", start + 8);
assert.ok(start >= 0 && end > start, "Installer inline script must exist");
assert.equal(html.indexOf("<script>", start + 8), -1, "Installer must have exactly one inline application script");
new vm.Script(html.slice(start + 8, end), { filename: "index.html:inline-script" });

assert.ok(html.includes("function redactSecret("), "Diagnostics must redact the active token");
assert.ok(html.includes('activeToken="";$("token").value="";setBusy(false)'), "Token reference and input must be cleared after every operation");
assert.ok(html.includes('addEventListener("pagehide",()=>{activeToken="";'), "Token must be cleared when the page is left");
assert.ok(html.includes('Authorization:"Bearer "+activeToken'), "Cloudflare requests must use the in-memory token");
const storageKeys = html.split("localStorage.setItem(").slice(1).map(part => part.slice(0, part.indexOf(",")).trim());
assert.ok(storageKeys.every(key => key === "META_KEY"), "Only non-secret installation metadata may be written to LocalStorage");

const preflight = html.indexOf("const source=await getRepoSnapshot()");
const createDatabase = html.indexOf('cf("/accounts/"+account.id+"/d1/database"');
assert.ok(preflight >= 0 && createDatabase > preflight, "Source access must be verified before creating D1 resources");
assert.ok(html.includes("repoMeta.private"), "Private source repositories must be rejected before provisioning");
console.log("Installer static security checks passed.");
