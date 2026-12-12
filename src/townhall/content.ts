// All on-screen text and timing for the town hall video. Edit here.
export type IconName =
  | "problem" | "brainstorm" | "solution"
  | "requirements" | "flowchart" | "wireframe"
  | "code" | "collaboration" | "testing"
  | "prototype" | "validated";

export type Scene = {
  title: string;
  seconds: number;
  cards: { heading: string; body: string; icon: IconName }[];
};

export const scenes: Scene[] = [
  {
    title: "Idea",
    seconds: 17,
    cards: [
      { heading: "Problems", icon: "problem", body: "AML processes today remain highly manual and operationally intensive, while increasing regulatory expectations continue to make these traditional approaches harder to sustain." },
      { heading: "Brainstorming", icon: "brainstorm", body: "To address these challenges, the team explored how Agentic AI could streamline AML operations by automating repetitive tasks and enhancing efficiency." },
      { heading: "Solution", icon: "solution", body: "Through these discussions, we found the solution: an Agentic AI solution designed to automate key AML activities and modernize compliance operations." },
    ],
  },
  {
    title: "Planning and Design",
    seconds: 13,
    cards: [
      { heading: "Requirement Gathering", icon: "requirements", body: "The team collected and analysed user needs, business goals and key requirements." },
      { heading: "Flowcharts and Architecture Diagram", icon: "flowchart", body: "The team mapped out system workflows and designed the system structure and component connections." },
      { heading: "Wireframes", icon: "wireframe", body: "The team designed the user interface and layout to visualise the system before development begins." },
    ],
  },
  {
    title: "Development Journey",
    seconds: 17,
    cards: [
      { heading: "Development Begins", icon: "code", body: "The team begins transforming the planned solution into a working system by developing core features, writing code, and building the user interface." },
      { heading: "Collaboration & Progress Tracking", icon: "collaboration", body: "The team collaborates to review development tasks, track project progress, and manage code changes through Git commits and feature branches." },
      { heading: "Testing & Refinement", icon: "testing", body: "The team tests the application, resolves identified issues, and validates completed features to ensure the solution is stable and ready for use." },
    ],
  },
  {
    title: "Current Progress",
    seconds: 13,
    cards: [
      { heading: "Finished Prototype", icon: "prototype", body: "After months of ideation and development, the Ultra prototype was successfully brought to life, transforming a vision into a functional solution." },
      { heading: "Testing the Prototype", icon: "validated", body: "Through testing and validation, the team refined the solution and demonstrated how Ultra could support a more efficient and intelligent approach to AML operations." },
    ],
  },
];

export const LEAD_IN = 1.2; // seconds before the first card of a scene
export const TAIL = 0.4;

export const cardStartSeconds = (scene: Scene, i: number) =>
  LEAD_IN + (i * (scene.seconds - LEAD_IN - TAIL)) / scene.cards.length;
