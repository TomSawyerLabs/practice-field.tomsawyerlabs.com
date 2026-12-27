export interface Team {
  number: number;
  name: string;
  city: string;
  /** The team's own site. Its logo is app/images/teams/<number>.png. */
  url: string;
  /** For a white or pale logo, which wouldn't show on the usual white. */
  darkLogo?: boolean;
}

/** The teams that use the field: ChurroBots first, then by number. */
export const TEAMS: Team[] = [
  {
    number: 8048,
    name: "ChurroBots",
    city: "East Palo Alto",
    url: "https://www.churrobots.org/",
    darkLogo: true,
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
    darkLogo: true,
  },
  {
    number: 751,
    name: "barn2robotics",
    city: "Portola Valley",
    url: "https://www.team751.com/",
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
    darkLogo: true,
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
  },
  {
    number: 2854,
    name: "The Prototypes",
    city: "San Jose",
    url: "https://evhsrobotics.github.io/",
    darkLogo: true,
  },
  {
    number: 5940,
    name: "BREAD",
    city: "Redwood City",
    url: "https://www.team5940.org/",
    darkLogo: true,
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
