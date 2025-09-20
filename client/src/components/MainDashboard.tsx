import { useState, useEffect } from "react";
import { Header } from "./Header";
import { ScenarioBuilder } from "./ScenarioBuilder";
import { FinancialCharts } from "./FinancialCharts";
import { ReportGenerator } from "./ReportGenerator";
import { UsageDashboard } from "./UsageDashboard";
import { useToast } from "@/hooks/use-toast";
import type { FinancialScenario, ForecastResult, Usage } from "@shared/schema";

export function MainDashboard() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"dashboard" | "reports" | "usage">("dashboard");
  
  // Financial scenario state
  const [scenario, setScenario] = useState<FinancialScenario>({
    name: "Base Case Scenario",
    monthlyRevenue: 50000,
    initialCash: 500000,
    marketingSpend: 10000,
    engineerCount: 5,
    engineerSalary: 8000,
    otherExpenses: 15000,
    productPrice: 99,
    productCogs: 30,
    revenueGrowthRate: 5.0,
  });

  // Forecast and UI state
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);

  // Usage tracking state (todo: remove mock functionality)
  const [usage, setUsage] = useState<Usage>({
    id: "demo-user",
    userId: "demo",
    scenarioCount: 7,
    reportCount: 3,
    totalBilled: "3.50",
    lastUsed: new Date(),
  });

  // Real-time data simulation (todo: replace with actual Pathway integration)
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time market data updates
      const marketVolatility = (Math.random() - 0.5) * 0.1; // ±5% volatility
      const updatedRevenue = scenario.monthlyRevenue * (1 + marketVolatility);
      
      if (Math.abs(updatedRevenue - scenario.monthlyRevenue) > scenario.monthlyRevenue * 0.03) {
        toast({
          title: "Market Data Update",
          description: `Revenue projection updated based on live market data: ${new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
          }).format(updatedRevenue)}`,
          duration: 3000,
        });
        
        // Auto-update scenario with new data
        setScenario(prev => ({ ...prev, monthlyRevenue: Math.round(updatedRevenue) }));
      }
    }, 30000); // Update every 30 seconds for demo

    return () => clearInterval(interval);
  }, [scenario.monthlyRevenue, toast]);

  // Financial calculation engine
  const calculateForecast = (scenarioData: FinancialScenario): ForecastResult => {
    console.log("Calculating forecast for scenario:", scenarioData.name);
    
    const monthlyExpenses = (
      scenarioData.engineerCount * scenarioData.engineerSalary +
      scenarioData.marketingSpend +
      scenarioData.otherExpenses
    );

    const grossMargin = (scenarioData.productPrice - scenarioData.productCogs) / scenarioData.productPrice;
    
    const cashFlow = [];
    let cumulativeCash = scenarioData.initialCash;
    let currentRevenue = scenarioData.monthlyRevenue;
    
    for (let month = 1; month <= 24; month++) {
      const netRevenue = currentRevenue * grossMargin;
      const netCashFlow = netRevenue - monthlyExpenses;
      cumulativeCash += netCashFlow;
      
      cashFlow.push({
        month,
        revenue: currentRevenue,
        expenses: monthlyExpenses,
        netCashFlow,
        cumulativeCash,
      });
      
      // Apply growth rate
      currentRevenue *= (1 + scenarioData.revenueGrowthRate / 100);
    }

    const firstMonthNetRevenue = scenarioData.monthlyRevenue * grossMargin;

    // Calculate runway (months until cash runs out)
    let runwayMonths = 24;
    for (let i = 0; i < cashFlow.length; i++) {
      if (cashFlow[i].cumulativeCash <= 0) {
        runwayMonths = i + 1;
        break;
      }
    }

    // Find break-even month
    let breakEvenMonth = null;
    for (let i = 0; i < cashFlow.length; i++) {
      if (cashFlow[i].netCashFlow > 0) {
        breakEvenMonth = i + 1;
        break;
      }
    }

    const metrics = {
      monthlyBurnRate: cashFlow[0]?.netCashFlow < 0 ? cashFlow[0].netCashFlow : 0,
      breakEvenMonth,
      totalRevenue12M: cashFlow.slice(0, 12).reduce((sum, month) => sum + month.revenue, 0),
      totalExpenses12M: cashFlow.slice(0, 12).reduce((sum, month) => sum + month.expenses, 0),
      profitMargin: ((firstMonthNetRevenue - monthlyExpenses) / firstMonthNetRevenue) * 100,
      revenueGrowthMoM: scenarioData.revenueGrowthRate,
    };

    return {
      runwayMonths,
      cashFlow,
      metrics,
    };
  };

  const handleRunScenario = async () => {
    setIsCalculating(true);
    setReportGenerated(false);
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newForecast = calculateForecast(scenario);
      setForecast(newForecast);
      
      // Update usage count (todo: replace with real API call)
      setUsage(prev => ({ 
        ...prev, 
        scenarioCount: (prev.scenarioCount ?? 0) + 1,
        lastUsed: new Date(),
        totalBilled: (parseFloat(prev.totalBilled?.toString() ?? "0") + 0.5).toFixed(2)
      }));
      
      toast({
        title: "Scenario Analysis Complete",
        description: `Financial forecast generated for "${scenario.name}"`,
      });
      
      console.log("Scenario analysis complete:", newForecast);
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "There was an error calculating your scenario. Please try again.",
        variant: "destructive",
      });
      console.error("Scenario calculation error:", error);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleSaveScenario = async () => {
    console.log("Saving scenario:", scenario.name);
    toast({
      title: "Scenario Saved",
      description: `"${scenario.name}" has been saved to your library`,
    });
  };

  const handleResetScenario = () => {
    setScenario({
      name: "Base Case Scenario",
      monthlyRevenue: 50000,
      initialCash: 500000,
      marketingSpend: 10000,
      engineerCount: 5,
      engineerSalary: 8000,
      otherExpenses: 15000,
      productPrice: 99,
      productCogs: 30,
      revenueGrowthRate: 5.0,
    });
    setForecast(null);
    setReportGenerated(false);
    
    toast({
      title: "Scenario Reset",
      description: "All parameters have been reset to default values",
    });
  };

  const handleGenerateReport = async (reportConfig: any) => {
    setIsGeneratingReport(true);
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setReportGenerated(true);
      
      // Update usage count (todo: replace with real API call)
      setUsage(prev => ({ 
        ...prev, 
        reportCount: (prev.reportCount ?? 0) + 1,
        lastUsed: new Date(),
        totalBilled: (parseFloat(prev.totalBilled?.toString() ?? "0") + 2.0).toFixed(2)
      }));
      
      toast({
        title: "Report Generated",
        description: `Professional report for "${reportConfig.title}" is ready for export`,
      });
      
      console.log("Report generated:", reportConfig);
    } catch (error) {
      toast({
        title: "Report Generation Failed",
        description: "There was an error generating your report. Please try again.",
        variant: "destructive",
      });
      console.error("Report generation error:", error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleExportReport = async (format: "pdf" | "excel") => {
    try {
      console.log(`Exporting report as ${format}`);
      toast({
        title: `${format.toUpperCase()} Export Started`,
        description: "Your report download will begin shortly",
      });
      
      // todo: Implement actual export functionality
      // This would integrate with jsPDF and/or excel export libraries
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpgrade = () => {
    console.log("Upgrade plan clicked");
    toast({
      title: "Upgrade to Pro",
      description: "Contact sales for unlimited scenarios and advanced features",
    });
  };

  const handleViewBilling = () => {
    console.log("View billing clicked");
    toast({
      title: "Billing History",
      description: "Detailed billing information coming soon",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        scenarioCount={usage.scenarioCount ?? 0}
        reportCount={usage.reportCount ?? 0}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      
      <main className="container mx-auto px-6 py-8">
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            <ScenarioBuilder
              scenario={scenario}
              onChange={setScenario}
              onRunScenario={handleRunScenario}
              onSaveScenario={handleSaveScenario}
              onResetScenario={handleResetScenario}
              isCalculating={isCalculating}
            />
            <FinancialCharts
              forecast={forecast}
              isLoading={isCalculating}
            />
          </div>
        )}
        
        {activeTab === "reports" && (
          <ReportGenerator
            scenario={scenario}
            forecast={forecast}
            onGenerateReport={handleGenerateReport}
            onExportReport={handleExportReport}
            isGenerating={isGeneratingReport}
            reportGenerated={reportGenerated}
          />
        )}
        
        {activeTab === "usage" && (
          <UsageDashboard
            usage={usage}
            onUpgrade={handleUpgrade}
            onViewBilling={handleViewBilling}
          />
        )}
      </main>
    </div>
  );
}