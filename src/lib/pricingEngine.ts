import type { GeometryMetrics } from './cadParser';

export type MaterialId = 'pla' | 'abs';
export type QualityId = 'standard' | 'high';
export type LeadId = 'standard' | 'express';

export interface SimpleMaterialSpec {
  id: MaterialId;
  name: string;
  tagline: string;
  description: string;
  densityGPerCm3: number;
  costPerGram: number;
  preheatKwh: number;
  avgPowerKw: number;
  machineRatePerHr: number;
  visual: {
    color: string;
    metalness: number;
    roughness: number;
    opacity: number;
  };
}

export const SIMPLE_MATERIALS: Record<MaterialId, SimpleMaterialSpec> = {
  pla: {
    id: 'pla',
    name: 'PLA',
    tagline: 'Everyday & Prototypes',
    description: 'Smooth finish, crisp detail, ideal for models and enclosures.',
    densityGPerCm3: 1.24,
    costPerGram: 1.1,
    preheatKwh: 0.06,
    avgPowerKw: 0.18,
    machineRatePerHr: 32.0,
    visual: { color: '#E5E1D8', metalness: 0.02, roughness: 0.68, opacity: 1 },
  },
  abs: {
    id: 'abs',
    name: 'ABS',
    tagline: 'Strong & Heat-Resistant',
    description: 'Tough, durable plastic for functional brackets and mechanical parts.',
    densityGPerCm3: 1.05,
    costPerGram: 1.4,
    preheatKwh: 0.1,
    avgPowerKw: 0.28,
    machineRatePerHr: 36.0,
    visual: { color: '#2B303A', metalness: 0.08, roughness: 0.56, opacity: 1 },
  },
};

export interface QuoteInput {
  metrics: GeometryMetrics;
  materialId: MaterialId;
  quality: QualityId;
  qty: number;
  lead: LeadId;
}

export interface PublicQuote {
  currency: 'INR';
  unitPrice: number;
  totalPrice: number;
  bulkDiscountPct: number;
  leadTimeLabel: string;
}

export interface InternalQuoteAudit {
  estimatedPrintHoursTotal: number;
  materialMassGramsPerUnit: number;
  costs: {
    materialTotal: number;
    electricityTotal: number;
    machineTotal: number;
    failureReserveTotal: number;
    laborTotal: number;
    mfgTotal: number;
    packagingTotal: number;
    courierTotal: number;
    fulfillmentTotal: number;
    gatewayFeeTotal: number;
    grandCostTotal: number;
  };
  margins: {
    grossMfgMarginPct: number;
    netProfitMarginPct: number;
    netProfitAmount: number;
  };
}

const ELECTRICITY_RATE_PER_KWH = 8.0;
const SHELL_THICKNESS_CM = 0.12;
const WASTE_FACTOR = 0.08;
const FAILURE_RISK_FACTOR = 0.08;
const MOTION_OVERHEAD = 1.35;
const JOB_SETUP_HOURS = 0.15;
const UNIT_PREP_HOURS = 0.03;

const GATEWAY_FEE_RATE = 0.0236; // 2% + 18% GST
const MIN_ORDER_FLOOR_INR = 399;
const TARGET_NET_MARGIN = 0.55;
const MIN_NET_MARGIN = 0.50;
const TARGET_GROSS_MFG_MARGIN = 0.745;
const MIN_GROSS_MFG_MARGIN = 0.70;

