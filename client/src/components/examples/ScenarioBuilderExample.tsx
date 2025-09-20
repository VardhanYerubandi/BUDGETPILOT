import { useState } from "react";
import { ScenarioBuilder } from "../ScenarioBuilder";
import type { FinancialScenario } from "@shared/schema";

export default function ScenarioBuilderExample() {
  const [scenario, setScenario] = useState<FinancialScenario>({
    name: "Demo Scenario",
    monthlyRevenue: 75000,
    initialCash: 800000,
    marketingSpend: 15000,
    engineerCount: 8,
    engineerSalary: 9000,
    otherExpenses: 12000,
    productPrice: 149,
    productCogs: 45,
    revenueGrowthRate: 7.5,
  });

  return (
    <div className="p-6 bg-background min-h-screen">
      <ScenarioBuilder
        scenario={scenario}
        onChange={setScenario}
        onRunScenario={() => console.log("Running scenario:", scenario.name)}
        onSaveScenario={() => console.log("Saving scenario:", scenario.name)}
        onResetScenario={() => console.log("Resetting scenario")}
        isCalculating={false}
      />
    </div>
  );
}