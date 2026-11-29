import { useEffect, useRef } from "react";
import {
  Activity,
  CalendarDays,
  CopyCheck,
  FileSpreadsheet,
  MessageSquareText,
  Send,
} from "lucide-react";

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
    <a
      href="https://testflight.apple.com/join/A7EzzzVY"
      aria-label="Mac beta on TestFlight"
    >
      Mac beta
    </a>
  </nav>
);

const workflows = [
  {
    icon: FileSpreadsheet,
    title: "Start with the files you have",
    description:
      "Bring spreadsheets, Word tables, and notes into one donor workspace. Review the structured records before moving on.",
    visual: "files",
  },
  {
    icon: CopyCheck,
    title: "Clean up duplicate records",
    description:
      "See possible matches side by side. Review suggested merges and keep the donor’s giving history together.",
    visual: "matches",
  },
  {
    icon: Activity,
    title: "Catch late and failed gifts",
    description:
      "See when a regular gift is overdue or a payment failed, then prioritize the right check-in.",
    visual: "gifts",
  },
  {
    icon: CalendarDays,
    title: "Plan the next follow-up",
    description:
      "Keep outreach tasks next to events on the calendar. Open a day, see what’s due, and review the event audience.",
    visual: "calendar",
  },
  {
    icon: MessageSquareText,
    title: "Ask about your donors",
    description:
      "Start with a question, see how Gatherly interpreted it, and explore the records behind the answer.",
    visual: "ask",
  },
  {
    icon: Send,
    title: "Review outreach before sending",
    description:
      "Prepare donor messages and event invitations. Review the draft and audience before approving outreach in the connected app.",
    visual: "outreach",
  },
] as const;

const previews = {
  files: (
    <div className="gatherly-file-stack">
      <span>Donor spreadsheet</span>
      <span>Meeting notes</span>
      <span>Giving history</span>
    </div>
  ),
  matches: (
    <div className="gatherly-preview-count">
      <strong>9</strong>
      <span>Possible duplicates</span>
    </div>
  ),
  gifts: (
    <div className="gatherly-preview-count">
      <strong>5</strong>
      <span>Regular gifts look late</span>
    </div>
  ),
  calendar: (
    <div className="gatherly-preview-week">
      {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
        <span key={day}>{day}</span>
      ))}
    </div>
  ),
  ask: (
    <div className="gatherly-preview-question">
      What should I know about a donor?
    </div>
  ),
  outreach: (
    <div className="gatherly-preview-review">
      <span>Draft ready</span>
      <span>Awaiting review</span>
    </div>
  ),
};

export const GatherlyDemoPage = () => {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <main className="gatherly-demo" aria-labelledby="gatherly-demo-title">
      <div className="gatherly-demo-site">
        <header className="gatherly-demo-header">
          <a className="gatherly-demo-brand" href="#/welcome">
            gatherly
          </a>
          <GatherlyPublicNav currentPage="demo" />
        </header>
        <section
          className="gatherly-demo-hero"
          aria-labelledby="gatherly-demo-title"
        >
          <div className="gatherly-demo-intro">
            <h1 id="gatherly-demo-title" ref={heading} tabIndex={-1}>
              Know who needs <span>to hear from you.</span>
            </h1>
            <div className="gatherly-demo-intro-copy">
              <p>
                Gatherly helps nonprofit teams organize donor records, spot
                missed gifts, and decide who to reach out to next.
              </p>
              <a className="gatherly-demo-cta" href="#/dashboard">
                {SAMPLE_BUILD ? "Try the sample workspace" : "Open workspace"}
              </a>
              <p className="gatherly-demo-beta-note">
                Mac beta requires Apple silicon, macOS 26 or later, and Apple
                Intelligence. Check TestFlight for availability.
              </p>
            </div>
          </div>
          <figure
            className="gatherly-demo-stage"
            aria-label="Gatherly on a phone"
          >
            <div className="gatherly-device-motion">
              <div className="gatherly-device">
                <img
                  src="./demo/gatherly-mobile.jpg"
                  width={390}
                  height={844}
                  alt="Gatherly’s sample dashboard on a phone"
                  fetchPriority="high"
                />
              </div>
            </div>
            <div className="gatherly-stage-note gatherly-stage-note-gifts">
              <Activity size={20} aria-hidden="true" />
              <div>
                <strong>5 regular gifts</strong>
                <span>Look late in the sample</span>
              </div>
            </div>
            <div className="gatherly-stage-note gatherly-stage-note-matches">
              <CopyCheck size={20} aria-hidden="true" />
              <div>
                <strong>9 possible duplicates</strong>
                <span>Ready for review</span>
              </div>
            </div>
          </figure>
        </section>
        <section
          className="gatherly-demo-workflows"
          aria-labelledby="gatherly-demo-workflows"
        >
          <div className="gatherly-demo-section-heading">
            <h2 id="gatherly-demo-workflows">
              From donor records to your next conversation
            </h2>
            <p>See what to check, who to call, and what needs approval.</p>
          </div>
          <ul className="gatherly-feature-grid" role="list">
            {workflows.map(({ icon: Icon, title, description, visual }) => (
              <li className="gatherly-feature" key={visual}>
                <Icon aria-hidden="true" size={21} strokeWidth={1.7} />
                <h3>{title}</h3>
                <p>{description}</p>
                <div
                  className={`gatherly-feature-art gatherly-feature-art-${visual}`}
                  aria-hidden="true"
                >
                  {previews[visual]}
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section
          className="gatherly-demo-visit"
          aria-labelledby="gatherly-demo-visit"
        >
          <div>
            <h2 id="gatherly-demo-visit">
              See what the team can do in one workspace.
            </h2>
            <p>
              Track progress against your goal, open the impact notes behind the
              numbers, and see what the day’s briefing recommends. A connected
              workspace also supports dictation and call notes.
            </p>
            {SAMPLE_BUILD && (
              <>
                <p className="gatherly-demo-sample-note">
                  The public workspace uses read-only sample data.
                </p>
                <ul className="gatherly-demo-links" role="list">
                  <li>
                    <a href="#/contacts">Browse donor records</a>
                  </li>
                  <li>
                    <a href="#/calendar">Explore the calendar</a>
                  </li>
                  <li>
                    <a href="#/ask">Try sample questions</a>
                  </li>
                </ul>
              </>
            )}
          </div>
          <figure className="gatherly-demo-desktop">
            <img
              src="./demo/gatherly-dashboard.jpg"
              width={1280}
              height={800}
              alt="Gatherly’s dashboard shows fundraising progress, outreach tasks, gift alerts, and upcoming events."
              loading="lazy"
            />
            <figcaption>Gatherly dashboard with sample data</figcaption>
          </figure>
        </section>
      </div>
    </main>
  );
};
