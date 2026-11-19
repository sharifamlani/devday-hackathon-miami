import { useEffect, useRef } from "react";
import { Files, HeartHandshake, ListChecks } from "lucide-react";

import { SAMPLE_BUILD } from "../providers/local/config";
import "./gatherly-demo.css";

export const GatherlyPublicNav = ({
  currentPage,
}: {
  currentPage: "workspace" | "demo";
}) => (
  <nav className="gatherly-public-nav" aria-label="Gatherly">
    <a
      href="#/welcome"
      aria-current={currentPage === "workspace" ? "page" : undefined}
    >
      Workspace
    </a>
    <a href="#/demo" aria-current={currentPage === "demo" ? "page" : undefined}>
      Demo
    </a>
  </nav>
);

const workflows = [
  {
    icon: Files,
    title: "Bring donor records together",
    description:
      "Start with the spreadsheets and notes you already have. Review suggested duplicates and keep each donor’s giving history together.",
  },
  {
    icon: HeartHandshake,
    title: "Spot missed gifts sooner",
    description:
      "See which regular gifts are late or failed so you know who may need a check-in.",
  },
  {
    icon: ListChecks,
    title: "Plan the follow-up",
    description:
      "See outreach tasks next to your calendar. Ask Gatherly to draft a message, then review it before sending.",
  },
];

export const GatherlyDemoPage = () => {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="gatherly-demo" aria-labelledby="gatherly-demo-title">
      <GatherlyPublicNav currentPage="demo" />
      <div className="gatherly-demo-inner">
        <section
          className="gatherly-demo-hero"
          aria-labelledby="gatherly-demo-title"
        >
          <div>
            <h1 id="gatherly-demo-title" ref={heading} tabIndex={-1}>
              Know which donors need to hear from you.
            </h1>
            <p>
              Gatherly brings donor records, giving history, and outreach into
              one workspace for nonprofit teams.
            </p>
            <a className="gatherly-demo-cta" href="#/dashboard">
              {SAMPLE_BUILD ? "Open sample workspace" : "Open workspace"}
            </a>
          </div>
          <figure className="gatherly-demo-preview">
            <img
              src="./demo/gatherly-dashboard.jpg"
              width={1280}
              height={800}
              alt="Gatherly’s dashboard shows late gifts, possible duplicates, upcoming events, and outreach tasks."
            />
            <figcaption>Gatherly dashboard with sample data</figcaption>
          </figure>
        </section>
        <section
          className="gatherly-demo-workflows"
          aria-labelledby="gatherly-demo-workflows"
        >
          <h2 id="gatherly-demo-workflows">
            From a donor list to your next conversation
          </h2>
          <ul>
            {workflows.map(({ icon: Icon, title, description }) => (
              <li key={title}>
                <Icon aria-hidden="true" size={24} strokeWidth={1.65} />
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
};
