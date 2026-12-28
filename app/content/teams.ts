export interface Team {
  number: number;
  name: string;
  city: string;
  /** The team's own site. Its logo is app/images/teams/<number>.png, and <number>-dark.png in dark mode if the team has one. */
  url: string;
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

/** The teams that use the field: ChurroBots first, then by number. */
export const TEAMS: Team[] = [
  {
    number: 8048,
    name: "ChurroBots",
    city: "East Palo Alto",
    url: "https://www.churrobots.org/",
    logoTone: "bright",
  },
  {
    number: 100,
    name: "The Wildhats",
    city: "Woodside",
    url: "https://www.team100.org/",
  },
  {
    number: 114,
    name: "Eaglestrike",
    city: "Los Altos",
    url: "https://team114.org/",
    logoTone: "white",
  },
  {
    number: 751,
    name: "barn2robotics",
    city: "Portola Valley",
    url: "https://www.team751.com/",
    logoTone: "dark",
  },
  {
    number: 766,
    name: "M-A Bears",
    city: "Atherton",
    url: "https://www.team766.com/",
  },
  {
    number: 840,
    name: "Aragon Robotics",
    city: "San Mateo",
    url: "https://www.aragonrobotics.org/",
    logoTone: "white",
  },
  {
    number: 1700,
    name: "Gatorbotics",
    city: "Palo Alto",
    url: "https://gatorbotics.org/",
  },
  {
    number: 1868,
    name: "Space Cookies",
    city: "Mountain View",
    url: "https://frc.spacecookies.org/",
  },
  {
    number: 1967,
    name: "The Janksters",
    city: "San Jose",
    url: "https://team1967.ndsj.org/",
  },
  {
    number: 2813,
    name: "Gear Heads",
    city: "Saratoga",
    url: "https://team2813.com/",
    logoTone: "navy",
  },
  {
    number: 2854,
    name: "The Prototypes",
    city: "San Jose",
    url: "https://evhsrobotics.github.io/",
    logoTone: "white",
  },
  {
    number: 5940,
    name: "BREAD",
    city: "Redwood City",
    url: "https://www.team5940.org/",
    logoTone: "pale",
  },
  {
    number: 6036,
    name: "Peninsula Robotics",
    city: "Palo Alto",
    url: "https://www.team6036.com/",
  },
  {
    number: 6238,
    name: "Popcorn Penguins",
    city: "Los Altos",
    url: "https://www.popcornpenguins.com/",
    logoTone: "outline",
  },
  {
    number: 6962,
    name: "Antares",
    city: "Mountain View",
    url: "https://team6962.com/",
  },
  {
    number: 9400,
    name: "BagelBytes",
    city: "Santa Clara",
    url: "https://team9400.com/",
  },
];
