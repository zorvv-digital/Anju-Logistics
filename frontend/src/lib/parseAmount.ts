/** Read an amount typed into a box. An empty box is 0; anything that isn't a plain number is NaN. */
export const parseAmount = (typed: string) => (typed.trim() === "" ? 0 : Number(typed))
