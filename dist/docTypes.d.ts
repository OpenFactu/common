/**
 * Códigos de tipo de documento unificados para todo el monorepo.
 *
 * Usar estos valores en vez de strings sueltos — hace que TypeScript pille
 * al vuelo errores como `'SNV'` en vez de `'SINV'`, y permite refactorizar
 * de forma segura si algún día cambian los códigos.
 */
export declare const DocType: {
    readonly SalesOrder: "SO";
    readonly SalesDeliveryNote: "SDN";
    readonly SalesInvoice: "SINV";
    readonly PurchaseOrder: "PO";
    readonly PurchaseDeliveryNote: "PDN";
    readonly PurchaseInvoice: "PINV";
};
export type DocType = (typeof DocType)[keyof typeof DocType];
export declare const ALL_DOC_TYPES: readonly DocType[];
export declare const DOC_TYPE_LABELS: Record<DocType, string>;
export declare const DOC_TYPE_BREADCRUMBS: Record<DocType, string>;
export declare const DocKind: {
    readonly Order: "order";
    readonly DeliveryNote: "deliveryNote";
    readonly Invoice: "invoice";
};
export type DocKind = (typeof DocKind)[keyof typeof DocKind];
export declare const DocSide: {
    readonly Sale: "sale";
    readonly Purchase: "purchase";
};
export type DocSide = (typeof DocSide)[keyof typeof DocSide];
export declare function decomposeDocType(dt: DocType): {
    kind: DocKind;
    side: DocSide;
};
export declare function composeDocType(kind: DocKind, side: DocSide): DocType;
export declare function isSaleDoc(dt: DocType): boolean;
export declare function isPurchaseDoc(dt: DocType): boolean;
export declare const DocStatus: {
    readonly Open: "O";
    readonly Partial: "P";
    readonly Closed: "C";
    readonly Cancelled: "X";
};
export type DocStatus = (typeof DocStatus)[keyof typeof DocStatus];
export declare const DOC_TYPE_ROUTES: Record<DocType, string>;
export declare const DOC_TYPE_API_ENDPOINTS: Record<DocType, string>;
export declare const ItemTraceability: {
    readonly None: "N";
    readonly Batch: "B";
    readonly Serial: "S";
};
export type ItemTraceability = (typeof ItemTraceability)[keyof typeof ItemTraceability];
