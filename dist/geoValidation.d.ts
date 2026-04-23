/**
 * Helpers de validación y formato geográficos por país.
 * Puros, sin dependencias React — usables tanto en frontend como en backend.
 */
export interface CountryMeta {
    code: string;
    taxIdRegex?: string;
    taxIdLabel?: string;
    taxIdExample?: string;
    postalCodeRegex?: string;
    postalCodeLabel?: string;
    phonePrefix?: string;
    name?: string;
}
/**
 * Valida un NIF/CIF/TIN contra el regex del país. Si el país no tiene regex
 * o el país es desconocido, devuelve `true` (permisivo).
 */
export declare function validateTaxId(taxId: string | null | undefined, country?: CountryMeta | null): boolean;
/**
 * Valida un código postal contra el regex del país.
 */
export declare function validatePostalCode(code: string | null | undefined, country?: CountryMeta | null): boolean;
/**
 * Normaliza un número de teléfono con el prefijo del país activo.
 * - Si ya empieza por `+`, lo deja tal cual.
 * - Si empieza por `00`, reemplaza por `+`.
 * - Si no, prefija con country.phonePrefix.
 */
export declare function normalizePhone(phone: string | null | undefined, country?: CountryMeta | null): string;
/**
 * Extrae solo los dígitos del teléfono (sin prefijo) para edición.
 */
export declare function stripPhonePrefix(phone: string | null | undefined, country?: CountryMeta | null): string;
