/* Gatherly's public demo service. All writes are scoped to this browser tab. */
(() => {
  "use strict";
  const clone = structuredClone;
  const clean = (value) => String(value ?? "").trim();
  const key = (value) => clean(value).toLowerCase();
  const bad = (detail, status = 422) => Object.assign(new Error(detail), { status });
  const need = (item, label) => {
    if (!item) throw bad(label + " was not found in this workspace.", 404);
    return item;
  };
  const next = (items) => Math.max(0, ...items.map((item) => Number(item.id) || 0)) + 1;
  const date = (value) => clean(value).slice(0, 10);
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const routeTable = {
    "/health": {
      "get": {}
    },
    "/public-mode": {
      "get": {}
    },
    "/donors": {
      "get": {}
    },
    "/donors/{id}": {
      "get": {}
    },
    "/people": {
      "get": {}
    },
    "/people/attention": {
      "get": {}
    },
    "/people/{id}": {
      "get": {},
      "patch": {}
    },
    "/people/{id}/merges": {
      "get": {}
    },
    "/people/{id}/interests": {
      "get": {}
    },
    "/duplicates": {
      "get": {}
    },
    "/events": {
      "get": {},
      "post": {}
    },
    "/events/{id}": {
      "get": {},
      "patch": {},
      "delete": {}
    },
    "/community/stats": {
      "get": {}
    },
    "/context": {
      "get": {}
    },
    "/context/status": {
      "get": {}
    },
    "/context/refresh": {
      "get": {},
      "post": {}
    },
    "/org-profile": {
      "get": {}
    },
    "/home/summary": {
      "get": {}
    },
    "/targets": {
      "get": {}
    },
    "/targets/quarters": {
      "get": {}
    },
    "/tasks": {
      "get": {},
      "post": {}
    },
    "/calendar": {
      "get": {}
    },
    "/artifacts": {
      "get": {}
    },
    "/campaigns": {
      "get": {}
    },
    "/campaigns/{id}": {
      "get": {}
    },
    "/outbox": {
      "get": {}
    },
    "/drafts": {
      "get": {}
    },
    "/drafts/{id}": {
      "get": {}
    },
    "/icp": {
      "get": {}
    },
    "/prospects": {
      "get": {}
    },
    "/prospects/{id}": {
      "get": {}
    },
    "/interest-tags": {
      "get": {}
    },
    "/calls": {
      "get": {}
    },
    "/pledges": {
      "get": {}
    },
    "/crm/{resource}": {
      "get": {},
      "post": {}
    },
    "/people/{id}/merges/review": {
      "post": {}
    },
    "/context/run": {
      "post": {}
    },
    "/tasks/generate": {
      "post": {}
    },
    "/undo/{token}": {
      "post": {}
    },
    "/ingest": {
      "post": {}
    },
    "/duplicates/{id}/dismiss": {
      "post": {}
    },
    "/duplicates/{id}/merge": {
      "post": {}
    },
    "/merges/{id}/undo": {
      "post": {}
    },
    "/chat": {
      "post": {}
    },
    "/chat/stream": {
      "post": {}
    },
    "/ask": {
      "post": {}
    },
    "/outreach/{id}": {
      "post": {}
    },
    "/drafts/{id}/approve": {
      "post": {}
    },
    "/tasks/{id}": {
      "patch": {},
      "delete": {}
    },
    "/crm/{resource}/{id}": {
      "patch": {},
      "delete": {}
    }
  };

  const hashFile = async (file) => {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
    return Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  };

  function createDemo(fixture, saved, persist = () => {}, onDeviceChat = null, digestFile = hashFile) {
    const initial = () => ({
      dataset: clone(fixture), changes: {}, merges: [], undo: {}, crm: {},
    });
    let state = saved?.schema === 1 ? saved.state : initial();
    const save = () => persist({ schema: 1, state });
    const data = () => state.dataset;
    const details = () => Object.values(data().donor_details);
    const person = (id) => need(data().donor_details[id], "This donor");
    const asOf = () => data().meta.as_of;
    const donors = () => data().donors;
    const gifts = () => details().flatMap((record) => record.gifts ?? []);
    const total = (rows) => rows.reduce((cents, gift) => cents + (gift.status === "ok" ? Math.round(gift.amount * 100) : 0), 0) / 100;
    const drafts = () => details().flatMap((record) => record.outreach_drafts ?? []);
    const pending = () => data().duplicates.filter((pair) => pair.status === "pending");
    const attention = () => data().people_attention.filter((entry) => data().donor_details[entry.id]);
    const tabs = ["giver", "neighbor", "community"];

    function updateGiftSummary(record) {
      const successful = record.gifts.filter((gift) => gift.status === "ok");
      const last = successful.toSorted((a, b) => b.gift_date.localeCompare(a.gift_date))[0];
      record.why = { ...record.why, gift_count: successful.length, lifetime_total: total(successful),
        largest_gift: Math.max(0, ...successful.map((gift) => gift.amount)), last_gift: last ? { date: last.gift_date, amount: last.amount, channel: last.channel ?? null } : null };
      const row = donors().find((item) => item.id === record.id);
      if (row) row.why = clone(record.why);
    }

    function merge(pair, keepId) {
      if (!["donor_a_id", "donor_b_id"].some((field) => pair[field] === keepId)) throw bad("Choose one of the two donor records.");
      const dropId = pair.donor_a_id === keepId ? pair.donor_b_id : pair.donor_a_id;
      const keep = person(keepId);
      const drop = person(dropId);
      const moved = drop.gifts.map((gift) => gift.id);
      const duplicateRows = data().duplicates.filter((item) => [item.donor_a_id, item.donor_b_id].includes(dropId));
      const dropRow = donors().find((item) => item.id === dropId);
      const peopleRows = Object.fromEntries(tabs.map((tab) => [tab, data().people[tab].find((item) => item.id === dropId)]));
      const id = next(state.merges);
      const entry = { id, pair_id: pair.id, kept_id: keepId, merged_id: dropId, merged_name: drop.full_name,
        merged_at: new Date().toISOString(), approved_by: "Demo visitor", moved: { gifts: moved.length },
        can_undo: true };
      state.merges.push({ id, entry, drop: clone(drop), dropRow, peopleRows, duplicateRows, moved, oldWhy: keep.why, oldEmails: keep.emails_all });
      keep.gifts.push(...drop.gifts.map((gift) => ({ ...gift, donor_id: keepId })));
      keep.emails_all = [...new Map([keep.email, ...(keep.emails_all ?? []), drop.email, ...(drop.emails_all ?? [])]
        .filter(Boolean).map((email) => [key(email), email])).values()];
      const keptRow = donors().find((item) => item.id === keepId);
      if (keptRow) keptRow.emails_all = [...keep.emails_all];
      updateGiftSummary(keep);
      delete data().donor_details[dropId];
      data().donors = donors().filter((item) => item.id !== dropId);
      for (const tab of tabs) data().people[tab] = data().people[tab].filter((item) => item.id !== dropId);
      data().duplicates = data().duplicates.filter((item) => item.id !== pair.id && !duplicateRows.some((other) => other.id === item.id));
      return { merge_id: id, pair_id: pair.id, kept_donor_id: keepId, removed_donor_id: dropId, moved: entry.moved };
    }

    function undoMerge(id) {
      const action = need(state.merges.find((item) => item.id === id), "This merge");
      const { entry, drop, dropRow, duplicateRows, moved, peopleRows, oldWhy, oldEmails } = action;
      if (!entry.can_undo || data().donor_details[drop.id] ||
          state.merges.some((other) => other.id > id && other.entry.can_undo && other.entry.kept_id === entry.kept_id)) {
        throw bad("Undo the newer merge for this donor first.", 409);
      }
      const keep = person(entry.kept_id);
      keep.gifts = keep.gifts.filter((gift) => !moved.includes(gift.id));
      keep.why = oldWhy;
      keep.emails_all = oldEmails;
      const keptRow = donors().find((item) => item.id === keep.id);
      if (keptRow) keptRow.emails_all = oldEmails;
      updateGiftSummary(keep);
      data().donor_details[drop.id] = drop;
      if (dropRow) donors().push(dropRow);
      for (const tab of tabs) if (peopleRows[tab]) data().people[tab].push(peopleRows[tab]);
      data().duplicates.push(...duplicateRows.filter((pair) => data().donor_details[pair.donor_a_id] && data().donor_details[pair.donor_b_id]));
      entry.can_undo = false;
      return { undone: true, merge_id: id, kept_id: keep.id, merged_id: drop.id, restored_id: drop.id };
    }

    function draftFor(id, generated = null) {
      const record = person(id);
      const name = record.first_name || record.full_name;
      const gift = record.why?.last_gift;
      const subject = generated?.subject ?? "A quick thank-you from Gatherly";
      const body = generated?.body ?? ("Hi " + name + ",\n\nThank you for being part of our community." +
        (gift ? " We’re grateful for your last gift of " + money.format(gift.amount) + "." : "") +
        " I’d love to share what your support makes possible and hear what matters most to you this year.\n\nWarmly,\nThe outreach team");
      const draft = { id: next(drafts()), donor_id: id, channel: "email", subject, body,
        status: "ready", created_at: new Date().toISOString(), facts_used: [], approved_by: null, call_script: null, sms: null };
      (record.outreach_drafts ??= []).unshift(draft);
      data().artifacts.unshift({ kind: "draft", title: subject, date: asOf(), ref: "draft:" + draft.id, donor_id: id, status: "draft" });
      return draft;
    }

    const nameKey = (value) => key(value).normalize("NFKD").replace(/\p{M}/gu, "")
      .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const containsName = (text, name) => !!name && (" " + text + " ").includes(" " + name + " ");

    function contextFor(input, question) {
      const people = donors();
      const search = nameKey(question);
      const names = people.map((row) => ({ row, full: nameKey(row.full_name), first: nameKey(row.first_name), last: nameKey(row.last_name) }));
      const matched = names.filter(({ full }) => full.length >= 4 && containsName(search, full));
      const partial = names.filter(({ first, last }) =>
        [first, last].some((name) => name.length >= 4 && containsName(search, name)));
      const mentioned = matched.length ? matched : partial;
      const recipient = mentioned.length === 1 && /\b(draft|write|compose|prepare)\b/i.test(question) &&
        /\b(draft|email|message|follow[ -]?up|outreach|thank[ -]?you)\b/i.test(question) ? mentioned[0].row : null;
      const alerts = attention().filter(({ badge }) => ["late", "failed", "card_failed", "skipped"].includes(badge));
      const focused = [...new Set([...mentioned.map(({ row }) => row.id), ...alerts.map(({ id }) => id)])].slice(0, 7);
      const records = {
        asOf: asOf(),
        statistics: { giverRecords: people.length, successfulGifts: gifts().filter((gift) => gift.status === "ok").length,
          totalReceived: total(gifts()), possibleDuplicates: pending().length },
        topLifetimeGiving: people.map((row) => ({ name: clean(row.full_name).slice(0, 100), amount: total(person(row.id).gifts) }))
          .sort((a, b) => b.amount - a.amount).filter(({ amount }) => amount > 0).slice(0, 8),
        lateGifts: alerts.map(({ name, line, badge }) => ({ name: clean(name).slice(0, 100), fact: clean(line).slice(0, 105), status: badge })),
        people: focused.map((id) => {
          const record = person(id);
          return { name: clean(record.full_name).slice(0, 120), priorityScore: record.score, status: record.status,
            successfulGiftCount: record.gifts.filter((gift) => gift.status === "ok").length,
            totalReceived: total(record.gifts),
            lastGift: record.why?.last_gift ?? null,
            recentGiftRecords: record.gifts.toSorted((a, b) => b.gift_date.localeCompare(a.gift_date)).slice(0, 3)
              .map(({ amount, gift_date, status }) => ({ date: gift_date, amount, status })) };
        }),
        openTasks: data().tasks.filter((task) => !task.done).slice(0, 6)
          .map((task) => ({ title: clean(task.title).slice(0, 95), due: task.due })),
        events: data().events.slice(0, 5).map((event) => ({ title: clean(event.title).slice(0, 82), date: date(event.starts_at) })),
      };
      const recent = Array.isArray(input.history) ? input.history.filter((turn) =>
        ["user", "assistant"].includes(turn?.role) && typeof turn.content === "string").slice(-4) : [];
      return { recipient, request: {
        question, context: JSON.stringify(records),
        recentTurns: JSON.stringify(recent.map(({ role, content }) => ({ role, content: content.slice(0, 200) }))),
        draftDonor: recipient ? clean(recipient.full_name).slice(0, 160) : null,
      }};
    }

    async function chat(input) {
      if (!onDeviceChat) return reply(input);
      const question = clean(input.message);
      if (!question || question.length > 1000) {
        return { reply: "Please enter a question of up to 1,000 characters.", demo: true };
      }
      const { recipient, request } = contextFor(input, question);
      let result;
      try {
        result = await onDeviceChat(request);
      } catch {
        result = { detail: "The local model couldn’t respond." };
      }
      if (!clean(result?.reply)) {
        const fallback = reply(input);
        return { ...fallback, reply: clean(result?.detail || "The Apple model is unavailable.") + "\n\n" + fallback.reply };
      }
      let text = clean(result.reply).slice(0, 3500);
      let steps = [];
      const subject = clean(result.draftSubject);
      const body = clean(result.draftBody);
      if (recipient && subject && subject.length <= 160 && body && body.length <= 2500) {
        draftFor(recipient.id, { subject, body });
        text += "\n\nSaved an outreach draft for " + recipient.full_name + ". You can review it on the donor profile.";
        steps = [{ tool: "draft_email", status: "done", summary: "Saved an on-device draft for " + recipient.full_name }];
      }
      return { reply: text, steps, demo: false, run_id: null, approval_cards: [], approvals: [] };
    }

    function reply(input) {
      const text = clean(input.message ?? input.question ?? input.prompt ?? input.text ??
        input.messages?.findLast((message) => message.role === "user")?.content);
      const matching = donors().find((row) => row.full_name && key(text).includes(key(row.full_name)));
      const overdue = attention().filter((entry) => ["late", "failed", "card_failed", "skipped"].includes(entry.badge));
      let answer = "Try “Who’s late on a usual gift?”, “Plan next week”, or “Draft a follow-up for " +
        (donors()[0]?.full_name ?? "a donor") + "”.";
      let steps = [];
      if (/draft|write.*email/i.test(text)) {
        if (matching) {
          const draft = draftFor(matching.id);
          answer = "I saved a sample outreach draft on " + matching.full_name + "’s donor profile.\n\nSubject: " + draft.subject + "\n\n" + draft.body;
          steps = [{ tool: "draft_email", status: "done", summary: "Saved a demo draft for " + matching.full_name }];
        } else answer = "Include the full name from the People list and I’ll create an outreach draft for that donor.";
      } else if (/late|overdue|risk|lapse|missed|failed.*gift/i.test(text)) {
        answer = overdue.length ? "These donors have a gift alert in the demo records:\n\n" + overdue.slice(0, 6).map((entry) => "- " + entry.name + " · " + entry.line).join("\n") : "There are no past-due gift alerts in this workspace.";
      } else if (/plan|task|calendar|next week/i.test(text)) {
        const upcoming = data().tasks.filter((task) => !task.done).slice(0, 5);
        answer = upcoming.length ? "Here are five open outreach tasks to start with:\n\n" + upcoming.map((task) => "- " + task.title + (task.why ? " · " + task.why : "")).join("\n") : "There are no open tasks. Add one from the calendar or task panel.";
      } else if (/duplicate|merge/i.test(text)) {
        answer = "There are " + pending().length + " possible duplicate pairs. Open People and choose Review merges to compare their records and gift history.";
      } else if (matching) {
        const record = person(matching.id);
        answer = matching.full_name + " has " + record.gifts.length + " recorded gifts, totaling " + money.format(total(record.gifts)) +
          " in successful gifts. Review the gift history and ranking details on the donor profile.";
      }
      return { reply: "Demo assistant · " + answer, steps, demo: true, run_id: null, approval_cards: [], approvals: [] };
    }


    function makeTask(input) {
      const title = clean(input.title);
      if (!title) throw bad("Enter a task title.");
      return { kind: "prep", why: null, person_id: null, chips: [], due: asOf(),
        time: null, done: false, ...input, id: next(data().tasks), title, source: "staff" };
    }

    function editList(kind, id, method, input) {
      const list = data()[kind];
      const previous = id ? need(list.find((entry) => entry.id === id), kind === "tasks" ? "This task" : "This event") : null;
      if (kind === "events" && previous && !["staff", "agent"].includes(previous.source)) {
        throw bad("Source-linked events are read-only.", 403);
      }
      let entry;
      if (method !== "DELETE") {
        if (kind === "tasks") entry = { ...makeTask({ ...previous, ...input }), id: id || next(list) };
        else {
          entry = { source: "staff", status: "active", audience_count: 0, drafts_ready: 0,
            ...previous, ...input, id: id || next(list), title: clean(input.title ?? previous?.title) };
          if (!entry.title || !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(entry.starts_at)) {
            throw bad("Enter a title and start date.");
          }
        }
      }
      const undoToken = "undo-" + (state.changes.undoCount = (state.changes.undoCount ?? 0) + 1);
      state.undo[undoToken] = { kind, id: id || entry.id, previous, expected: entry ?? null };
      const index = list.findIndex((item) => item.id === id);
      if (method === "DELETE") list.splice(index, 1);
      else if (previous) list[index] = entry;
      else list.push(entry);
      return method === "DELETE" ? { deleted: true, undo_token: undoToken } : { ...entry, undo_token: undoToken };
    }

    function undo(token) {
      const action = need(state.undo[token], "This undo action");
      const list = data()[action.kind];
      const index = list.findIndex((record) => record.id === action.id);
      if (JSON.stringify(list[index] ?? null) !== JSON.stringify(action.expected)) {
        throw bad("This item changed since then. Undo the newest edit first.", 409);
      }
      if (action.previous && index === -1) list.push(action.previous);
      else if (action.previous) list[index] = action.previous;
      else if (index >= 0) list.splice(index, 1);
      delete state.undo[token];
      return { undone: true };
    }

    function columns(text, delimiter) {
      const result = [];
      let line = [], field = "", quoted = false;
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"') {
          if (quoted && text[i + 1] === '"') { field += '"'; i++; }
          else quoted = !quoted;
        } else if (!quoted && char === delimiter) {
          line.push(field); field = "";
        } else if (!quoted && (char === "\n" || char === "\r")) {
          if (char === "\r" && text[i + 1] === "\n") i++;
          if ([...line, field].some(clean)) result.push([...line, field]);
          line = []; field = "";
        } else field += char;
      }
      if (quoted) throw bad("Check the unmatched quotation mark in your file.");
      if ([...line, field].some(clean)) result.push([...line, field]);
      return result;
    }

    function ingestResult(donors, giftCount, duplicateCount, files, message) {
      return { donors, gifts: giftCount, duplicates: duplicateCount, imported: donors, donors_imported: donors,
        gifts_imported: giftCount, parsed_donors: donors, parsed_gifts: giftCount, files_processed: files,
        errors: [], warnings: [], message };
    }

    async function ingest(form) {
      const files = form?.getAll("files") ?? [];
      if (!files.length || files.length > 8 || files.some((file) => file.size > 1024 * 1024)) {
        throw bad("Choose up to eight sample files, each under 1 MB.");
      }
      const known = fixture.demo_input_sha256 ?? {};
      const provided = new Set(files.map((file) => file.name));
      if (provided.size === Object.keys(known).length && files.length === provided.size && files.every((file) => known[file.name])) {
        for (const file of files) {
          if (await digestFile(file) !== known[file.name]) {
            throw bad("These files differ from the bundled demo files. Choose the built-in demo files or upload a fictional CSV.");
          }
        }
        return ingestResult(fixture.donors.length, Object.values(fixture.donor_details).flatMap((item) => item.gifts).length,
          fixture.duplicates.length, files.length, "The bundled demo records are already in this workspace.");
      }
      if (files.some((file) => !/\.(csv|tsv)$/i.test(file.name))) {
        throw bad("Choose Import demo files for the bundled documents, or use a fictional CSV or TSV with your own data.");
      }
      const mapping = JSON.parse(form.get("mapping") || "{}");
      const normalize = (value) => key(value).replace(/[^a-z0-9]/g, "");
      const incoming = [];
      for (const file of files) {
        const [header, ...lines] = columns((await file.text()).replace(/^\uFEFF/, ""), /\.tsv$/i.test(file.name) ? "\t" : ",");
        if (!header || !lines.length) throw bad("The file needs a header and at least one record.");
        const get = (line, ...aliases) => {
          for (const alias of aliases) {
            const mapped = mapping[alias];
            const index = header.findIndex((value) => normalize(value) === normalize(typeof mapped === "string" ? mapped : alias));
            if (index >= 0 && clean(line[index])) return clean(line[index]);
          }
          return "";
        };
        for (const [index, line] of lines.entries()) {
          const first = get(line, "first_name", "first");
          const last = get(line, "last_name", "last");
          const org = get(line, "org_name", "organization", "company");
          const name = get(line, "full_name", "name", "donor", "donor_name") || clean(first + " " + last) || org;
          const amountRaw = get(line, "amount", "gift_amount", "donation_amount");
          const amount = amountRaw ? Number(amountRaw.replace(/[$,]/g, "")) : null;
          const giftDate = get(line, "gift_date", "date", "donation_date");
          if (!name || (amountRaw && (!Number.isFinite(amount) || amount <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(giftDate)
            || Number.isNaN(Date.parse(giftDate)) || new Date(giftDate).toISOString().slice(0, 10) !== giftDate))) {
            throw bad("Check row " + (index + 2) + " in " + file.name + ". A gift needs a positive amount and date in YYYY-MM-DD format.");
          }
          const email = get(line, "email", "email_address");
          incoming.push({ name, first, last, org, email, city: get(line, "city"), amount, giftDate,
            digest: JSON.stringify([name, org, email, amount, giftDate, get(line, "gift_id", "transaction_id")]),
            source: file.name + "#" + (index + 2) });
        }
      }
      if (incoming.length > 500) throw bad("Use a file with no more than 500 fictional records.");
      let donorId = next([...details(), ...state.merges.map((item) => item.drop)]), giftId = next(gifts()), imported = 0, added = 0, pairs = 0;
      const digests = new Set(state.changes.importedRows ?? []);
      for (const row of incoming) {
        if (digests.has(row.digest)) continue;
        const id = donorId++;
        const donor = { id, full_name: row.name, first_name: row.first || row.name.split(" ")[0], last_name: row.last || null,
          org_name: row.org || null, donor_type: row.org ? "organization" : "individual", email: row.email || null,
          emails_all: row.email ? [row.email] : [], city: row.city || null, phone: null, status: "new", contact_type: "giver",
          score: null, tier: null, score_as_of: asOf(), is_sample: true, source_row: row.source };
        const gift = row.amount ? { id: giftId++, donor_id: id, gift_date: row.giftDate,
          amount: Math.round(row.amount * 100) / 100, source_row: row.source, status: "ok" } : null;
        const detail = { ...donor, gifts: gift ? [gift] : [], research_facts: [], outreach_drafts: [], merges: [], call_notes: [] };
        for (const other of donors()) {
          if (!row.email || key(other.email) !== key(row.email)) continue;
          data().duplicates.push({ id: next(data().duplicates), donor_a_id: other.id, donor_b_id: id,
            reasons: ["same email"], confidence: 0.95, status: "pending", created_at: new Date().toISOString(),
            donor_a: other, donor_b: donor, donor_a_gift_count: person(other.id).gifts.length, donor_b_gift_count: gift ? 1 : 0 });
          pairs++;
        }
        donors().push(donor);
        data().people.giver.push(donor);
        data().donor_details[id] = detail;
        updateGiftSummary(detail);
        digests.add(row.digest);
        imported++;
        added += gift ? 1 : 0;
      }
      state.changes.importedRows = [...digests];
      return ingestResult(imported, added, pairs, files.length,
        imported ? "Imported " + imported + " records into this copy." : "These records are already in this copy.");
    }

    function calendar() {
      return [...data().events.map((event) => ({ kind: "event", date: date(event.starts_at),
        time: event.starts_at.split("T")[1]?.slice(0, 5) ?? null, title: event.title, source: event.source,
        ref: "event:" + event.id, place: event.place, event_kind: event.event_kind, source_url: event.source_url, status: event.status })),
      ...data().tasks.filter((task) => task.due).map((task) => ({ kind: "task", date: task.due,
        time: task.time, title: task.title, source: task.source, ref: "task:" + task.id, task_kind: task.kind, done: task.done }))];
    }

    function savedCrm(resource, id, method, input, query) {
      const items = (state.crm[resource] ??= []);
      if (method === "GET") {
        const page = Number(query.get("page") || 1);
        return resource === "contacts" ? items : { data: items.slice((page - 1) * 1000, page * 1000), total: items.length };
      }
      if (method === "POST") {
        const item = { ...input, id: next(items) };
        items.push(item);
        return item;
      }
      const index = items.findIndex((item) => String(item.id) === id);
      if (method === "DELETE") {
        if (index !== -1) items.splice(index, 1);
        return { deleted: true };
      }
      const item = { ...items[index], ...input, id: Number(id) || id, ...(resource === "contacts" ? { contact_id: Number(id) } : {}) };
      if (index >= 0) items[index] = item;
      else items.push(item);
      return item;
    }


    async function dispatch(method, url, input = {}) {
      const [resource, idText, action] = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
      const id = Number(idText);
      const query = url.searchParams;
      if (method === "GET") {
        switch (resource) {
          case "health": return { status: "ok", ok: true, demo: true };
          case "public-mode": return { enabled: false };
          case "openapi.json": return { paths: routeTable };
          case "donors":
            return id ? { ...person(id), merges: [...(person(id).merges ?? []),
              ...state.merges.filter((item) => item.entry.kept_id === id).map((item) => item.entry)] } :
              donors().toSorted((a, b) => (b.score ?? -1) - (a.score ?? -1) || a.id - b.id);
          case "people": {
            if (idText === "attention") return attention().slice(0, Number(query.get("limit") || 6));
            if (action === "merges") return data().auto_merges[id] ?? { person_id: id, merged_from: 0, auto_merged: false, merges: [] };
            if (action === "interests") return state.changes.interests?.[id] ?? [];
            if (id) return person(id);
            const tab = query.get("type") ?? "giver";
            return { items: data().people[tab] ?? [], counts: { ...data().people.counts, ...Object.fromEntries(tabs.map((type) => [type, data().people[type].length])) } };
          }
          case "duplicates": return pending().map((pair) => ({ ...pair, donor_a: person(pair.donor_a_id), donor_b: person(pair.donor_b_id),
            donor_a_gift_count: person(pair.donor_a_id).gifts.length, donor_b_gift_count: person(pair.donor_b_id).gifts.length }));
          case "events":
            if (!id) return data().events;
            return { ...data().event_details[id], ...need(data().events.find((item) => item.id === id), "This event"),
              recipients: data().event_details[id]?.recipients ?? [], drafts: data().event_details[id]?.drafts ?? [] };
          case "community": return data().community_stats;
          case "context":
            if (idText === "status") return data().context_status;
            if (idText === "refresh") return { state: "done", status: "done" };
            return data().context;
          case "org-profile": return data().context.profile;
          case "home": {
            const summary = data().home_summary;
            return { ...summary, gifts_at_risk: attention().filter((item) => ["late", "failed", "skipped"].includes(item.badge)).length,
              duplicates: pending().length, tasks_today: data().tasks.filter((task) => task.due === asOf() && !task.done).length };
          }
          case "targets": {
            const raisedBetween = (start, end) => total(gifts().filter((gift) => gift.gift_date >= start && gift.gift_date <= end));
            if (idText === "quarters") {
              const targets = data().target_quarters;
              return { quarters: targets.quarters.map((quarter) => ({ ...quarter, raised: raisedBetween(quarter.start, quarter.end) })),
                ytd: { ...targets.ytd, raised: raisedBetween(String(targets.ytd.year) + "-01-01", asOf()) } };
            }
            const target = Object.fromEntries(Object.entries(data().targets).map(([period, entry]) => [period, entry]));
            return query.get("period") ? target[query.get("period")] : target;
          }
          case "tasks": return data().tasks.filter((task) => (query.get("due") !== "today" || task.due === asOf())
            && (!query.has("from") || task.due >= query.get("from")) && (!query.has("to") || task.due <= query.get("to"))
            && (!query.has("person_id") || task.person_id === Number(query.get("person_id"))));
          case "calendar": return calendar().filter((item) => (!query.has("kind") || item.kind === query.get("kind"))
            && (!query.has("from") || item.date >= query.get("from")) && (!query.has("to") || item.date <= query.get("to")))
            .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")));
          case "artifacts": return data().artifacts.filter((item) => !String(item.ref).startsWith("campaign:")
            || data().campaigns_demo.campaigns.some((campaign) => "campaign:" + campaign.id === item.ref));
          case "campaigns": {
            const campaigns = data().campaigns_demo.campaigns;
            return idText ? need(campaigns.find((item) => String(item.id) === idText), "This campaign") : campaigns;
          }
          case "drafts": return id ? need(drafts().find((item) => item.id === id), "This draft") : drafts();
          case "outbox": return data().campaigns_demo.outbox;
          case "icp": return data().icp;
          case "prospects": return id ? (data().prospect_details[id] ?? null) : data().prospects;
          case "crm": return savedCrm(idText, action, method, input, query);
          case "interest-tags": case "calls": case "pledges": return [];
        }
      } else {
        switch (resource) {
          case "tasks":
            if (idText === "generate") return { created: 0 };
            return editList("tasks", id, method, input);
          case "events":
            if (!action) return editList("events", id, method, input);
            break;
          case "undo": return undo(idText);
          case "ingest": return ingest(input);
          case "duplicates": {
            const pair = need(pending().find((item) => item.id === id), "This duplicate pair");
            if (action === "dismiss") { pair.status = "dismissed"; return { dismissed: true }; }
            if (action === "merge") return merge(pair, Number(input.keep_id ?? pair.donor_a_id));
            break;
          }
          case "merges": if (action === "undo") return undoMerge(id); break;
          case "people": {
            const donor = person(id);
            if (action === "merges") {
              if (input.action !== "keep") throw bad("This demo can undo manual merges. Reconstructing the original import rows requires the live service.");
              const review = data().auto_merges[id];
              for (const item of review?.merges ?? []) {
                item.review_action = "keep";
                item.reviewed_at = new Date().toISOString();
              }
              for (const row of [donor, ...tabs.flatMap((tab) => data().people[tab]).filter((row) => row.id === id),
                ...donors().filter((row) => row.id === id)]) row.auto_merged = false;
              if (review) review.auto_merged = false;
              return { action: "keep", restored: [] };
            }
            if (method === "PATCH" && !action) {
              const allowed = ["full_name", "first_name", "last_name", "city", "state", "notes", "tab_review"];
              const update = Object.fromEntries(Object.entries(input).filter(([field]) => allowed.includes(field)));
              Object.assign(donor, update);
              for (const row of [...donors(), ...tabs.flatMap((tab) => data().people[tab])]) if (row.id === id) Object.assign(row, update);
              return donor;
            }
            break;
          }
          case "crm": return savedCrm(idText, action, method, input, query);
          case "context":
            if (idText === "refresh") return { ...data().context_status, state: "done", status: "done" };
            if (idText === "run") return { ...data().context, state: "done", served_from: "fallback", cached: true,
              detail: "The demo uses the bundled organization context. Live website research is unavailable." };
            break;
          case "chat": if (idText !== "approve") return chat(input); break;
          case "ask": {
            const question = clean(input.question);
            const lower = key(question);
            const cached = data().ask_examples.find((example) => key(example.question) === lower);
            const matched = cached?.donor_ids ??
              (/late|overdue|lapse|quiet|missed/i.test(lower) ? attention().filter((entry) => ["late", "failed", "skipped"].includes(entry.badge)).map((entry) => entry.id)
                : donors().filter((row) => key(row.full_name) && lower.includes(key(row.full_name))).map((row) => row.id));
            const result = donors().filter((row) => matched.includes(row.id));
            return { question, interpretation: cached?.interpretation ?? (result.length ? "Matched against bundled demo records." :
                "Try asking who’s late on a gift or use the full name of a donor."),
              understood: !!cached || result.length > 0, filter: cached?.filter ?? null, intent: cached?.intent ?? null,
              donor_ids: result.map((row) => row.id), donors: result, served_from: "snapshot" };
          }
          case "outreach": return draftFor(id);
          case "drafts": {
            if (action !== "approve") break;
            const draft = need(drafts().find((item) => item.id === id), "This draft");
            Object.assign(draft, { status: "approved", approved_by: "Demo visitor", approved_at: new Date().toISOString() });
            const artifact = data().artifacts.find((item) => item.ref === "draft:" + draft.id && item.donor_id === draft.donor_id);
            if (artifact) artifact.status = "approved";
            return draft;
          }
        }
      }
      throw bad("This action requires the live service. The demo never makes calls or sends messages.", 501);
    }

    return {
      async request(method, url, input) {
        const result = await dispatch(method, url, input);
        if (method !== "GET") save();
        return clone(result);
      },
      reset() { state = initial(); save(); },
    };
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { createDemo };
  if (typeof window === "undefined") return;

  const storageKey = "gatherly:interactive-demo:v1";
  const marker = new URL("./__gatherly_demo/", document.baseURI);
  const staticFetch = window.fetch.bind(window);
  const nativeMessage = (operation, payload = {}) =>
    window.webkit.messageHandlers.gatherly.postMessage({ operation, ...payload });

  async function digestBundledFile(file) {
    const encoded = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(reader.result.split(",")[1]));
      reader.addEventListener("error", () => reject(reader.error));
      reader.readAsDataURL(file);
    });
    return nativeMessage("sha256", { base64: encoded });
  }

  async function loadAppleStatus(menu) {
    const status = menu.querySelector("[data-agent-mode]");
    try {
      const readiness = await nativeMessage("status");
      if (readiness.available) {
        menu.querySelector("summary").textContent = "On-device agent";
        status.textContent = "Chat uses Apple’s on-device model. Calls, live research, and sending are unavailable.";
      } else status.textContent = readiness.detail + " Scripted chat is available.";
    } catch {
      status.textContent = "The local model is unavailable. Scripted chat is available.";
    }
  }

  let engine;
  let queue = Promise.resolve();
  let savedLocally = true;
  function getEngine() {
    return engine ??= staticFetch(new URL("./snapshot.json?demo=1", document.baseURI)).then(async (response) => {
      if (!response.ok) throw Error("The demo data could not be loaded. Refresh and try again.");
      const fixture = await response.json();
      let saved;
      try { saved = JSON.parse(localStorage.getItem(storageKey) || "null"); } catch { /* start clean */ }
      return createDemo(fixture, saved, (state) => {
        try { localStorage.setItem(storageKey, JSON.stringify(state)); }
        catch {
          savedLocally = false;
          const status = document.querySelector("#gatherly-demo-status");
          if (status) status.textContent = "Storage is unavailable. Changes last until you refresh.";
        }
      }, (request) => nativeMessage("chat", request), digestBundledFile);
    });
  }

  window.fetch = function demoFetch(resource, options) {
    const url = new URL(resource instanceof Request ? resource.url : resource, document.baseURI);
    if (url.protocol !== marker.protocol || url.host !== marker.host) return Promise.reject(new TypeError("External requests are disabled in this demo."));
    if (!url.pathname.startsWith(marker.pathname)) {
      return staticFetch(resource, options);
    }
    const result = queue.then(async () => {
      try {
        const request = resource instanceof Request ? resource : null;
        const body = options?.body;
        const type = request?.headers.get("content-type") ?? "";
        const input = body instanceof FormData ? body
          : typeof body === "string" ? JSON.parse(body)
          : !request?.body ? {} : type.includes("multipart/form-data") ? await request.formData() : await request.json();
        const path = new URL("/" + url.pathname.slice(marker.pathname.length) + url.search, marker);
        const response = await (await getEngine()).request((options?.method ?? request?.method ?? "GET").toUpperCase(), path, input);
        return Response.json(response ?? null);
      } catch (error) {
        return Response.json({ detail: error.message }, { status: error.status || 500 });
      }
    });
    queue = result.catch(() => {});
    return result;
  };

  const NativeWebSocket = window.WebSocket;
  window.WebSocket = class DemoWebSocket extends NativeWebSocket {
    constructor(url, protocols) {
      if (new URL(url, marker).pathname.startsWith(marker.pathname)) {
        throw new DOMException("Live voice is unavailable in this demo.", "NotSupportedError");
      }
      super(url, protocols);
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    const menu = document.createElement("details");
    menu.id = "gatherly-demo";
    menu.innerHTML = '<summary>Interactive demo</summary><div class="gatherly-demo-panel">' +
      '<p>Fictional donors and gifts. Edits stay on this Mac.</p>' +
      '<p data-agent-mode>Chat replies are scripted. Calls, live research, and sending are unavailable.</p>' +
      '<a href="#/dashboard">Open donor workspace</a><button type="button">Reset demo data</button>' +
      '<p role="status" id="gatherly-demo-status"></p></div>';
    document.body.append(menu);
    void loadAppleStatus(menu);
    menu.querySelector("a").addEventListener("click", () => { menu.open = false; });
    const button = menu.querySelector("button");
    button.addEventListener("click", async () => {
      const status = menu.querySelector("#gatherly-demo-status");
      if (!button.dataset.confirm) {
        button.dataset.confirm = "yes";
        button.textContent = "Confirm reset";
        status.textContent = "This clears this Mac’s demo edits and restores the sample records.";
        return;
      }
      try {
        await queue;
        (await getEngine()).reset();
        if (savedLocally) {
          sessionStorage.removeItem("donor-desk-agent-chat");
          location.reload();
        } else status.textContent = "Demo data reset. Refresh the page to restart.";
      } catch (error) { status.textContent = error.message; }
    });
    if (!savedLocally) menu.querySelector("#gatherly-demo-status").textContent = "Storage is unavailable. Changes last until you refresh.";
  });
})();
