import type { ReactNode } from "react";

// The posted rules. Everything here is public: never add entry codes, where
// keys are kept, Wi-Fi details, or internal host names.

export const RULES_VERSION = "2.5";
export const RULES_DATE = "2026-12-25";

export const SCHEDULER_URL =
  "https://practice-field-scheduler.tomsawyerlabs.com";
export const SCHEDULER_HOST = SCHEDULER_URL.replace("https://", "");
const PFMS_URL = "https://pfms.tomsawyerlabs.com";
const LAB_URL = "https://tomsawyerlabs.com";
// The Google Maps listing for Tom Sawyer Labs.
export const MAPS_URL = "https://www.google.com/maps?cid=12540567134339961250";
export const ADDRESS = "2555 Pulgas Ave, Building B, East Palo Alto, CA 94303";
const CONDUCT_URL =
  "https://www.firstinspires.org/programs/youth-protection-program";

export type SafetyIconName = "glasses" | "shoes" | "hoodie" | "hair";

export interface Rule {
  title: string;
  body?: ReactNode;
  icon?: SafetyIconName;
  emphasis?: "warning";
}

export interface RuleSection {
  id: string;
  title: string;
  intro?: ReactNode;
  layout?: "safety" | "checklist" | "cards" | "list" | "scheduling";
  rules: Rule[];
}

export const SCHEDULING_STATS = [
  { value: "4", label: "places per slot" },
  { value: "7", label: "bookings per week", note: "Monday to Sunday" },
  { value: "1", label: "priority booking per week" },
] as const;

export const SECTIONS: RuleSection[] = [
  {
    id: "safety",
    title: "Safety",
    layout: "safety",
    intro: "For students and adults working on or near the robots.",
    rules: [
      {
        title: "Safety glasses on",
        body: "Students wear them at all times.",
        icon: "glasses",
      },
      {
        title: "Closed-toe shoes only",
        icon: "shoes",
      },
      {
        title: "No drawstring hoodies",
        icon: "hoodie",
      },
      {
        title: "Hair secured",
        icon: "hair",
      },
    ],
  },
  {
    id: "clean-up",
    title: "Before you leave",
    layout: "checklist",
    rules: [
      {
        title: "Take all food trash out after every session",
        body: "That includes wrappers with food residue. Don’t give critters a source of food. No open liquids in the trash.",
      },
      {
        title: "Take all trash to the short painted dumpster",
        body: "It’s in the dumpster area, marked on the site map.",
      },
      {
        title: "Vacuum and reset the field",
        body: "Leave it set up for the start of a match.",
      },
      {
        title: "Repair any holes you made in the carpet",
        body: "Gaff tape is available.",
      },
      { title: "Never leave a charging battery unattended" },
      {
        title: "Take your robots and tools with you",
        body: "On limited occasions they may stay, for no more than 24 hours.",
      },
    ],
  },
  {
    id: "who",
    title: "Who can be here",
    layout: "cards",
    rules: [
      {
        title: "One team adult for every 5 students",
        body: "They must be in the building, so don’t hang out in your car. Stepping out for a couple of minutes is fine, to pick up food at the gate or use the bathroom.",
      },
      {
        title: "Students in grades 8–12 only",
        body: "This applies to adults’ own kids too.",
      },
    ],
  },
  {
    id: "space",
    title: "Using the space",
    layout: "list",
    rules: [
      {
        title: "Hands off the large power tools",
        body: "Nobody may use or touch the ones in the warehouse.",
      },
      { title: "No playing around inside the warehouse" },
      { title: "No music with offensive language" },
      {
        title: "Ask before you take photos or video",
        body: "You need another team’s explicit consent to photograph or film their robot.",
      },
      {
        title: "Use the portable for its bathroom and sink only",
        body: "Don’t leave any trash inside. The snacks there aren’t for students.",
      },
      {
        title: "Welcome the neighbors",
        body: "Bloomhouse is a shared space with meetings, festivals, farmers markets, and more, so community members may wander in. Be sensitive, thoughtful, and safe. Welcome their questions, and encourage them to get into robotics where it fits.",
      },
    ],
  },
  {
    id: "conduct",
    title: "Conduct",
    layout: "list",
    intro: (
      <>
        Follow the <br />
        <a className="nowrap" href={CONDUCT_URL}>
          FIRST Code of Conduct
        </a>
      </>
    ),
    rules: [
      { title: "Exhibit Gracious Professionalism® at all times" },
      { title: "Ensure the safety of all participants" },
      {
        title: "No bullying or harassment",
        body: "No profane or insulting language, and no actual or threatened violence.",
      },
      { title: "Follow all Youth Protection Program (YPP) policies" },
      { title: "Report any unsafe behavior" },
      {
        title: "Breaking the code can end your access",
        body: "Anyone who doesn’t comply may be barred from participating at Bloomhouse, and that may extend to their entire team.",
        emphasis: "warning",
      },
    ],
  },
  {
    id: "scheduling",
    title: "Scheduling",
    layout: "scheduling",
    intro: (
      <>
        Reserve field time in the <br />
        <a className="nowrap" href={SCHEDULER_URL}>
          Practice Field Scheduler
        </a>
      </>
    ),
    rules: [
      {
        title: "Each slot has 4 places",
        body: "Every robot booked takes one, including a second robot from the same team. When the places are full, you go on the waitlist.",
      },
      {
        title: "Book up to 7 times a week",
        body: "You can book more, but the extras go last in line. Weeks run Monday to Sunday, and a team’s extra robots don’t count.",
      },
      {
        title: "Get one priority booking a week",
        body: "It goes ahead of every ordinary booking, even earlier ones. That can move an ordinary booking to the waitlist, up until the slot starts.",
      },
      {
        title: "Not coming? Cancel as soon as you know",
        body: "The next team on the waitlist moves up, and the scheduler tells them on Slack. Keeping the calendar up to date gets the field the most use.",
      },
      {
        title: "You can host a buddy team",
        body: "Book them as a guest team. They count toward your 7 bookings, and they don’t have to be one of the field’s regular teams. Make sure they know and follow these rules.",
      },
      {
        title: "Work it out with other teams",
        body: "Contact them on Slack with questions or to find alternatives. People’s names there include their team numbers.",
      },
    ],
  },
];

export const VISIT: Rule[] = [
  {
    title: "Address",
    body: <a href={MAPS_URL}>{ADDRESS}</a>,
  },
  {
    title: "Parking",
    body: (
      <>
        Park inside the gate, in the lot marked on the map.
        <br />
        Please don’t park in the neighbor’s lot.
      </>
    ),
  },
  {
    title: "Getting in",
    body: "Scheduled teams get entry and lock-up instructions privately.",
  },
  {
    title: "Bathrooms",
    body: "They’re in the portable. Access is on the tablet near the front door.",
  },
  {
    title: "Connecting your robot",
    body: (
      <>
        The field runs <a href={PFMS_URL}>pFMS</a>, our open-source practice
        field management system. Its page only opens on the field’s network.
      </>
    ),
  },
  {
    // The same address shows the public site to anyone outside the lab.
    title: "3D printers and other tools",
    body: (
      <>
        On the lab’s network, open <a href={LAB_URL}>tomsawyerlabs.com</a> to
        use our 3D printers and other available tools.
      </>
    ),
  },
  {
    title: "Heating and cooling",
    body: (
      <>
        The heat works, but insulation is insufficient. Bring layers.
        <br />
        The air conditioning currently does not function.
      </>
    ),
  },
  {
    title: "Liability",
    body: "All liability while using the warehouse lies with the team whose members or adults are affected while in it.",
  },
];
