import META from "./projects.json";

/**
 * Real NOFORM STUDIO projects shown in Scene 04 (screenshots supplied by the studio).
 * Sources live in assets-src/projects/; run `python3 scripts/prepare_projects.py`
 * after replacing them. `sections` are stacked vertically and scrolled; `chips` are
 * real UI fragments (buttons) cropped from the screenshots that float above the browser.
 */
export interface Chip {
  key: keyof typeof META;
  width: number;
  x: number;
  y: number;
  at: number;
}
export interface Project {
  name: string;
  type: string;
  sections: (keyof typeof META)[];
  chips: Chip[];
}

export const PROJECTS: Project[] = [
  {
    name: "Noir Hair Studios",
    type: "Booking website",
    sections: ["noir-hero"],
    chips: [
      { key: "noir-book", width: 430, x: 540, y: 1150, at: 11.72 },
      { key: "noir-call", width: 360, x: 96, y: 1250, at: 11.9 },
    ],
  },
  {
    name: "YNG ACE Production",
    type: "Production portfolio",
    sections: ["yng-hero", "yng-gallery", "yng-energy"],
    chips: [
      { key: "yng-create", width: 400, x: 560, y: 1160, at: 13.18 },
      { key: "yng-explore", width: 470, x: 96, y: 1265, at: 13.34 },
    ],
  },
];

export { META as PROJECT_META };
