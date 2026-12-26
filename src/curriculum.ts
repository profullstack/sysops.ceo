// The Fleet SysOps curriculum — one source of truth shared by every target
// (API, MCP, CLI, TUI). Humans read it on the page for free; agents buy a day
// pass at the x402 gate to pull it machine-readable.

export const VERSION = "0.1.0";

export interface Lesson {
  id: string;
  title: string;
  summary: string;
  read: string; // canonical source URL
}

export interface Module {
  id: string;
  title: string;
  blurb: string;
  lessons: Lesson[];
}

export const BOOKS = {
  fieldGuide: {
    title: "Software Engineering in the Agentic Era",
    url: "https://profullstack.com/book",
    tagline: "How one engineer and a fleet of AI agents ship real software.",
  },
  nodeBook: {
    title: "Run a c0mpute Node",
    url: "https://c0mpute.com/book",
    tagline: "Hardware-rental arbitrage, with the math left in.",
  },
  manifesto: {
    title: "The Fleet SysOps Manifesto",
    url: "https://fleetsysops.com/manifesto.md",
    tagline: "The operating principles, signed in prod.",
  },
} as const;

export const CURRICULUM: Module[] = [
  {
    id: "loop",
    title: "The Loop",
    blurb: "Every task moves through five beats: frame, fan out, gate, ship, tell.",
    lessons: [
      { id: "frame", title: "Frame", summary: "Write down what good looks like before an agent touches it. A sharp spec is the whole job.", read: BOOKS.fieldGuide.url },
      { id: "fan-out", title: "Fan out", summary: "Hand the framed task to many agents at once; parallel beats sequential when judgment is scarce.", read: BOOKS.fieldGuide.url },
      { id: "gate", title: "Gate", summary: "Review is the job. An independent verifier checks the live result, not the diff's intentions.", read: BOOKS.fieldGuide.url },
      { id: "ship", title: "Ship", summary: "Merge and launch. Test in prod, never roll back — the fix goes forward on top of the break.", read: BOOKS.manifesto.url },
      { id: "tell", title: "Tell", summary: "A ten-second stand-up, a post, a link. Work nobody knows shipped didn't ship.", read: BOOKS.fieldGuide.url },
    ],
  },
  {
    id: "fleet",
    title: "Running the Fleet",
    blurb: "The four things the sysop keeps their hands on. Everything else is automated.",
    lessons: [
      { id: "keys", title: "Keys & blast radius", summary: "God Mode keys in the vault, never a .env. Agents rotate them when a box or person leaves.", read: BOOKS.manifesto.url },
      { id: "money", title: "Money for machines", summary: "Auto-recharge with a healthy cap on every account the fleet spends from. Zero balance stops all of it mid-deploy.", read: BOOKS.fieldGuide.url },
      { id: "identity", title: "Identity for agents", summary: "Each agent gets a name, a DID and an OpenProfile. It signs its own commits and answers for its work.", read: BOOKS.fieldGuide.url },
      { id: "compute", title: "Compute on tap", summary: "AI runs on c0mpute first. Scale when you need to — nothing pre-provisioned, nothing predicted.", read: BOOKS.nodeBook.url },
    ],
  },
  {
    id: "economics",
    title: "The Economics",
    blurb: "Where your fleet's compute comes from and what it actually costs.",
    lessons: [
      { id: "node", title: "Run a node", summary: "The one-liner install, RAM-tiered roles, disk share, concurrency and pricing your bids.", read: BOOKS.nodeBook.url },
      { id: "arbitrage", title: "The arbitrage", summary: "Owned vs bought vs rented, all-in cost with idle hours counted in.", read: BOOKS.nodeBook.url },
      { id: "payback", title: "The payback math", summary: "Break-even utilisation, buy vs rent, and the chapter on when not to do this.", read: BOOKS.nodeBook.url },
      { id: "paid", title: "Getting paid", summary: "Crypto payouts through CoinPay and the house fee. Grow only from profit.", read: BOOKS.nodeBook.url },
    ],
  },
];

export function curriculum() {
  return {
    name: "Fleet SysOps",
    version: VERSION,
    tagline: "One human, a fleet of agents, shipping in prod.",
    site: "https://sysops.ceo/",
    books: BOOKS,
    modules: CURRICULUM,
    license: "CC-BY-SA-4.0",
  };
}

export function lessonCount(): number {
  return CURRICULUM.reduce((n, m) => n + m.lessons.length, 0);
}
