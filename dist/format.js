"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FORMAT_DEFAULTS = void 0;
exports.formatCurrency = formatCurrency;
exports.formatNumber = formatNumber;
exports.formatQuantity = formatQuantity;
exports.formatDate = formatDate;
exports.FORMAT_DEFAULTS = {
    locale: 'es-ES',
    dateFormat: 'dd/MM/yyyy',
    decimalPrecision: 2,
    quantityPrecision: 2,
};
/**
 * Formatea un importe con el locale y la precisión decimal configurados.
 */
function formatCurrency(value, fmt = exports.FORMAT_DEFAULTS, currency = 'EUR') {
    const n = Number(value) || 0;
    try {
        return new Intl.NumberFormat(fmt.locale, {
            style: 'currency',
            currency,
            minimumFractionDigits: fmt.decimalPrecision,
            maximumFractionDigits: fmt.decimalPrecision,
        }).format(n);
    }
    catch {
        return n.toFixed(fmt.decimalPrecision) + ' ' + currency;
    }
}
/**
 * Formatea un número con el locale configurado y precisión opcional.
 * Si no se pasa precisión usa decimalPrecision por defecto.
 */
function formatNumber(value, fmt = exports.FORMAT_DEFAULTS, precision) {
    const n = Number(value) || 0;
    const p = precision ?? fmt.decimalPrecision;
    try {
        return new Intl.NumberFormat(fmt.locale, {
            minimumFractionDigits: p,
            maximumFractionDigits: p,
        }).format(n);
    }
    catch {
        return n.toFixed(p);
    }
}
/**
 * Formatea cantidades (stock, unidades) usando quantityPrecision.
 */
function formatQuantity(value, fmt = exports.FORMAT_DEFAULTS) {
    return formatNumber(value, fmt, fmt.quantityPrecision);
}
/**
 * Formatea una fecha con el patrón configurado (dd/MM/yyyy, yyyy-MM-dd, MM/dd/yyyy).
 */
function formatDate(value, fmt = exports.FORMAT_DEFAULTS) {
    if (!value)
        return '';
    const d = value instanceof Date ? value : new Date(value);
    if (isNaN(d.getTime()))
        return '';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getFullYear());
    switch (fmt.dateFormat) {
        case 'yyyy-MM-dd':
            return `${yyyy}-${mm}-${dd}`;
        case 'MM/dd/yyyy':
            return `${mm}/${dd}/${yyyy}`;
        case 'dd-MM-yyyy':
            return `${dd}-${mm}-${yyyy}`;
        default:
            return `${dd}/${mm}/${yyyy}`;
    }
}
