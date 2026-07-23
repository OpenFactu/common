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
/** Unión cerrada de los 6 tipos core. Para código que necesita exhaustividad. */
export type KnownDocType = (typeof DocType)[keyof typeof DocType];
/**
 * Tipo de documento ABIERTO: los 6 códigos core con autocompletado, más
 * cualquier otro código string registrado en runtime (nuevos tipos core como
 * 'SQ', o tipos aportados por plugins vía DocumentRegistry). El truco
 * `(string & {})` conserva el autocompletado de los literales conocidos.
 * Retrocompatible: todo código escrito contra la unión cerrada sigue compilando.
 */
export type DocType = KnownDocType | (string & {});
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
/**
 * Metadatos de un tipo de documento registrado en runtime. Para los 6 core
 * el registro viene pre-sembrado; el servidor lo alimenta desde su
 * DocumentRegistry y la web desde GET /api/documents/types, de forma que
 * `decomposeDocType`/`isSaleDoc`/`getDocTypeLabel` funcionen también para
 * tipos nuevos (ej. 'SQ') o aportados por plugins.
 */
export interface DocTypeMeta {
    docType: DocType;
    kind: DocKind;
    side: DocSide;
    label?: string;
    labelPlural?: string;
    route?: string;
    apiEndpoint?: string;
    /** Movimiento de stock del tipo. 'NONE' exime de validaciones de
     *  trazabilidad/lotes (pedidos, presupuestos...). */
    stockAction?: 'IN' | 'OUT' | 'NONE';
}
/** Registra (o sobreescribe) los metadatos de un tipo de documento. */
export declare function registerDocTypeMeta(meta: DocTypeMeta): void;
export declare function getDocTypeMeta(dt: DocType): DocTypeMeta | undefined;
/** Etiqueta legible: estático → registro runtime → el propio código. */
export declare function getDocTypeLabel(dt: DocType): string;
export declare function decomposeDocType(dt: DocType): {
    kind: DocKind;
    side: DocSide;
};
/** Solo compone los 6 tipos core (order/deliveryNote/invoice × sale/purchase). */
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
