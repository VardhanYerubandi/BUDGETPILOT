import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Mail, Loader2, CheckCircle } from "lucide-react";
import type { ForecastResult, FinancialScenario } from "@shared/schema";

interface ReportGeneratorProps {
  scenario: FinancialScenario;
  forecast: ForecastResult | null;
  onGenerateReport: (reportConfig: ReportConfig) => Promise<void>;
  onExportReport: (format: "pdf" | "excel") => Promise<void>;
  isGenerating?: boolean;
  reportGenerated?: boolean;
}

interface ReportConfig {
  title: string;
  summary: string;
  includeCharts: boolean;
  includeMetrics: boolean;
  includeRecommendations: boolean;
  recipientEmail?: string;
}

export function ReportGenerator({
  scenario,
  forecast,
  onGenerateReport,
  onExportReport,
  isGenerating = false,
  reportGenerated = false
}: ReportGeneratorProps) {
  const [reportConfig, setReportConfig] = useState<ReportConfig>({
    title: `Financial Analysis: ${scenario.name}`,
    summary: "",
    includeCharts: true,
    includeMetrics: true,
    includeRecommendations: true,
    recipientEmail: "",
  });

  const [exportFormat, setExportFormat] = useState<"pdf" | "excel">("pdf");

  const handleGenerateReport = async () => {
    await onGenerateReport(reportConfig);
  };

  const handleExportReport = async () => {
    await onExportReport(exportFormat);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const generateSummary = () => {
    if (!forecast) return "";
    
    const status = forecast.runwayMonths > 12 ? "healthy" : "concerning";
    const profitability = forecast.metrics.profitMargin > 0 ? "profitable" : "unprofitable";
    
    return `This financial scenario analysis shows a ${status} runway of ${Math.round(forecast.runwayMonths)} months with a ${profitability} margin of ${forecast.metrics.profitMargin.toFixed(1)}%. Monthly revenue of ${formatCurrency(forecast.cashFlow[0]?.revenue || 0)} against expenses of ${formatCurrency(forecast.cashFlow[0]?.expenses || 0)} results in a net monthly cash flow of ${formatCurrency(forecast.cashFlow[0]?.netCashFlow || 0)}.`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Report Generator</h2>
        <p className="text-muted-foreground">Create professional financial reports for sharing</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Report Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="report-title">Report Title</Label>
              <Input
                id="report-title"
                value={reportConfig.title}
                onChange={(e) => setReportConfig({ ...reportConfig, title: e.target.value })}
                placeholder="Financial Analysis Report"
                data-testid="input-report-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="report-summary">Executive Summary</Label>
              <Textarea
                id="report-summary"
                value={reportConfig.summary}
                onChange={(e) => setReportConfig({ ...reportConfig, summary: e.target.value })}
                placeholder="Brief overview of the analysis..."
                className="min-h-[100px]"
                data-testid="textarea-report-summary"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReportConfig({ ...reportConfig, summary: generateSummary() })}
                disabled={!forecast}
                data-testid="button-auto-summary"
              >
                Auto-generate Summary
              </Button>
            </div>

            <div className="space-y-3">
              <Label>Include in Report</Label>
              <div className="space-y-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeCharts}
                    onChange={(e) => setReportConfig({ ...reportConfig, includeCharts: e.target.checked })}
                    data-testid="checkbox-include-charts"
                  />
                  <span className="text-sm">Financial Charts & Visualizations</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeMetrics}
                    onChange={(e) => setReportConfig({ ...reportConfig, includeMetrics: e.target.checked })}
                    data-testid="checkbox-include-metrics"
                  />
                  <span className="text-sm">Key Financial Metrics</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={reportConfig.includeRecommendations}
                    onChange={(e) => setReportConfig({ ...reportConfig, includeRecommendations: e.target.checked })}
                    data-testid="checkbox-include-recommendations"
                  />
                  <span className="text-sm">Strategic Recommendations</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="recipient-email">Share via Email (Optional)</Label>
              <Input
                id="recipient-email"
                type="email"
                value={reportConfig.recipientEmail}
                onChange={(e) => setReportConfig({ ...reportConfig, recipientEmail: e.target.value })}
                placeholder="colleague@company.com"
                data-testid="input-recipient-email"
              />
            </div>

            <Button
              onClick={handleGenerateReport}
              disabled={isGenerating || !forecast}
              className="w-full gap-2"
              data-testid="button-generate-report"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Report...
                </>
              ) : reportGenerated ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Report Generated
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  Generate Report
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Report Preview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!forecast ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Run a scenario first to generate reports</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{reportConfig.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    Generated on {new Date().toLocaleDateString()}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm mb-2">Scenario Overview</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex justify-between">
                        <span>Monthly Revenue:</span>
                        <span className="font-mono">{formatCurrency(scenario.monthlyRevenue)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Team Size:</span>
                        <span className="font-mono">{scenario.engineerCount} engineers</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Marketing Spend:</span>
                        <span className="font-mono">{formatCurrency(scenario.marketingSpend)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Growth Rate:</span>
                        <span className="font-mono">{scenario.revenueGrowthRate}%</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-sm mb-2">Key Findings</h4>
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span>Runway:</span>
                        <Badge variant={forecast.runwayMonths > 12 ? "default" : "destructive"} className="text-xs">
                          {Math.round(forecast.runwayMonths)} months
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Profit Margin:</span>
                        <Badge variant={forecast.metrics.profitMargin > 0 ? "default" : "destructive"} className="text-xs">
                          {forecast.metrics.profitMargin.toFixed(1)}%
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Monthly Burn:</span>
                        <span className="font-mono text-xs">{formatCurrency(Math.abs(forecast.metrics.monthlyBurnRate))}</span>
                      </div>
                    </div>
                  </div>

                  {reportConfig.summary && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Executive Summary</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {reportConfig.summary}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t space-y-3">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">Export Format:</Label>
                    <div className="flex gap-2">
                      <Button
                        variant={exportFormat === "pdf" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setExportFormat("pdf")}
                        data-testid="button-format-pdf"
                      >
                        PDF
                      </Button>
                      <Button
                        variant={exportFormat === "excel" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setExportFormat("excel")}
                        data-testid="button-format-excel"
                      >
                        Excel
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleExportReport}
                    disabled={!reportGenerated}
                    className="w-full gap-2"
                    data-testid="button-export-report"
                  >
                    <Download className="h-4 w-4" />
                    Export {exportFormat.toUpperCase()} Report
                  </Button>

                  {reportConfig.recipientEmail && (
                    <Button
                      variant="outline"
                      disabled={!reportGenerated}
                      className="w-full gap-2"
                      data-testid="button-email-report"
                    >
                      <Mail className="h-4 w-4" />
                      Email to {reportConfig.recipientEmail}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}