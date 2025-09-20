import { FinancialCharts } from "../FinancialCharts";
import type { ForecastResult } from "@shared/schema";

export default function FinancialChartsExample() {
  // todo: remove mock functionality
  const mockForecast: ForecastResult = {
    runwayMonths: 18.5,
    cashFlow: Array.from({ length: 24 }, (_, i) => ({
      month: i + 1,
      revenue: 75000 * Math.pow(1.075, i),
      expenses: 45000 + (i * 500),
      netCashFlow: (75000 * Math.pow(1.075, i)) - (45000 + (i * 500)),
      cumulativeCash: 800000 + ((75000 * Math.pow(1.075, i)) - (45000 + (i * 500))) * (i + 1),
    })),
    metrics: {
      monthlyBurnRate: -15000,
      breakEvenMonth: 3,
      totalRevenue12M: 1050000,
      totalExpenses12M: 570000,
      profitMargin: 42.5,
      revenueGrowthMoM: 7.5,
    },
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      <FinancialCharts
        forecast={mockForecast}
        isLoading={false}
      />
    </div>
  );
}