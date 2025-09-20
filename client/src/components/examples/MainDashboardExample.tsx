import { MainDashboard } from "../MainDashboard";
import { ThemeProvider } from "../ThemeProvider";

export default function MainDashboardExample() {
  return (
    <ThemeProvider>
      <MainDashboard />
    </ThemeProvider>
  );
}