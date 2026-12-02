/**
 * Portfolio projects shown in Scene 04.
 *
 * To feature real NOFORM STUDIO work (e.g. Noir Hair Studios, YNG ACE Production),
 * drop full-page screenshots into public/projects/ and set the paths below:
 *   desktop: a 1280px-wide full-page PNG/JPG of the desktop site
 *   mobile:  a 390px-wide (or any 9:19-ish) full-page PNG/JPG of the mobile site
 * and set `name` / `type`. When a path is null the built-in concept layout is used.
 * The built-in layouts carry NO client names, metrics or testimonials.
 */
export interface Project {
  id: "hair" | "production";
  name: string;
  type: string;
  url: string;
  desktop: string | null;
  mobile: string | null;
}

export const PROJECTS: Project[] = [
  {
    id: "hair",
    name: "Hair studio",
    type: "Booking website",
    url: "hairstudio.example",
    desktop: null,
    mobile: null,
  },
  {
    id: "production",
    name: "Music production",
    type: "Portfolio + sessions",
    url: "production.example",
    desktop: null,
    mobile: null,
  },
];
