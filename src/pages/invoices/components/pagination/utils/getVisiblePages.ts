/**
 * Returns page numbers to display: [1, null, 5, null, 10] where null = ellipsis
 * To build pagination based on that like element with page left ellipsis element with page ellipsis and element with page
 */
export function getVisiblePages(current: number, total: number): (number | null)[] {
  // Few pages? Show all
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  // At start: [1][2][3][...][10]
  if (current <= 2) {
    return [1, 2, 3, null, total];
  }

  // At end: [1][...][8][9][10]
  if (current >= total - 1) {
    return [1, null, total - 2, total - 1, total];
  }

  // In middle: [1][...][5][...][10]
  return [1, null, current, null, total];
}
