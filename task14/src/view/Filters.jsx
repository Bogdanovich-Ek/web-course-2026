export function Filters({ filterOptions, sortOptions, filterId, sortId, onFilterChange, onSortChange }) {
    return (<section className="filters">
      <div className="filters__buttons">
        {filterOptions.map((filter) => (<button key={filter.id} type="button" className={`filters__button${filter.id === filterId ? ' filters__button--active' : ''}`} onClick={() => onFilterChange(filter.id)}>
            {filter.label}
          </button>))}
      </div>
      <label className="filters__sort">
        Сортировка:
        <select className="filters__select" value={sortId} onChange={(event) => onSortChange(event.target.value)}>
          {sortOptions.map((sort) => (<option key={sort.id} value={sort.id}>
              {sort.label}
            </option>))}
        </select>
      </label>
    </section>);
}
