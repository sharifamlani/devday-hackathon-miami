extension GatherlyApp {
    static let smokeScript = """
        const pause = (duration) => new Promise((resolve) => setTimeout(resolve, duration));
        const limit = Date.now() + 12_000;
        while (!document.querySelector('input[data-hotkeys="composer"]') && Date.now() < limit) await pause(100);
        if (!document.querySelector('input[data-hotkeys="composer"]')) throw Error("The Gatherly chat composer did not render.");
        const ready = await window.webkit.messageHandlers.gatherly.postMessage({ operation: "status" });
        if (!ready.available) throw Error(ready.detail);
        const route = "/__gatherly_demo";
        const get = async (path) => {
          const response = await fetch(route + path);
          if (!response.ok) throw Error("Failed to load " + path + " (" + response.status + ").");
          return response.json();
        };
        const donors = await get("/donors");
        const name = "Hye-jin Park";
        const donor = donors.find((person) => person.full_name === name);
        if (!donor) throw Error("The fictional donor snapshot did not load.");
        const response = await fetch(route + "/chat/stream", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: "Draft a follow-up email for " + name + "." }),
        });
        if (!response.ok) throw Error("The app's local chat request failed.");
        const answer = await response.json();
        if (answer.demo || !answer.steps?.some((step) => step.tool === "draft_email")) {
          throw Error("On-device chat did not produce a draft: " + answer.reply);
        }
        const updated = await get("/donors/" + donor.id);
        if (!updated.outreach_drafts[0]?.subject) throw Error("The draft did not reach the donor profile.");
        if (!localStorage.getItem("gatherly:interactive-demo:v1")) throw Error("The demo draft was not persisted.");
        const manifest = await (await fetch("/sample/manifest.json")).json();
        const form = new FormData();
        for (const { name } of manifest.files) {
          const sample = await fetch("/sample/" + name);
          form.append("files", new Blob([await sample.arrayBuffer()]), name);
        }
        const ingest = await fetch(route + "/ingest", { method: "POST", body: form });
        const imported = await ingest.json();
        if (!ingest.ok || imported.donors !== donors.length) throw Error("The bundled files could not be verified.");
        return donors.length + " donors, Apple model reply, saved draft, bundled-file import";
        """
}
