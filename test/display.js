const assert = require("node:assert/strict");
const test = require("node:test");
let mod;
global.Module = {register: (_, value) => { mod = value; }};
global.document = {createElement: () => ({appendChild(line) { this.text = line.textContent; }})};
require("../MMM-NestRebooter-BODK.js");
test("English default, Danish and fallback", () => {
  assert.equal(mod.defaults.language, "en");
  for (const language of ["en", "da-DK", "fr"]) {
    mod.config = {language};
    assert.equal(mod.getDom().text, language === "da-DK" ? "Henter…" : "Loading…");
  }
});

test("CSS example covers all display elements and states", () => {
  const css = require("node:fs").readFileSync("custom.example.css", "utf8");
  global.document.createElement = () => ({children:[], appendChild(child) { this.children.push(child); }});
  const classes = new Set();
  function visit(node) {
    for (const name of node.className.split(" ")) {
      if (name.startsWith("nest-")) classes.add(name);
    }
    node.children.forEach(visit);
  }
  mod.config = {language:"da", showLast:true};
  for (const mode of ["loading","off","setup","invalid","error","unknown"]) {
    mod.state = {mode};
    visit(mod.getDom());
  }
  for (const result of ["accepted","pending","failed","unknown"]) {
    mod.state = {mode:"active", day:-1, time:"04:00", at:Date.now(), result};
    const box = mod.getDom();
    assert.equal(box.children[0].children.map(x => x.textContent).join(""), "Alle dage · 04:00");
    visit(box);
  }
  assert.deepEqual(classes, new Set(css.match(/nest-[a-z-]+/g)));
  mod.config.showLast = false;
  assert.equal(mod.getDom().children.length, 1);
});
