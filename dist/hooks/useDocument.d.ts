import { DocType } from '../docTypes';
export interface DocumentLine {
    id?: string;
    itemId: string;
    quantity: number;
    price: number;
    warehouseId: string;
    batchNum?: string;
    lineNum?: number;
    baseLine?: number;
    lineTotal?: number;
    [key: string]: any;
}
export interface UseDocumentProps {
    token: string;
    tenantId: string;
    docType: DocType;
    apiEndpoint: string;
    permissions?: {
        read: boolean;
        write: boolean;
        delete: boolean;
    };
}
export declare function useDocument({ token, tenantId, docType, apiEndpoint, permissions, }: UseDocumentProps): {
    state: {
        partnerId: string;
        warehouseId: string;
        seriesId: string;
        manualNumber: string;
        isManualSeries: boolean;
        periodId: string;
        date: string;
        lines: DocumentLine[];
        isSubmitting: boolean;
        seriesError: string | null;
        mastersLoading: boolean;
        mastersError: string | null;
        canRead: boolean;
        canWrite: boolean;
        canDelete: boolean;
        pluginData: Record<string, any>;
        withholdingRate: number;
        withholdingAmount: number;
    };
    setState: {
        setPartnerId: import("react").Dispatch<import("react").SetStateAction<string>>;
        setWarehouseId: import("react").Dispatch<import("react").SetStateAction<string>>;
        setSeriesId: import("react").Dispatch<import("react").SetStateAction<string>>;
        setManualNumber: import("react").Dispatch<import("react").SetStateAction<string>>;
        setPeriodId: import("react").Dispatch<import("react").SetStateAction<string>>;
        setDate: import("react").Dispatch<import("react").SetStateAction<string>>;
        setLines: import("react").Dispatch<import("react").SetStateAction<DocumentLine[]>>;
        setPluginField: (fieldName: string, value: any) => void;
        setPluginData: import("react").Dispatch<import("react").SetStateAction<Record<string, any>>>;
        setWithholdingRate: import("react").Dispatch<import("react").SetStateAction<number>>;
        setWithholdingAmount: import("react").Dispatch<import("react").SetStateAction<number>>;
    };
    masters: {
        partners: any[];
        items: any[];
        warehouses: any[];
        series: any[];
        periods: any[];
        taxGroups: any[];
        internalOrders: any[];
    };
    actions: {
        addLine: (defaults?: any) => void;
        updateLine: (index: number, field: string, value: any) => void;
        updateLineFields: (index: number, updates: Record<string, any>) => void;
        removeLine: (index: number) => void;
        submitDocument: (extraBody?: any) => Promise<any>;
    };
    computations: {
        subtotal: number;
        taxTotal: number;
        total: number;
        withholdingAmount: number;
    };
};
