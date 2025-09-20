import { Header } from "../Header";
import { ThemeProvider } from "../ThemeProvider";

export default function HeaderExample() {
  return (
    <ThemeProvider>
      <Header
        scenarioCount={12}
        reportCount={8}
        activeTab="dashboard"
        onTabChange={(tab) => console.log("Tab changed:", tab)}
      />
    </ThemeProvider>
  );
}