export function calculateQuoteWithAudit(input: QuoteInput): {
  publicQuote: PublicQuote;
  internalAudit: InternalQuoteAudit;
} {
  const mat = SIMPLE_MATERIALS[input.materialId] ?? SIMPLE_MATERIALS.pla;
  const qty = Math.max(1, Math.round(input.qty));

  const infillFrac = input.quality === 'high' ? 0.55 : 0.35;
  const flowRateCm3PerHr = input.quality === 'high' ? 16.0 : 24.0;

  const shellVol = Math.min(input.metrics.volumeCm3, input.metrics.areaCm2 * SHELL_THICKNESS_CM);
  const coreVol = Math.max(0, input.metrics.volumeCm3 - shellVol);
  const effectivePartVol = shellVol + coreVol * infillFrac;

  const totalModelVol = effectivePartVol + Math.max(0, input.metrics.supportVolumeCm3);
  const materialMassGramsPerUnit =
    totalModelVol * mat.densityGPerCm3 * (1 + WASTE_FACTOR) + (2.5 / qty + 0.5);

  const printHoursPerUnit = (totalModelVol / flowRateCm3PerHr) * MOTION_OVERHEAD + UNIT_PREP_HOURS;
  const estimatedPrintHoursTotal = printHoursPerUnit * qty + JOB_SETUP_HOURS;

  // Manufacturing costs (INR)
  const materialTotal = materialMassGramsPerUnit * qty * mat.costPerGram;
  const electricityTotal =
    (mat.preheatKwh + mat.avgPowerKw * estimatedPrintHoursTotal) * ELECTRICITY_RATE_PER_KWH;
  const machineTotal = estimatedPrintHoursTotal * mat.machineRatePerHr;
  const failureReserveTotal = (materialTotal + electricityTotal + machineTotal) * FAILURE_RISK_FACTOR;
  const laborTotal = 75.0 + 18.0 * qty;
  const mfgTotal =
    materialTotal + electricityTotal + machineTotal + failureReserveTotal + laborTotal;

  // Packaging & India courier fulfillment costs
  const packagingTotal = 35.0 + Math.max(0, qty - 1) * 4.0;
  const totalShipMassKg = (materialMassGramsPerUnit * qty) / 1000 + 0.15;
  const courierTotal = 110.0 + Math.max(0, totalShipMassKg - 0.5) * 90.0;
  const fulfillmentTotal = packagingTotal + courierTotal;
  const baseCostTotal = mfgTotal + fulfillmentTotal;

  // Bulk discount & express multiplier
  const bulkDisc = qty >= 25 ? 0.78 : qty >= 10 ? 0.85 : qty >= 5 ? 0.92 : 1.0;
  const leadMult = input.lead === 'express' ? 1.32 : 1.0;

  // Margin-enforced pricing including payment gateway fee
  const targetForNet = baseCostTotal / (1 - GATEWAY_FEE_RATE - TARGET_NET_MARGIN);
  const targetForGrossMfg =
    (mfgTotal / (1 - TARGET_GROSS_MFG_MARGIN) + fulfillmentTotal) / (1 - GATEWAY_FEE_RATE);
  const baseOrderPrice = Math.max(targetForNet, targetForGrossMfg, MIN_ORDER_FLOOR_INR);

  const candidatePrice = baseOrderPrice * leadMult * bulkDisc;
  const hardFloorNet = baseCostTotal / (1 - GATEWAY_FEE_RATE - MIN_NET_MARGIN);
  const hardFloorGrossMfg =
    (mfgTotal / (1 - MIN_GROSS_MFG_MARGIN) + fulfillmentTotal) / (1 - GATEWAY_FEE_RATE);

  const totalPrice = Math.ceil(
    Math.max(candidatePrice, hardFloorNet, hardFloorGrossMfg, MIN_ORDER_FLOOR_INR)
  );
  const unitPrice = totalPrice / qty;

  const gatewayFeeTotal = totalPrice * GATEWAY_FEE_RATE;
  const grandCostTotal = baseCostTotal + gatewayFeeTotal;
  const mfgRevenue = totalPrice - fulfillmentTotal - gatewayFeeTotal;
  const grossMfgMarginPct = mfgRevenue > 0 ? ((mfgRevenue - mfgTotal) / mfgRevenue) * 100 : 0;
  const netProfitAmount = totalPrice - grandCostTotal;
  const netProfitMarginPct = totalPrice > 0 ? (netProfitAmount / totalPrice) * 100 : 0;

  return {
    publicQuote: {
      currency: 'INR',
      unitPrice,
      totalPrice,
      bulkDiscountPct: Math.round((1 - bulkDisc) * 100),
      leadTimeLabel: input.lead === 'express' ? '48 hours' : '5–6 business days',
    },
    internalAudit: {
      estimatedPrintHoursTotal,
      materialMassGramsPerUnit,
      costs: {
        materialTotal,
        electricityTotal,
        machineTotal,
        failureReserveTotal,
        laborTotal,
        mfgTotal,
        packagingTotal,
        courierTotal,
        fulfillmentTotal,
        gatewayFeeTotal,
        grandCostTotal,
      },
      margins: {
        grossMfgMarginPct,
        netProfitMarginPct,
        netProfitAmount,
      },
    },
  };
}

export function calculateQuote(input: QuoteInput): PublicQuote {
  return calculateQuoteWithAudit(input).publicQuote;
}
