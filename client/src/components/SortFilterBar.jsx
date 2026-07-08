export default function SortFilterBar() {
  return (
    <div className="sort-filter-bar">
      <button type="button" className="sort-filter-btn">
        ↕ Sort
      </button>
      <button type="button" className="sort-filter-btn">
        Category ⌄
      </button>
      <button type="button" className="sort-filter-btn">
        ☰ Filters
      </button>
    </div>
  );
}
