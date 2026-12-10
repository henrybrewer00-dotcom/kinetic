/** Every component that ships in the library. Counts on the site come from here. */
export const CATALOG = [
  { id: "invite-modal", cat: "Overlays" },
  { id: "usage-meter", cat: "Data" },
  { id: "feedback-widget", cat: "Feedback" },
  { id: "hold-to-confirm", cat: "Buttons" },
  { id: "odometer-pricing", cat: "Data" },
  { id: "otp-input", cat: "Inputs" },
  { id: "toggles", cat: "Inputs" },
] as const;

export const COMPONENT_COUNT = CATALOG.length;

export const CATEGORIES = ["Buttons", "Inputs", "Data", "Overlays", "Feedback"] as const;

export const countIn = (cat: string) => CATALOG.filter((c) => c.cat === cat).length;
