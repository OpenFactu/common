export interface FilterConfig {
    key: string;
    label: string;
    type: 'text' | 'select' | 'date' | 'dateRange';
    options?: {
        label: string;
        value: any;
    }[];
    placeholder?: string;
    predicate?: (item: any, value: any) => boolean;
}
export interface UseDataTableProps<T> {
    data: T[];
    searchColumns: (keyof T)[];
    filters?: FilterConfig[];
}
export declare function useDataTable<T>({ data, searchColumns, filters: filterConfigs, }: UseDataTableProps<T>): {
    filteredData: T[];
    searchTerm: string;
    setSearchTerm: import("react").Dispatch<import("react").SetStateAction<string>>;
    activeFilters: Record<string, any>;
    setFilter: (key: string, value: any) => void;
    clearFilters: () => void;
};
