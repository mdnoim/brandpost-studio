const VARIANT = {
  primary: "bg-brand text-white border-brand hover:border-black",
  /** The main action on a blue surface. */
  yellow: "bg-yellow text-black border-yellow hover:border-black",
  dark: "bg-black text-white border-black hover:bg-black-soft",
  secondary: "bg-white text-black border-hair hover:border-black",
  link: "border-transparent underline underline-offset-4 decoration-1 hover:decoration-2 !px-0",
};
export type Variant = keyof typeof VARIANT;
export const buttonClass = (v: Variant = "primary", extra = "") =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-full border px-6 text-[15px] font-semibold leading-tight text-center transition-colors disabled:opacity-50 disabled:pointer-events-none ${VARIANT[v]} ${extra}`;
