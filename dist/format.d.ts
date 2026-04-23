export interface FormatConfig {
    locale: string;
    dateFormat: string;
    decimalPrecision: number;
    quantityPrecision: number;
}
export declare const FORMAT_DEFAULTS: FormatConfig;
/**
 * Formatea un importe con el locale y la precisión decimal configurados.
 */
export declare function formatCurrency(value: number | string | null | undefined, fmt?: FormatConfig, currency?: string): string;
/**
 * Formatea un número con el locale configurado y precisión opcional.
 * Si no se pasa precisión usa decimalPrecision por defecto.
 */
export declare function formatNumber(value: number | string | null | undefined, fmt?: FormatConfig, precision?: number): string;
/**
 * Formatea cantidades (stock, unidades) usando quantityPrecision.
 */
export declare function formatQuantity(value: number | string | null | undefined, fmt?: FormatConfig): string;
/**
 * Formatea una fecha con el patrón configurado (dd/MM/yyyy, yyyy-MM-dd, MM/dd/yyyy).
 */
export declare function formatDate(value: Date | string | null | undefined, fmt?: FormatConfig): string;
