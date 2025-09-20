import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Play, Save, RotateCcw } from "lucide-react";
import type { FinancialScenario } from "@shared/schema";

interface ScenarioBuilderProps {
  scenario: FinancialScenario;
  onChange: (scenario: FinancialScenario) => void;
  onRunScenario: () => void;
  onSaveScenario: () => void;
  onResetScenario: () => void;
  isCalculating?: boolean;
}

export function ScenarioBuilder({
  scenario,
  onChange,
  onRunScenario,
  onSaveScenario,
  onResetScenario,
  isCalculating = false
}: ScenarioBuilderProps) {
  const updateScenario = (key: keyof FinancialScenario, value: any) => {
    onChange({ ...scenario, [key]: value });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const SliderField = ({ 
    label, 
    value, 
    onChange, 
    min, 
    max, 
    step = 1, 
    format = (v: number) => v.toString(),
    testId
  }: {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    format?: (value: number) => string;
    testId: string;
  }) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <Badge variant="outline" className="font-mono text-xs">
          {format(value)}
        </Badge>
      </div>
      <Slider
        value={[value]}
        onValueChange={([newValue]) => onChange(newValue)}
        min={min}
        max={max}
        step={step}
        className="w-full"
        data-testid={testId}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Scenario Builder</h2>
          <p className="text-muted-foreground">Adjust parameters to see financial impact</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onResetScenario}
            data-testid="button-reset-scenario"
            className="gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveScenario}
            data-testid="button-save-scenario"
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            Save
          </Button>
          <Button
            onClick={onRunScenario}
            disabled={isCalculating}
            data-testid="button-run-scenario"
            className="gap-2"
          >
            <Play className="h-4 w-4" />
            {isCalculating ? "Calculating..." : "Run Scenario"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Revenue & Growth</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="scenario-name">Scenario Name</Label>
              <Input
                id="scenario-name"
                value={scenario.name}
                onChange={(e) => updateScenario("name", e.target.value)}
                placeholder="e.g., Q1 2024 Optimistic"
                data-testid="input-scenario-name"
              />
            </div>

            <SliderField
              label="Monthly Revenue"
              value={scenario.monthlyRevenue}
              onChange={(value) => updateScenario("monthlyRevenue", value)}
              min={0}
              max={500000}
              step={1000}
              format={formatCurrency}
              testId="slider-monthly-revenue"
            />

            <SliderField
              label="Revenue Growth Rate (Monthly %)"
              value={scenario.revenueGrowthRate}
              onChange={(value) => updateScenario("revenueGrowthRate", value)}
              min={-50}
              max={100}
              step={0.5}
              format={(v) => `${v}%`}
              testId="slider-growth-rate"
            />

            <SliderField
              label="Product Price"
              value={scenario.productPrice}
              onChange={(value) => updateScenario("productPrice", value)}
              min={1}
              max={10000}
              step={1}
              format={formatCurrency}
              testId="slider-product-price"
            />

            <SliderField
              label="Product COGS"
              value={scenario.productCogs}
              onChange={(value) => updateScenario("productCogs", value)}
              min={0}
              max={5000}
              step={1}
              format={formatCurrency}
              testId="slider-product-cogs"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Expenses & Team</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <SliderField
              label="Initial Cash"
              value={scenario.initialCash}
              onChange={(value) => updateScenario("initialCash", value)}
              min={0}
              max={10000000}
              step={10000}
              format={formatCurrency}
              testId="slider-initial-cash"
            />

            <SliderField
              label="Engineering Team Size"
              value={scenario.engineerCount}
              onChange={(value) => updateScenario("engineerCount", value)}
              min={0}
              max={50}
              step={1}
              format={(v) => `${v} engineers`}
              testId="slider-engineer-count"
            />

            <SliderField
              label="Engineer Salary (Monthly)"
              value={scenario.engineerSalary}
              onChange={(value) => updateScenario("engineerSalary", value)}
              min={0}
              max={30000}
              step={500}
              format={formatCurrency}
              testId="slider-engineer-salary"
            />

            <SliderField
              label="Marketing Spend (Monthly)"
              value={scenario.marketingSpend}
              onChange={(value) => updateScenario("marketingSpend", value)}
              min={0}
              max={100000}
              step={500}
              format={formatCurrency}
              testId="slider-marketing-spend"
            />

            <SliderField
              label="Other Expenses (Monthly)"
              value={scenario.otherExpenses}
              onChange={(value) => updateScenario("otherExpenses", value)}
              min={0}
              max={50000}
              step={500}
              format={formatCurrency}
              testId="slider-other-expenses"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}