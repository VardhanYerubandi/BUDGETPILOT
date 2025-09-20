import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import type { ForecastResult } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface FinancialChartsProps {
  forecast: ForecastResult | null;
  isLoading?: boolean;
}

export function FinancialCharts({ forecast, isLoading = false }: FinancialChartsProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-1/2 mb-4"></div>
                  <div className="h-64 bg-muted rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!forecast) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Run a scenario to see financial forecasts</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value / 100);
  };

  // Key Metrics Cards
  const metrics = [
    {
      title: "Runway",
      value: forecast.runwayMonths > 120 ? "120+ months" : `${Math.round(forecast.runwayMonths)} months`,
      icon: forecast.runwayMonths > 12 ? CheckCircle : AlertTriangle,
      variant: forecast.runwayMonths > 12 ? "default" : "destructive" as const,
      testId: "metric-runway"
    },
    {
      title: "Monthly Burn Rate",
      value: formatCurrency(Math.abs(forecast.metrics.monthlyBurnRate)),
      icon: TrendingDown,
      variant: "secondary" as const,
      testId: "metric-burn-rate"
    },
    {
      title: "12M Revenue",
      value: formatCurrency(forecast.metrics.totalRevenue12M),
      icon: TrendingUp,
      variant: "default" as const,
      testId: "metric-revenue-12m"
    },
    {
      title: "Profit Margin",
      value: formatPercent(forecast.metrics.profitMargin),
      icon: forecast.metrics.profitMargin > 0 ? TrendingUp : TrendingDown,
      variant: forecast.metrics.profitMargin > 0 ? "default" : "destructive" as const,
      testId: "metric-profit-margin"
    },
  ];

  // Cash Flow Chart Data
  const cashFlowData = {
    labels: forecast.cashFlow.slice(0, 24).map(month => `Month ${month.month}`),
    datasets: [
      {
        label: 'Revenue',
        data: forecast.cashFlow.slice(0, 24).map(month => month.revenue),
        borderColor: 'hsl(var(--chart-1))',
        backgroundColor: 'hsl(var(--chart-1) / 0.1)',
        fill: false,
        tension: 0.4,
      },
      {
        label: 'Expenses',
        data: forecast.cashFlow.slice(0, 24).map(month => month.expenses),
        borderColor: 'hsl(var(--chart-4))',
        backgroundColor: 'hsl(var(--chart-4) / 0.1)',
        fill: false,
        tension: 0.4,
      },
      {
        label: 'Cumulative Cash',
        data: forecast.cashFlow.slice(0, 24).map(month => month.cumulativeCash),
        borderColor: 'hsl(var(--chart-2))',
        backgroundColor: 'hsl(var(--chart-2) / 0.1)',
        fill: false,
        tension: 0.4,
      },
    ],
  };

  // Monthly Net Cash Flow Chart Data
  const netCashFlowData = {
    labels: forecast.cashFlow.slice(0, 12).map(month => `Month ${month.month}`),
    datasets: [
      {
        label: 'Net Cash Flow',
        data: forecast.cashFlow.slice(0, 12).map(month => month.netCashFlow),
        backgroundColor: forecast.cashFlow.slice(0, 12).map(month => 
          month.netCashFlow >= 0 ? 'hsl(var(--chart-1) / 0.8)' : 'hsl(var(--chart-4) / 0.8)'
        ),
        borderColor: forecast.cashFlow.slice(0, 12).map(month => 
          month.netCashFlow >= 0 ? 'hsl(var(--chart-1))' : 'hsl(var(--chart-4))'
        ),
        borderWidth: 1,
      },
    ],
  };

  // Revenue vs Expenses Breakdown (Doughnut)
  const breakdownData = {
    labels: ['Revenue', 'Engineering', 'Marketing', 'Other Expenses'],
    datasets: [
      {
        data: [
          forecast.metrics.totalRevenue12M,
          forecast.cashFlow[0]?.expenses * 0.6 * 12 || 0, // Approximate engineering costs
          forecast.cashFlow[0]?.expenses * 0.2 * 12 || 0, // Approximate marketing costs  
          forecast.cashFlow[0]?.expenses * 0.2 * 12 || 0, // Approximate other costs
        ],
        backgroundColor: [
          'hsl(var(--chart-1) / 0.8)',
          'hsl(var(--chart-2) / 0.8)',
          'hsl(var(--chart-3) / 0.8)',
          'hsl(var(--chart-4) / 0.8)',
        ],
        borderColor: [
          'hsl(var(--chart-1))',
          'hsl(var(--chart-2))',
          'hsl(var(--chart-3))',
          'hsl(var(--chart-4))',
        ],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            label += formatCurrency(context.parsed.y || context.parsed);
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function(value: any) {
            return formatCurrency(value);
          }
        }
      }
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Financial Forecast</h2>
        <p className="text-muted-foreground">24-month projection based on your scenario</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                    <p className="text-2xl font-bold font-mono" data-testid={metric.testId}>
                      {metric.value}
                    </p>
                  </div>
                  <Icon className={`h-8 w-8 ${
                    metric.variant === "destructive" ? "text-destructive" : 
                    metric.variant === "secondary" ? "text-muted-foreground" : "text-chart-1"
                  }`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Cash Flow Projection (24 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80" data-testid="chart-cash-flow">
              <Line data={cashFlowData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Net Cash Flow (12 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80" data-testid="chart-net-cash-flow">
              <Bar data={netCashFlowData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Annual Revenue vs Expenses Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80" data-testid="chart-breakdown">
              <Doughnut 
                data={breakdownData} 
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom' as const,
                    },
                    tooltip: {
                      callbacks: {
                        label: function(context: any) {
                          return `${context.label}: ${formatCurrency(context.parsed)}`;
                        }
                      }
                    }
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {forecast.metrics.breakEvenMonth && (
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">Break Even</Badge>
                  <span className="text-sm">Month {forecast.metrics.breakEvenMonth}</span>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <Badge variant={forecast.metrics.revenueGrowthMoM > 0 ? "default" : "destructive"}>
                  Growth Rate
                </Badge>
                <span className="text-sm">{formatPercent(forecast.metrics.revenueGrowthMoM)} monthly</span>
              </div>

              <div className="flex items-center gap-3">
                <Badge variant={forecast.runwayMonths > 12 ? "default" : "destructive"}>
                  Cash Status
                </Badge>
                <span className="text-sm">
                  {forecast.runwayMonths > 12 ? "Healthy runway" : "Low cash warning"}
                </span>
              </div>

              {forecast.metrics.profitMargin > 20 && (
                <div className="flex items-center gap-3">
                  <Badge variant="default">High Margin</Badge>
                  <span className="text-sm">Strong profitability</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}