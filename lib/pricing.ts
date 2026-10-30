export type VehicleType = 'car' | 'moto' | 'truck';

export interface PricingConfig {
  pricing_mode: string;
  car_hour_price: number;
  moto_hour_price: number;
  truck_hour_price: number;
  car_period_price: number;
  moto_period_price: number;
  truck_period_price: number;
  period_hours: number;
  extra_hour_price: number;
}

export interface FeeResult {
  amount: number;
  description: string;
  totalMinutes: number;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

export function getUnitPrice(
  config: PricingConfig,
  vehicleType: VehicleType,
  mode: string = config.pricing_mode
): number {
  const kind = mode === 'period' ? 'period' : 'hour';
  return config[`${vehicleType}_${kind}_price`];
}

export function calculateFee(
  entryAt: Date,
  exitAt: Date,
  vehicleType: VehicleType,
  config: PricingConfig
): FeeResult {
  const totalMinutes = Math.max(0, Math.floor((exitAt.getTime() - entryAt.getTime()) / 60000));
  const billableHours = Math.max(1, Math.ceil(totalMinutes / 60));

  if (config.pricing_mode === 'period') {
    const base = getUnitPrice(config, vehicleType, 'period');
    const periodHours = config.period_hours;
    if (billableHours <= periodHours) {
      return { amount: round2(base), description: `Até ${periodHours} horas`, totalMinutes };
    }
    const extraHours = billableHours - periodHours;
    return {
      amount: round2(base + extraHours * config.extra_hour_price),
      description: `${periodHours}h + ${extraHours}h extra`,
      totalMinutes,
    };
  }

  const hourPrice = getUnitPrice(config, vehicleType, 'hour');
  return {
    amount: round2(billableHours * hourPrice),
    description: `${billableHours} hora(s)`,
    totalMinutes,
  };
}
