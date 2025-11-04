import OnboardingForm from "./Components/Onboardingform";
import AnalyticsDashboard from "./Components/AnalyticsDashboard";

export default function App() {
  return (
    <main className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      <OnboardingForm />
      <AnalyticsDashboard />
    </main>
  );
}