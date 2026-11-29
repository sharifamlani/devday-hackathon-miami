const { readFile } = require("node:fs/promises");
const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createHash } = require("node:crypto");
const path = require("node:path");
const { createDemo } = require("./Web/demo.cjs");

const resources = path.join(__dirname, ".build/Web");
const fixture = require(path.join(resources, "snapshot.json"));
const call = (demo, method, route, input) =>
  demo.request(method, new URL(route, "gatherly://app"), input);

test("the app bundles the original sample dataset and exact import files", async () => {
  const demo = createDemo(fixture);
  const donors = await call(demo, "GET", "/donors");
  assert.equal(donors.length, 44);
  const gifts = Object.values(fixture.donor_details).flatMap((donor) => donor.gifts)
    .filter((gift) => gift.status === "ok");
  assert.equal(gifts.length, 131);
  assert.equal(gifts.reduce((sum, gift) => sum + Math.round(gift.amount * 100), 0), 136753500);

  const input = new FormData();
  for (const name of Object.keys(fixture.demo_input_sha256)) {
    const bytes = await readFile(path.join(resources, "sample", name));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), fixture.demo_input_sha256[name]);
    input.append("files", new File([bytes], name));
  }
  assert.equal((await call(demo, "POST", "/ingest", input)).donors, 44);
  assert.equal((await call(demo, "GET", "/donors")).length, 44);
});

test("the model receives grounded context and its requested draft stays in the workspace", async () => {
  const giver = fixture.donors.find((row) => row.full_name === "Hye-jin Park");
  let stored;
  const demo = createDemo(fixture, undefined, (state) => { stored = structuredClone(state); }, async (request) => {
    assert.equal(request.draftDonor, "Hye-jin Park");
    assert.equal(JSON.parse(request.context).statistics.totalReceived, 1367535);
    assert.ok(JSON.parse(request.context).people.some((person) => person.name === giver.full_name));
    assert.ok(!request.context.includes("@example"));
    return { reply: "Here’s a draft.", draftSubject: "Checking in", draftBody: "Hi Hye-jin, thanks for your support." };
  });
  const result = await call(demo, "POST", "/chat/stream", { message: "Draft a follow-up email for Hye-jin Park." });
  assert.equal(result.demo, false);
  assert.match(result.reply, /Saved an outreach draft/);
  const reopened = createDemo(fixture, stored);
  const donor = await call(reopened, "GET", "/donors/" + giver.id);
  assert.equal(donor.outreach_drafts[0].subject, "Checking in");
  assert.equal(donor.outreach_drafts[0].status, "ready");
  await assert.rejects(call(demo, "POST", "/phone/calls"), /requires the live service/);
  await assert.rejects(call(demo, "POST", "/send"), /requires the live service/);
});

test("duplicate merge and undo preserve gift history", async () => {
  const demo = createDemo(fixture);
  const pair = (await call(demo, "GET", "/duplicates"))[0];
  const keeper = await call(demo, "GET", "/donors/" + pair.donor_a_id);
  const other = await call(demo, "GET", "/donors/" + pair.donor_b_id);
  const merge = await call(demo, "POST", "/duplicates/" + pair.id + "/merge", { keep_id: keeper.id });
  assert.equal((await call(demo, "GET", "/donors/" + keeper.id)).gifts.length, keeper.gifts.length + other.gifts.length);
  await call(demo, "POST", "/merges/" + merge.merge_id + "/undo");
  assert.deepEqual((await call(demo, "GET", "/donors/" + keeper.id)).gifts, keeper.gifts);
  assert.deepEqual((await call(demo, "GET", "/donors/" + other.id)).gifts, other.gifts);
});
