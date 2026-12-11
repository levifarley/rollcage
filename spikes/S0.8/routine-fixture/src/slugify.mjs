// Turns a title into a URL slug. Has bugs the routine step must fix.
export function slugify(title) {
  return title.toLowerCase().replace(/ /g, '-');
}
