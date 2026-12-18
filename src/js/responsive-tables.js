// Labels each cell of a stacked table with its column heading
document.addEventListener("DOMContentLoaded", () => {
  for (const table of document.querySelectorAll("table.is-responsive")) {
    const labels = [];
    for (const heading of table.querySelectorAll("thead tr:last-child > *"))
      for (let i = 0; i < heading.colSpan; i++)
        labels.push(heading.textContent.trim());
    if (!labels.length) continue;

    for (const row of table.querySelectorAll("tbody tr")) {
      let column = 0;
      for (const cell of row.cells) {
        // Keep a label written in the markup
        if (!cell.hasAttribute("data-label"))
          cell.dataset.label = labels[column] ?? "";
        column += cell.colSpan;
      }
    }
  }
});
