/** Greedy, order-preserving rows with space reserved for a discoverable overflow action. */
export function packVisiblePills(widths: readonly number[], width: number, maxRows: number, overflowWidth: number, gap = 6) {
  const rows: number[][] = [[]];
  let used = 0;
  let index = 0;
  const limit = Math.max(1, maxRows);
  const space = Math.max(0, width - 1); // rounding allowance across DPRs
  while (index < widths.length) {
    const row = rows[rows.length - 1];
    const next = widths[index] + (row.length ? gap : 0);
    if (used + next <= space) { row.push(index++); used += next; }
    else if (rows.length < limit && row.length) { rows.push([]); used = 0; }
    else break;
  }
  if (index < widths.length) {
    const last = rows[rows.length - 1];
    const consumed = () => last.reduce((sum, item) => sum + widths[item], 0) + Math.max(0,last.length - 1) * gap;
    while (last.length && consumed() + gap + overflowWidth > space) { last.pop(); index--; }
  }
  return { rows, hidden: widths.length - index };
}
