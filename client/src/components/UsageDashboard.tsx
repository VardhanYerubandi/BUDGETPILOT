import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  FileText, 
  CreditCard, 
  Calendar, 
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from "lucide-react";
import type { Usage } from "@shared/schema";

interface UsageDashboardProps {
  usage: Usage;
  onUpgrade?: () => void;
  onViewBilling?: () => void;
}

export function UsageDashboard({ usage, onUpgrade, onViewBilling }: UsageDashboardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Mock pricing for demo (todo: remove mock functionality)
  const SCENARIO_COST = 0.50;
  const REPORT_COST = 2.00;
  const FREE_SCENARIOS = 10;
  const FREE_REPORTS = 5;

  const scenarioCount = usage.scenarioCount ?? 0;
  const reportCount = usage.reportCount ?? 0;
  const remainingFreeScenarios = Math.max(0, FREE_SCENARIOS - scenarioCount);
  const remainingFreeReports = Math.max(0, FREE_REPORTS - reportCount);
  const paidScenarios = Math.max(0, scenarioCount - FREE_SCENARIOS);
  const paidReports = Math.max(0, reportCount - FREE_REPORTS);

  const currentMonthCost = (paidScenarios * SCENARIO_COST) + (paidReports * REPORT_COST);
  const projectedMonthlyCost = currentMonthCost + (remainingFreeScenarios > 0 ? 0 : SCENARIO_COST * 5) + (remainingFreeReports > 0 ? 0 : REPORT_COST * 2);

  const usageCards = [
    {
      title: "Scenarios Run",
      value: scenarioCount,
      icon: BarChart3,
      subtitle: `${remainingFreeScenarios} free remaining`,
      progress: (scenarioCount / FREE_SCENARIOS) * 100,
      testId: "usage-scenarios"
    },
    {
      title: "Reports Generated",
      value: reportCount,
      icon: FileText,
      subtitle: `${remainingFreeReports} free remaining`,
      progress: (reportCount / FREE_REPORTS) * 100,
      testId: "usage-reports"
    },
    {
      title: "Current Month Cost",
      value: formatCurrency(currentMonthCost),
      icon: CreditCard,
      subtitle: "Billed monthly",
      testId: "usage-cost"
    },
    {
      title: "Last Activity",
      value: usage.lastUsed ? new Date(usage.lastUsed).toLocaleDateString() : "Never",
      icon: Clock,
      subtitle: "Recent usage",
      testId: "usage-last-activity"
    },
  ];

  const billingBreakdown = [
    {
      item: "Scenario Analysis",
      quantity: paidScenarios,
      unitPrice: SCENARIO_COST,
      total: paidScenarios * SCENARIO_COST,
    },
    {
      item: "Report Generation",
      quantity: paidReports,
      unitPrice: REPORT_COST,
      total: paidReports * REPORT_COST,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Usage & Billing</h2>
        <p className="text-muted-foreground">Track your usage and manage billing preferences</p>
      </div>

      {/* Usage Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {usageCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold font-mono" data-testid={card.testId}>
                      {card.value}
                    </p>
                    {card.subtitle && (
                      <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
                    )}
                  </div>
                  <Icon className="h-8 w-8 text-muted-foreground" />
                </div>
                {card.progress !== undefined && (
                  <div className="space-y-2">
                    <Progress value={Math.min(card.progress, 100)} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {card.progress > 100 ? "Exceeded free tier" : `${Math.round(card.progress)}% of free tier used`}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Billing Details and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Current Billing Cycle
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Cycle Period</span>
                <span className="text-sm font-medium">
                  {new Date().toLocaleDateString()} - {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
                </span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Free Tier Usage</span>
                  <Badge variant="secondary">
                    {FREE_SCENARIOS - remainingFreeScenarios}/{FREE_SCENARIOS} scenarios, {FREE_REPORTS - remainingFreeReports}/{FREE_REPORTS} reports
                  </Badge>
                </div>
                
                {billingBreakdown.map((item, index) => (
                  item.quantity > 0 && (
                    <div key={index} className="flex justify-between items-center text-sm">
                      <span>{item.item} ({item.quantity} × {formatCurrency(item.unitPrice)})</span>
                      <span className="font-mono">{formatCurrency(item.total)}</span>
                    </div>
                  )
                ))}
                
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between items-center font-medium">
                    <span>Total This Month</span>
                    <span className="font-mono text-lg" data-testid="total-billing">
                      {formatCurrency(currentMonthCost)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onViewBilling}
                className="flex-1 gap-2"
                data-testid="button-view-billing"
              >
                <Calendar className="h-4 w-4" />
                View History
              </Button>
              <Button
                onClick={onUpgrade}
                className="flex-1 gap-2"
                data-testid="button-upgrade"
              >
                <TrendingUp className="h-4 w-4" />
                Upgrade Plan
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Insights & Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {/* Free tier warnings */}
              {remainingFreeScenarios <= 2 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-destructive">
                      Low Scenario Credits
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Only {remainingFreeScenarios} free scenarios remaining this month
                    </p>
                  </div>
                </div>
              )}

              {remainingFreeReports <= 1 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-destructive">
                      Low Report Credits
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Only {remainingFreeReports} free reports remaining this month
                    </p>
                  </div>
                </div>
              )}

              {/* Positive usage feedback */}
              {scenarioCount >= 5 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-chart-1/10 border border-chart-1/20">
                  <CheckCircle className="h-5 w-5 text-chart-1 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-chart-1">
                      Active Financial Planning
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Great job staying on top of your financial scenarios!
                    </p>
                  </div>
                </div>
              )}

              {/* Cost optimization suggestions */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Projected Next Month</h4>
                <p className="text-xs text-muted-foreground">
                  Based on current usage patterns: {formatCurrency(projectedMonthlyCost)}
                </p>
                
                {projectedMonthlyCost > 20 && (
                  <p className="text-xs text-muted-foreground">
                    💡 Consider our Pro plan for unlimited scenarios at ${29}/month
                  </p>
                )}
              </div>

              {/* Usage tips */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Pro Tips</h4>
                <ul className="text-xs text-muted-foreground space-y-1">
                  <li>• Save scenarios to avoid recalculating similar parameters</li>
                  <li>• Use report templates to streamline generation</li>
                  <li>• Export multiple format options from a single report</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pricing Tiers */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing & Plans</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg border">
              <h3 className="font-semibold">Free</h3>
              <p className="text-2xl font-bold font-mono">$0<span className="text-sm font-normal">/month</span></p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• 10 scenarios/month</li>
                <li>• 5 reports/month</li>
                <li>• Basic charts</li>
                <li>• Email support</li>
              </ul>
            </div>
            
            <div className="p-4 rounded-lg border border-primary bg-primary/5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Pro</h3>
                <Badge>Recommended</Badge>
              </div>
              <p className="text-2xl font-bold font-mono">$29<span className="text-sm font-normal">/month</span></p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• Unlimited scenarios</li>
                <li>• Unlimited reports</li>
                <li>• Advanced analytics</li>
                <li>• Priority support</li>
                <li>• Team collaboration</li>
              </ul>
            </div>
            
            <div className="p-4 rounded-lg border">
              <h3 className="font-semibold">Pay-as-you-go</h3>
              <p className="text-sm text-muted-foreground">Current plan</p>
              <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                <li>• ${SCENARIO_COST} per scenario</li>
                <li>• ${REPORT_COST} per report</li>
                <li>• No monthly commitment</li>
                <li>• Free tier included</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}