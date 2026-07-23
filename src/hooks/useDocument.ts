import { useState, useEffect, useCallback } from 'react';
import { DocType, isPurchaseDoc, getDocTypeMeta } from '../docTypes';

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
  permissions?: { read: boolean; write: boolean; delete: boolean };
}

export function useDocument({
  token,
  tenantId,
  docType,
  apiEndpoint,
  permissions,
}: UseDocumentProps) {
  const [partnerId, setPartnerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [seriesId, setSeriesId] = useState('');
  const [manualNumber, setManualNumber] = useState('');
  const [periodId, setPeriodId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [lines, setLines] = useState<DocumentLine[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Masters
  const [partners, setPartners] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [series, setSeries] = useState<any[]>([]);
  const [periods, setPeriods] = useState<any[]>([]);
  const [taxGroups, setTaxGroups] = useState<any[]>([]);
  const [internalOrders, setInternalOrders] = useState<any[]>([]);
  const [mappedPrices, setMappedPrices] = useState<Record<string, number>>({});
  const [seriesError, setSeriesError] = useState<string | null>(null);
  const [mastersLoading, setMastersLoading] = useState(false);
  const [mastersError, setMastersError] = useState<string | null>(null);

  const headers = {
    Authorization: `Bearer ${token}`,
    'x-tenant-id': tenantId,
    'Content-Type': 'application/json',
  };

  const fetchMasters = useCallback(async () => {
    try {
      const [sRes, pRes, bpRes, iRes, wRes, tRes, ioRes] = await Promise.all([
        fetch('/api/series', { headers }),
        fetch('/api/periods', { headers }),
        fetch('/api/partners', { headers }),
        fetch('/api/items', { headers }),
        fetch('/api/warehouses', { headers }),
        fetch('/api/taxes', { headers }),
        fetch('/api/internal-orders', { headers }),
      ]);

      const [sData, pData, bpData, iData, wData, tData, ioData] = await Promise.all([
        sRes.json(),
        pRes.json(),
        bpRes.json(),
        iRes.json(),
        wRes.json(),
        tRes.json(),
        ioRes.json(),
      ]);

      const sList = (Array.isArray(sData) ? sData : []).filter((x: any) => {
        if (docType === 'PO') return x.docType === 'PO';
        if (docType === 'PDN') return x.docType === 'PDN';
        if (docType === 'PINV') return x.docType === 'PINV';
        if (docType === 'SO') return x.docType === 'SO';
        if (docType === 'SDN') return x.docType === 'SDN';
        if (docType === 'SINV') return x.docType === 'SINV';
        return x.docType === docType;
      });
      const pList = Array.isArray(pData) ? pData : [];

      setSeries(sList);
      setPeriods(pList);
      setPartners(Array.isArray(bpData) ? bpData : []);
      setItems(Array.isArray(iData) ? iData : []);
      setTaxGroups(Array.isArray(tData) ? tData : []);
      setInternalOrders(Array.isArray(ioData) ? ioData : []);
      const wList = Array.isArray(wData) ? wData : [];
      setWarehouses(wList);

      // Proactive validation of series for the CURRENT context
      const filteredSeries = (Array.isArray(sData) ? sData : []).filter(
        (s: any) => s.docType === docType,
      );
      if (filteredSeries.length === 0) {
        setSeriesError(`No hay series de numeración configuradas para: ${docType}`);
      } else {
        setSeriesError(null);
      }

      // Default selection logic
      const today = new Date();
      const activePeriod =
        pList.find((p: any) => {
          const start = new Date(p.startDate);
          const end = new Date(p.endDate);
          return p.status === 'O' && today >= start && today <= end;
        }) || pList.find((p: any) => p.status === 'O');

      if (activePeriod) {
        setPeriodId(activePeriod.id);
        const defaultSeries =
          sList.find((s: any) => s.periodId === activePeriod.id && s.docType === docType) ||
          sList.find((s: any) => s.periodId === activePeriod.id) ||
          sList[0];
        if (defaultSeries) setSeriesId(defaultSeries.id);
      }

      const defW = wList.find((x: any) => x.isDefault);
      if (defW) setWarehouseId(defW.id);
    } catch (e: any) {
      console.error('Error fetching masters:', e);
      setMastersError(e.message || 'Error al cargar datos maestros');
    } finally {
      setMastersLoading(false);
    }
  }, [docType, token, tenantId]);

  useEffect(() => {
    if (tenantId) {
      setMastersError(null);
      fetchMasters();
    } else {
      setMastersError('Empresa no asignada. Contacte con un administrador.');
    }
  }, [tenantId, fetchMasters]);

  // Pricing Logic
  useEffect(() => {
    const fetchPartnerPrices = async () => {
      const partner = partners.find((p) => p.id === partnerId);
      if (partner?.priceListId) {
        try {
          const res = await fetch(`/api/pricelists/${partner.priceListId}/prices`, { headers });
          const data = await res.json();
          const pMap: Record<string, number> = {};
          if (Array.isArray(data)) {
            data.forEach((p: any) => {
              pMap[p.itemId] = Number(p.price);
            });
          }
          setMappedPrices(pMap);
        } catch {
          setMappedPrices({});
        }
      } else {
        setMappedPrices({});
      }
    };
    if (partnerId) fetchPartnerPrices();
  }, [partnerId, partners, token, tenantId]);

  // Auto-fill de datos fiscales al seleccionar partner.
  // Sobreescribe SIEMPRE — al cambiar de partner, los campos reflejan los
  // defaults del nuevo. Si el nuevo partner no tiene default para un campo,
  // ese campo se vacía (no se queda con el anterior).
  useEffect(() => {
    if (!partnerId) return;
    const p: any = partners.find((x: any) => x.id === partnerId);
    if (!p) return;

    setPluginData((prev) => ({
      ...prev,
      __fiscal_documentTypeId: p.defaultDocumentTypeId || '',
      __fiscal_paymentMethodId: p.defaultPaymentMethodId || '',
      __fiscal_paymentTermId: p.defaultPaymentTermId || '',
    }));

    setWithholdingRate(p.defaultWithholdingRate ? Number(p.defaultWithholdingRate) : 0);
  }, [partnerId, partners]);

  const addLine = (defaults: any = {}) => {
    // Evitar que el objeto Event pase como defaults si se usa onClick={addLine}
    const cleanDefaults =
      defaults && typeof defaults === 'object' && 'nativeEvent' in defaults ? {} : defaults;

    setLines([
      ...lines,
      {
        itemId: '',
        quantity: 1,
        price: 0,
        taxGroupId: '',
        warehouseId: warehouseId || '',
        lineNum: lines.length + 1,
        ...cleanDefaults,
      },
    ]);
  };

  const updateLine = (index: number, field: string, value: any) => {
    const newLines = [...lines];

    let castedValue = value;
    if (field === 'quantity' || field === 'price') {
      const stringValue = String(value || '0').replace(',', '.');
      castedValue = parseFloat(stringValue) || 0;
    }

    newLines[index] = { ...newLines[index], [field]: castedValue };

    if (field === 'itemId') {
      const selectedItem = items.find((i) => i.id === value);
      if (selectedItem) {
        newLines[index].price = mappedPrices[value] || Number(selectedItem.basePrice) || 0;
        newLines[index].taxGroupId = selectedItem.taxGroupId || '';
        newLines[index].uomId = selectedItem.uomId || '';
        newLines[index].uomFactor = 1;
        // Si el artículo tiene almacén/ubicación por defecto, ganan.
        // El usuario los puso explícitamente en la ficha del artículo por
        // algo; si no los quiere para esta línea puede cambiarlos a mano.
        const it: any = selectedItem as any;
        if (it.defaultWarehouseId) newLines[index].warehouseId = it.defaultWarehouseId;
        if (it.defaultZoneId) newLines[index].zoneId = it.defaultZoneId;
      }
    }
    setLines(newLines);
  };

  const updateLineFields = (index: number, updates: Record<string, any>) => {
    const newLines = [...lines];
    newLines[index] = { ...newLines[index], ...updates };
    setLines(newLines);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  // Retención a nivel documento (la cabecera la setea el componente consumidor).
  const [withholdingRate, setWithholdingRate] = useState<number>(0);
  const [withholdingAmount, setWithholdingAmount] = useState<number>(0);

  // Cálculo de totales línea a línea — mismas fórmulas que DocumentEngine en
  // backend para que el preview cuadre con lo que se guarda.
  const computeLine = (line: DocumentLine): {
    neto: number;
    tax: number;
    withholding: number;
  } => {
    const bruto = Number(line.quantity || 0) * Number(line.price || 0);
    const discRate = Number(line.discountRate || 0);
    const discAmt = Number(line.discountAmount || 0);
    const discount = discAmt > 0 ? discAmt : (bruto * discRate) / 100;
    const neto = bruto - discount;
    const explicitRate = line.taxRate != null ? Number(line.taxRate) : null;
    const taxGroup = taxGroups.find((t) => t.id === line.taxGroupId);
    const rate = explicitRate != null ? explicitRate : taxGroup ? Number(taxGroup.rate) : 0;
    const tax = (neto * rate) / 100;
    const whAmt = Number(line.withholdingAmount || 0);
    const whRate = Number(line.withholdingRate || 0);
    const withholding = whAmt > 0 ? whAmt : (neto * whRate) / 100;
    return { neto, tax, withholding };
  };

  let subtotal = 0;
  let taxTotal = 0;
  let lineWithholdingSum = 0;
  for (const line of lines) {
    const a = computeLine(line);
    subtotal += a.neto;
    taxTotal += a.tax;
    lineWithholdingSum += a.withholding;
  }
  const docWh =
    withholdingAmount > 0
      ? withholdingAmount
      : withholdingRate > 0
        ? (subtotal * withholdingRate) / 100
        : lineWithholdingSum;
  const total = subtotal + taxTotal - docWh;

  const canRead = permissions?.read ?? true;
  const canWrite = permissions?.write ?? true;
  const canDelete = permissions?.delete ?? true;

  // Serie manual: el número de documento lo teclea el usuario.
  const selectedSeries = series.find((s: any) => s.id === seriesId);
  const isManualSeries = selectedSeries?.numberingMode === 'MANUAL';

  const [pluginData, setPluginData] = useState<Record<string, any>>({});

  const setPluginField = (fieldName: string, value: any) => {
    setPluginData((prev) => ({ ...prev, [fieldName]: value }));
  };

  // ... (headers etc) ...

  const submitDocument = async (extraBody: any = {}) => {
    if (!canWrite)
      throw new Error(
        'No tienes permisos suficientes para realizar esta acción (Escritura denegada).',
      );
    if (!partnerId)
      throw new Error(
        isPurchaseDoc(docType)
          ? 'Debes seleccionar un proveedor.'
          : 'Debes seleccionar un cliente.',
      );
    if (!seriesId) throw new Error('Debes seleccionar una serie de numeración operativa.');
    if (!periodId) throw new Error('Debes seleccionar un periodo contable válido.');
    if (lines.length === 0) throw new Error('El documento no tiene líneas.');

    // Serie manual: exigir un número de documento válido (entero positivo).
    let manualDocNum: number | undefined;
    if (isManualSeries) {
      manualDocNum = Number(manualNumber);
      if (manualNumber === '' || !Number.isInteger(manualDocNum) || manualDocNum <= 0) {
        throw new Error('Debes indicar un número de documento válido (entero positivo).');
      }
    }

    // Batches validation — solo aplica a tipos que mueven stock. El
    // stockAction viene del meta-registro runtime (sembrado desde el
    // DocumentRegistry del servidor); si el tipo no está registrado, se
    // conserva el comportamiento histórico (solo PO/SO exentos).
    const meta = getDocTypeMeta(docType);
    const movesStock = meta?.stockAction
      ? meta.stockAction !== 'NONE'
      : docType !== 'PO' && docType !== 'SO';
    for (const [idx, line] of lines.entries()) {
      const item = items.find((i) => i.id === line.itemId);
      if (item && item.manageBy !== 'N' && movesStock) {
        const totalBatched = (line.batchDetails || []).reduce(
          (acc: number, curr: any) => acc + Number(curr.quantity),
          0,
        );
        if (totalBatched < Number(line.quantity)) {
          throw new Error(
            `Línea ${idx + 1}: Faltan lotes/trazabilidad por asignar (${Number(line.quantity) - totalBatched} pendientes).`,
          );
        }
      }
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          seriesId,
          periodId,
          partnerId,
          date,
          warehouseId,
          lines,
          ...(manualDocNum !== undefined ? { docNum: manualDocNum } : {}),
          ...pluginData,
          ...extraBody,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Error al guardar el documento');
      }

      return await res.json();
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    state: {
      partnerId,
      warehouseId,
      seriesId,
      manualNumber,
      isManualSeries,
      periodId,
      date,
      lines,
      isSubmitting,
      seriesError,
      mastersLoading,
      mastersError,
      canRead,
      canWrite,
      canDelete,
      pluginData,
      withholdingRate,
      withholdingAmount,
    },
    setState: {
      setPartnerId,
      setWarehouseId,
      setSeriesId,
      setManualNumber,
      setPeriodId,
      setDate,
      setLines,
      setPluginField,
      setPluginData,
      setWithholdingRate,
      setWithholdingAmount,
    },
    masters: { partners, items, warehouses, series, periods, taxGroups, internalOrders },
    actions: { addLine, updateLine, updateLineFields, removeLine, submitDocument },
    computations: { subtotal, taxTotal, total, withholdingAmount: docWh },
  };
}
