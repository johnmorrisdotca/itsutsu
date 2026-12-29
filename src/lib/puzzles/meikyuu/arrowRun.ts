import { meikyuuCodeFits } from "./progress";

// A run keeps the maze (with stones), the arrows taken in order and the hearts left.
export function arrowRunFits(code: string, mixed: boolean): boolean {
  if (code.length > 6000) return false;
  const [run, ids, hearts, ...extra] = code.split("!");
  return extra.length === 0 && run !== undefined && (mixed ? meikyuuCodeFits(run) : run === "")
    && ids !== undefined && (ids === "" || /^[0-9a-z]+(?:\.[0-9a-z]+)*$/.test(ids))
    && hearts !== undefined && /^[0-3]$/.test(hearts);
}
