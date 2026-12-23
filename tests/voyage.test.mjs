import test from "node:test";
import assert from "node:assert/strict";
import { deck, readStamps, postcards } from "../src/lib/voyage.ts";

test("Every practice bottle has one correct answer and a unique stamp", () => {
  assert.equal(new Set(postcards.map(card => card.city)).size, postcards.length);
  for (const card of postcards) {
    assert.equal(new Set(card.choices).size, 3);
    assert.equal(card.choices.filter(choice => choice === card.city).length, 1);
  }
});

test("Sail can fill a passport even while live mail is waiting", () => {
  const stamps = [];
  for (let i = 0; i < postcards.length; i++) {
    const [live, gold, rose] = deck(stamps, true);
    assert.equal(live, "live");
    assert.notEqual(rose.city, gold.city);
    assert.ok(!stamps.includes(gold.city));
    stamps.push(gold.city);
  }
  assert.equal(new Set(deck(stamps, false)).size, 3);
});

test("Broken or outdated saves cannot inflate progress", () => {
  assert.deepEqual(readStamps("not JSON"), []);
  assert.deepEqual(readStamps(null), []);
  assert.deepEqual(readStamps('["Tokyo","Tokyo","Unknown"]'), ["Tokyo"]);
});
