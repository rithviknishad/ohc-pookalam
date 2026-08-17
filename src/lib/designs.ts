export type Design = {
  /** Stable identifier. Do not change it after the vote starts. */
  id: string;
  /** Number that the voter sees. */
  number: number;
  label: string;
  image: string;
};

/** The number of designs in the gallery. */
export const DESIGN_COUNT = 20;

/** The maximum number of designs that one voter can like. */
export const MAX_LIKES_PER_VOTER = 3;

export const DESIGNS: Design[] = Array.from(
  { length: DESIGN_COUNT },
  (_, index) => {
    const number = index + 1;
    const padded = String(number).padStart(2, "0");
    return {
      id: `design-${padded}`,
      number,
      label: `Design ${padded}`,
      image: `/designs/design-${padded}.jpeg`,
    };
  },
);

const DESIGN_BY_ID = new Map(DESIGNS.map((design) => [design.id, design]));

export function getDesign(id: string): Design | undefined {
  return DESIGN_BY_ID.get(id);
}

export function isDesignId(id: string): boolean {
  return DESIGN_BY_ID.has(id);
}
