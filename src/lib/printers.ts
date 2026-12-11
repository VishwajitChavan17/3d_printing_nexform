export interface PrinterSpec {
  id: string;
  name: string;
  brand: string;
  process: 'FDM' | 'SLA' | 'SLS' | 'METAL';
  status: 'available' | 'coming_soon';
  buildVolume: { x: number; y: number; z: number }; // mm
  maxSpeed: string;
  nozzleSizes: string[];
  supportedMaterials: string[];
  multiColor: boolean;
  rateMultiplier: number;
  highlight: string;
}

export const PRINTERS: PrinterSpec[] = [
  {
    id: 'bambu-a1',
    name: 'Bambu Lab A1',
    brand: 'Bambu Lab',
    process: 'FDM',
    status: 'available',
    buildVolume: { x: 256, y: 256, z: 256 },
    maxSpeed: '500 mm/s',
    nozzleSizes: ['0.2 mm', '0.4 mm', '0.6 mm'],
    supportedMaterials: ['PLA', 'PLA+', 'PETG', 'TPU 95A'],
    multiColor: true,
    rateMultiplier: 1.0,
    highlight: 'High-speed precision FDM with active flow-rate calibration & 4-color AMS Lite support.',
  },
  {
    id: 'bambu-x1c',
    name: 'Bambu Lab X1-Carbon',
    brand: 'Bambu Lab',
    process: 'FDM',
    status: 'coming_soon',
    buildVolume: { x: 256, y: 256, z: 256 },
    maxSpeed: '500 mm/s',
    nozzleSizes: ['0.4 mm Hardened', '0.6 mm Hardened'],
    supportedMaterials: ['ABS', 'ASA', 'PA-CF'],
    multiColor: true,
    rateMultiplier: 1.25,
    highlight: 'Enclosed chamber for high-temp engineering polymers & carbon-fiber composites.',
  },
  {
    id: 'form-4',
    name: 'Formlabs Form 4',
    brand: 'Formlabs',
    process: 'SLA',
    status: 'coming_soon',
    buildVolume: { x: 200, y: 125, z: 210 },
    maxSpeed: '100 mm/hr',
    nozzleSizes: ['50 µm XY'],
    supportedMaterials: ['Clear Resin', 'Tough Resin'],
    multiColor: false,
    rateMultiplier: 1.4,
    highlight: 'Ultra-smooth 25µm SLA resin printing for fluidics and presentation prototypes.',
  },
];