export interface Team {
  number: number;
  name: string;
  city: string;
  /** The team's own site. Its logo is app/images/teams/<number>.png, and <number>-dark.png in dark mode if the team has one. */
  url: string;
  /** The team from the field's own city, East Palo Alto. It gets a tag. */
  hometown?: boolean;
  /** The glow behind the logo on hover, from the logo's own colors, at 60%. */
  glow: string;
  /** How to recolor a logo that wouldn't show on the page in one of the modes. */
  logoTone?: LogoTone;
}

/**
 * The page's background shows through every logo. Styles are in global.css.
 * - white: a white logo, dark in light mode
 * - pale: a cream logo, toast brown in light mode
 * - bright: a yellow logo, deeper in light mode
 * - dark: a black logo, light in dark mode
 * - navy: a navy logo, a lighter blue in dark mode
 * - outline: a full-color logo with dark edges, outlined in dark mode
 */
export type LogoTone =
  | "white"
  | "pale"
  | "bright"
  | "dark"
  | "navy"
  | "outline";

/** The house teams: the hometown team first, then by number. */
export const TEAMS: Team[] = [
  {
    number: 8048,
    name: "ChurroBots",
    city: "East Palo Alto",
    url: "https://www.churrobots.org/",
    hometown: true,
    glow: "#ffb01f99",
    logoTone: "bright",
  },
  {
    number: 100,
    name: "The Wildhats",
    city: "Woodside",
    url: "https://www.team100.org/",
    glow: "#f55f1f99",
  },
  {
    number: 114,
    name: "Eaglestrike",
    city: "Los Altos",
    url: "https://team114.org/",
    glow: "#7f8fa699",
    logoTone: "white",
  },
  {
    number: 751,
    name: "barn2robotics",
    city: "Portola Valley",
    url: "https://www.team751.com/",
    glow: "#2f80d099",
    logoTone: "dark",
  },
  {
    number: 766,
    name: "M-A Bears",
    city: "Atherton",
    url: "https://www.team766.com/",
    glow: "#a8475f99",
  },
  {
    number: 840,
    name: "Aragon Robotics",
    city: "San Mateo",
    url: "https://www.aragonrobotics.org/",
    glow: "#7f8fa699",
    logoTone: "white",
  },
  {
    number: 1700,
    name: "Gatorbotics",
    city: "Palo Alto",
    url: "https://gatorbotics.org/",
    glow: "#2fa84a99",
  },
  {
    number: 1868,
    name: "Space Cookies",
    city: "Mountain View",
    url: "https://frc.spacecookies.org/",
    glow: "#2f98d899",
  },
  {
    number: 1967,
    name: "The Janksters",
    city: "San Jose",
    url: "https://team1967.ndsj.org/",
    glow: "#e8101899",
  },
  {
    number: 2813,
    name: "Gear Heads",
    city: "Saratoga",
    url: "https://team2813.com/",
    glow: "#4a5cf099",
    logoTone: "navy",
  },
  {
    number: 2854,
    name: "The Prototypes",
    city: "San Jose",
    url: "https://evhsrobotics.github.io/",
    glow: "#7f8fa699",
    logoTone: "white",
  },
  {
    number: 5940,
    name: "BREAD",
    city: "Redwood City",
    url: "https://www.team5940.org/",
    glow: "#e0a05099",
    logoTone: "pale",
  },
  {
    number: 6036,
    name: "Peninsula Robotics",
    city: "Palo Alto",
    url: "https://www.team6036.com/",
    glow: "#0099cc99",
  },
  {
    number: 6238,
    name: "Popcorn Penguins",
    city: "Los Altos",
    url: "https://www.popcornpenguins.com/",
    glow: "#d8404c99",
    logoTone: "outline",
  },
  {
    number: 6962,
    name: "Antares",
    city: "Mountain View",
    url: "https://team6962.com/",
    glow: "#e0bf4a99",
  },
  {
    number: 9400,
    name: "BagelBytes",
    city: "Santa Clara",
    url: "https://team9400.com/",
    glow: "#7f8fa699",
  },
];
