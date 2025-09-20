import { UsageDashboard } from "../UsageDashboard";
import type { Usage } from "@shared/schema";

export default function UsageDashboardExample() {
  // todo: remove mock functionality
  const mockUsage: Usage = {
    id: "demo-user",
    userId: "demo",
    scenarioCount: 15,
    reportCount: 7,
    totalBilled: "12.50",
    lastUsed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      <UsageDashboard
        usage={mockUsage}
        onUpgrade={() => console.log("Upgrade plan clicked")}
        onViewBilling={() => console.log("View billing clicked")}
      />
    </div>
  );
}