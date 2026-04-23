"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDataTable = useDataTable;
const react_1 = require("react");
function useDataTable({ data, searchColumns, filters: filterConfigs = [], }) {
    const [searchTerm, setSearchTerm] = (0, react_1.useState)('');
    const [debouncedSearch, setDebouncedSearch] = (0, react_1.useState)('');
    const [activeFilters, setActiveFilters] = (0, react_1.useState)({});
    (0, react_1.useEffect)(() => {
        const t = setTimeout(() => setDebouncedSearch(searchTerm), 200);
        return () => clearTimeout(t);
    }, [searchTerm]);
    const filteredData = (0, react_1.useMemo)(() => {
        return data.filter((item) => {
            // 1. Global Search (debounced)
            if (debouncedSearch) {
                const matchesSearch = searchColumns.some((col) => {
                    const val = String(item[col] || '').toLowerCase();
                    return val.includes(debouncedSearch.toLowerCase());
                });
                if (!matchesSearch)
                    return false;
            }
            // 2. Active Filters
            for (const config of filterConfigs) {
                const filterValue = activeFilters[config.key];
                if (filterValue === undefined || filterValue === '' || filterValue === null)
                    continue;
                if (config.predicate) {
                    if (!config.predicate(item, filterValue))
                        return false;
                }
                else {
                    // Default Exact Match logic
                    const itemValue = item[config.key];
                    if (config.type === 'dateRange') {
                        const itemDate = new Date(itemValue).getTime();
                        const { start, end } = filterValue;
                        if (start && itemDate < new Date(start).getTime())
                            return false;
                        if (end && itemDate > new Date(end).getTime())
                            return false;
                    }
                    else {
                        if (String(itemValue) !== String(filterValue))
                            return false;
                    }
                }
            }
            return true;
        });
        // searchColumns y filterConfigs son estables en la práctica (mismas keys/types entre renders);
        // excluirlos evita recálculos espurios causados por nuevas referencias de options.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [data, debouncedSearch, activeFilters]);
    const setFilter = (key, value) => {
        setActiveFilters((prev) => ({ ...prev, [key]: value }));
    };
    const clearFilters = () => {
        setSearchTerm('');
        setActiveFilters({});
    };
    return {
        filteredData,
        searchTerm,
        setSearchTerm,
        activeFilters,
        setFilter,
        clearFilters,
    };
}
