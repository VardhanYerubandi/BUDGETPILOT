import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, Moon, Sun, BarChart3, FileText, Settings } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface HeaderProps {
  scenarioCount: number;
  reportCount: number;
  activeTab: "dashboard" | "reports" | "usage";
  onTabChange: (tab: "dashboard" | "reports" | "usage") => void;
}

export function Header({ scenarioCount, reportCount, activeTab, onTabChange }: HeaderProps) {
  const { theme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Calculator className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold tracking-tight">CFO Helper</span>
          </div>
          
          <nav className="flex items-center gap-1">
            <Button
              variant={activeTab === "dashboard" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onTabChange("dashboard")}
              data-testid="tab-dashboard"
              className="gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </Button>
            <Button
              variant={activeTab === "reports" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onTabChange("reports")}
              data-testid="tab-reports"
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              Reports
            </Button>
            <Button
              variant={activeTab === "usage" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => onTabChange("usage")}
              data-testid="tab-usage"
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
              Usage
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">Scenarios:</span>
              <Badge variant="secondary" data-testid="count-scenarios">
                {scenarioCount}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">Reports:</span>
              <Badge variant="secondary" data-testid="count-reports">
                {reportCount}
              </Badge>
            </div>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            data-testid="button-theme-toggle"
            aria-label="Toggle theme"
          >
            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}