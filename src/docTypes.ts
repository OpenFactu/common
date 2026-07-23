/**
 * Códigos de tipo de documento unificados para todo el monorepo.
 *
 * Usar estos valores en vez de strings sueltos — hace que TypeScript pille
 * al vuelo errores como `'SNV'` en vez de `'SINV'`, y permite refactorizar
 * de forma segura si algún día cambian los códigos.
 */

// --- Códigos exactos que usan API y BD ---
export const DocType = {
  SalesOrder: 'SO',
  SalesDeliveryNote: 'SDN',
  SalesInvoice: 'SINV',
  PurchaseOrder: 'PO',
  PurchaseDeliveryNote: 'PDN',
  PurchaseInvoice: 'PINV',
} as const;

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

export const ALL_DOC_TYPES: readonly DocType[] = [
  DocType.SalesOrder,
  DocType.SalesDeliveryNote,
  DocType.SalesInvoice,
  DocType.PurchaseOrder,
  DocType.PurchaseDeliveryNote,
  DocType.PurchaseInvoice,
];

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  SO: 'Pedido Venta',
  SDN: 'Albarán Venta',
  SINV: 'Factura Venta',
  PO: 'Pedido Compra',
  PDN: 'Albarán Compra',
  PINV: 'Factura Compra',
};

export const DOC_TYPE_BREADCRUMBS: Record<DocType, string> = {
  SO: 'VENTAS · PEDIDO',
  SDN: 'VENTAS · ALBARÁN',
  SINV: 'VENTAS · FACTURA',
  PO: 'COMPRAS · PEDIDO',
  PDN: 'COMPRAS · ALBARÁN',
  PINV: 'COMPRAS · FACTURA',
};

// --- Categorías ortogonales ---

export const DocKind = {
  Order: 'order',
  DeliveryNote: 'deliveryNote',
  Invoice: 'invoice',
} as const;
export type DocKind = (typeof DocKind)[keyof typeof DocKind];

export const DocSide = {
  Sale: 'sale',
  Purchase: 'purchase',
} as const;
export type DocSide = (typeof DocSide)[keyof typeof DocSide];

// --- Registro runtime de metadatos por tipo (tipos abiertos) ---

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

const docTypeMetaRegistry = new Map<string, DocTypeMeta>();

// Sembrado perezoso de los 6 core: DOC_TYPE_ROUTES / DOC_TYPE_API_ENDPOINTS
// se declaran más abajo en este módulo, así que no se puede poblar el Map en
// la evaluación inicial sin caer en la TDZ.
let coreMetaSeeded = false;
function ensureCoreMetaSeeded(): void {
  if (coreMetaSeeded) return;
  coreMetaSeeded = true;
  for (const dt of ALL_DOC_TYPES) {
    if (docTypeMetaRegistry.has(dt)) continue;
    docTypeMetaRegistry.set(dt, {
      docType: dt,
      kind: dt === 'SO' || dt === 'PO' ? 'order' : dt === 'SDN' || dt === 'PDN' ? 'deliveryNote' : 'invoice',
      side: dt.startsWith('S') ? 'sale' : 'purchase',
      label: DOC_TYPE_LABELS[dt],
      route: DOC_TYPE_ROUTES[dt],
      apiEndpoint: DOC_TYPE_API_ENDPOINTS[dt],
      stockAction:
        dt === 'SO' || dt === 'PO' ? 'NONE' : dt === 'SDN' || dt === 'SINV' ? 'OUT' : 'IN',
    });
  }
}

/** Registra (o sobreescribe) los metadatos de un tipo de documento. */
export function registerDocTypeMeta(meta: DocTypeMeta): void {
  ensureCoreMetaSeeded();
  docTypeMetaRegistry.set(meta.docType, meta);
}

export function getDocTypeMeta(dt: DocType): DocTypeMeta | undefined {
  ensureCoreMetaSeeded();
  return docTypeMetaRegistry.get(dt);
}

/** Etiqueta legible: estático → registro runtime → el propio código. */
export function getDocTypeLabel(dt: DocType): string {
  ensureCoreMetaSeeded();
  return DOC_TYPE_LABELS[dt] ?? docTypeMetaRegistry.get(dt)?.label ?? dt;
}

export function decomposeDocType(dt: DocType): { kind: DocKind; side: DocSide } {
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
  // Tipo abierto: primero el registro runtime, después heurística documentada
  // (S* → venta, P* → compra; kind 'order' por defecto).
  ensureCoreMetaSeeded();
  const meta = docTypeMetaRegistry.get(dt);
  if (meta) return { kind: meta.kind, side: meta.side };
  return { kind: 'order', side: dt.startsWith('P') ? 'purchase' : 'sale' };
}

/** Solo compone los 6 tipos core (order/deliveryNote/invoice × sale/purchase). */
export function composeDocType(kind: DocKind, side: DocSide): DocType {
  if (kind === 'order') return side === 'sale' ? 'SO' : 'PO';
  if (kind === 'deliveryNote') return side === 'sale' ? 'SDN' : 'PDN';
  return side === 'sale' ? 'SINV' : 'PINV';
}

export function isSaleDoc(dt: DocType): boolean {
  if (dt === 'SO' || dt === 'SDN' || dt === 'SINV') return true;
  ensureCoreMetaSeeded();
  return docTypeMetaRegistry.get(dt)?.side === 'sale';
}

export function isPurchaseDoc(dt: DocType): boolean {
  if (dt === 'PO' || dt === 'PDN' || dt === 'PINV') return true;
  ensureCoreMetaSeeded();
  return docTypeMetaRegistry.get(dt)?.side === 'purchase';
}

// --- Estados de documento ---

export const DocStatus = {
  Open: 'O', // Abierto / Asentado
  Partial: 'P', // Parcialmente entregado/recibido
  Closed: 'C', // Cerrado / Facturado
  Cancelled: 'X', // Cancelado
} as const;
export type DocStatus = (typeof DocStatus)[keyof typeof DocStatus];

// --- Rutas del frontend por tipo ---

export const DOC_TYPE_ROUTES: Record<DocType, string> = {
  SO: '/sales-orders',
  SDN: '/sales/delivery-notes',
  SINV: '/sales/invoices',
  PO: '/purchase-orders',
  PDN: '/purchases/delivery-notes',
  PINV: '/purchases/invoices',
};

// --- Endpoints de API por tipo ---

export const DOC_TYPE_API_ENDPOINTS: Record<DocType, string> = {
  SO: '/api/sales',
  SDN: '/api/sales/delivery-notes',
  SINV: '/api/sales/invoices',
  PO: '/api/purchases/orders',
  PDN: '/api/purchases/delivery-notes',
  PINV: '/api/purchases/invoices',
};

// --- Gestión de trazabilidad del artículo ---

export const ItemTraceability = {
  None: 'N',
  Batch: 'B',
  Serial: 'S',
} as const;
export type ItemTraceability = (typeof ItemTraceability)[keyof typeof ItemTraceability];
