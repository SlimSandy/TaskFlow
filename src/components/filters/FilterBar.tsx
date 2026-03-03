import { type FilterState, SortField, SortDirection } from '@/types';
import { SearchInput } from './SearchInput';

interface FilterBarProps {
  filter: FilterState;
  onFilterChange: (filter: FilterState) => void;
}

const sortOptions: { label: string; field: SortField }[] = [
  { label: 'Date created', field: SortField.CreatedAt },
  { label: 'Due date', field: SortField.DueDate },
  { label: 'Title', field: SortField.Title },
];

export function FilterBar({ filter, onFilterChange }: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex-1">
        <SearchInput
          value={filter.searchQuery}
          onChange={(searchQuery) =>
            onFilterChange({ ...filter, searchQuery })
          }
        />
      </div>
      <div className="flex items-center gap-2">
        <select
          value={filter.sort.field}
          onChange={(e) =>
            onFilterChange({
              ...filter,
              sort: { ...filter.sort, field: e.target.value as SortField },
            })
          }
          className="rounded-lg border border-gray-300 py-2 pl-3 pr-8 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        >
          {sortOptions.map((opt) => (
            <option key={opt.field} value={opt.field}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() =>
            onFilterChange({
              ...filter,
              sort: {
                ...filter.sort,
                direction:
                  filter.sort.direction === SortDirection.Asc
                    ? SortDirection.Desc
                    : SortDirection.Asc,
              },
            })
          }
          className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
          aria-label={`Sort ${filter.sort.direction === SortDirection.Asc ? 'descending' : 'ascending'}`}
        >
          {filter.sort.direction === SortDirection.Asc ? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h5.25m5.25-.75L17.25 9m0 0L21 12.75M17.25 9v12" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 4.5h14.25M3 9h9.75M3 13.5h9.75m4.5-4.5v12m0 0-3.75-3.75M17.25 21 21 17.25" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
