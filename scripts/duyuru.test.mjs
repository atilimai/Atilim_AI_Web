import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

for (const page of ["index.html", "duyurular.html"]) {
  test(page + " accepts only local announcement media", () => {
    const [, source] = readFileSync(page, "utf8").match(/var MEDYA_SRC = \/(.+)\/i;/);
    const pattern = new RegExp(source, "i");
    const path = "images/duyurular/0123456789abcdef.webp";
    assert.ok(pattern.test(path));
    assert.ok(pattern.test(path.replace("webp", "mp4")));
    for (const other of ["https://example.org/" + path, path + ".txt", path + "?v=1"]) {
      assert.equal(pattern.test(other), false);
    }
  });
}

test("Discord dry run filters non-HTTP sources", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "report-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, "content"));
  const haberler = ["https://example.org/report", "file:///invalid"].map((link) => ({
    baslik: "Test", icerik: "Test", link,
  }));
  writeFileSync(join(cwd, "content/haberler.json"), JSON.stringify({ sayilar: [{ sayi: 1, haberler }] }));
  const output = execFileSync(process.execPath, [resolve("scripts/discord-gonder.js")], {
    cwd, encoding: "utf8", env: { KURU_CALISMA: "1", SITE_URL: "https://example.org/" },
  });
  assert.ok(output.includes("https://example.org/report"));
  assert.ok(!output.includes("file:///invalid"));
});
