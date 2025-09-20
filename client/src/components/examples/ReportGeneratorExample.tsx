import { useState } from "react";
import { ReportGenerator } from "../ReportGenerator";
import type { FinancialScenario, ForecastResult } from "@shared/schema";

export default function ReportGeneratorExample() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(true);

  // todo: remove mock functionality
  const mockScenario: FinancialScenario = {
    name: "Q1 2024 Growth Plan",
    monthlyRevenue: 85000,
    initialCash: 1200000,
    marketingSpend: 18000,
    engineerCount: 12,
    engineerSalary: 9500,
    otherExpenses: 15000,
    productPrice: 199,
    productCogs: 60,
    revenueGrowthRate: 8.2,
  };

  const mockForecast: ForecastResult = {
    runwayMonths: 22.3,
    cashFlow: [],
    metrics: {
      monthlyBurnRate: -12000,
      breakEvenMonth: 4,
      totalRevenue12M: 1380000,
      totalExpenses12M: 720000,
      profitMargin: 48.2,
      revenueGrowthMoM: 8.2,
    },
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      <ReportGenerator
        scenario={mockScenario}
        forecast={mockForecast}
        onGenerateReport={async (config) => {
          setIsGenerating(true);
          await new Promise(resolve => setTimeout(resolve, 1500));
          setIsGenerating(false);
          setReportGenerated(true);
          console.log("Report generated:", config);
        }}
        onExportReport={async (format) => {
          console.log("Exporting report as:", format);
        }}
        isGenerating={isGenerating}
        reportGenerated={reportGenerated}
      />
    </div>
  );
}