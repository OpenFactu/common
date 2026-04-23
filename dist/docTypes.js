"use strict";
/**
 * Códigos de tipo de documento unificados para todo el monorepo.
 *
 * Usar estos valores en vez de strings sueltos — hace que TypeScript pille
 * al vuelo errores como `'SNV'` en vez de `'SINV'`, y permite refactorizar
 * de forma segura si algún día cambian los códigos.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.ItemTraceability = exports.DOC_TYPE_API_ENDPOINTS = exports.DOC_TYPE_ROUTES = exports.DocStatus = exports.DocSide = exports.DocKind = exports.DOC_TYPE_BREADCRUMBS = exports.DOC_TYPE_LABELS = exports.ALL_DOC_TYPES = exports.DocType = void 0;
exports.decomposeDocType = decomposeDocType;
exports.composeDocType = composeDocType;
exports.isSaleDoc = isSaleDoc;
exports.isPurchaseDoc = isPurchaseDoc;
// --- Códigos exactos que usan API y BD ---
exports.DocType = {
    SalesOrder: 'SO',
    SalesDeliveryNote: 'SDN',
    SalesInvoice: 'SINV',
    PurchaseOrder: 'PO',
    PurchaseDeliveryNote: 'PDN',
    PurchaseInvoice: 'PINV',
};
exports.ALL_DOC_TYPES = [
    exports.DocType.SalesOrder,
    exports.DocType.SalesDeliveryNote,
    exports.DocType.SalesInvoice,
    exports.DocType.PurchaseOrder,
    exports.DocType.PurchaseDeliveryNote,
    exports.DocType.PurchaseInvoice,
];
exports.DOC_TYPE_LABELS = {
    SO: 'Pedido Venta',
    SDN: 'Albarán Venta',
    SINV: 'Factura Venta',
    PO: 'Pedido Compra',
    PDN: 'Albarán Compra',
    PINV: 'Factura Compra',
};
exports.DOC_TYPE_BREADCRUMBS = {
    SO: 'VENTAS · PEDIDO',
    SDN: 'VENTAS · ALBARÁN',
    SINV: 'VENTAS · FACTURA',
    PO: 'COMPRAS · PEDIDO',
    PDN: 'COMPRAS · ALBARÁN',
    PINV: 'COMPRAS · FACTURA',
};
// --- Categorías ortogonales ---
exports.DocKind = {
    Order: 'order',
    DeliveryNote: 'deliveryNote',
    Invoice: 'invoice',
};
exports.DocSide = {
    Sale: 'sale',
    Purchase: 'purchase',
};
function decomposeDocType(dt) {
    switch (dt) {
        case 'SO':
            return { kind: 'order', side: 'sale' };
        case 'SDN':
            return { kind: 'deliveryNote', side: 'sale' };
        case 'SINV':
            return { kind: 'invoice', side: 'sale' };
        case 'PO':
            return { kind: 'order', side: 'purchase' };
        case 'PDN':
            return { kind: 'deliveryNote', side: 'purchase' };
        case 'PINV':
            return { kind: 'invoice', side: 'purchase' };
    }
}
function composeDocType(kind, side) {
    if (kind === 'order')
        return side === 'sale' ? 'SO' : 'PO';
    if (kind === 'deliveryNote')
        return side === 'sale' ? 'SDN' : 'PDN';
    return side === 'sale' ? 'SINV' : 'PINV';
}
function isSaleDoc(dt) {
    return dt === 'SO' || dt === 'SDN' || dt === 'SINV';
}
function isPurchaseDoc(dt) {
    return dt === 'PO' || dt === 'PDN' || dt === 'PINV';
}
// --- Estados de documento ---
exports.DocStatus = {
    Open: 'O', // Abierto / Asentado
    Partial: 'P', // Parcialmente entregado/recibido
    Closed: 'C', // Cerrado / Facturado
    Cancelled: 'X', // Cancelado
};
// --- Rutas del frontend por tipo ---
exports.DOC_TYPE_ROUTES = {
    SO: '/sales-orders',
    SDN: '/sales/delivery-notes',
    SINV: '/sales/invoices',
    PO: '/purchase-orders',
    PDN: '/purchases/delivery-notes',
    PINV: '/purchases/invoices',
};
// --- Endpoints de API por tipo ---
exports.DOC_TYPE_API_ENDPOINTS = {
    SO: '/api/sales',
    SDN: '/api/sales/delivery-notes',
    SINV: '/api/sales/invoices',
    PO: '/api/purchases/orders',
    PDN: '/api/purchases/delivery-notes',
    PINV: '/api/purchases/invoices',
};
// --- Gestión de trazabilidad del artículo ---
exports.ItemTraceability = {
    None: 'N',
    Batch: 'B',
    Serial: 'S',
};
