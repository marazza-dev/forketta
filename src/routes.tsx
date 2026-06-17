import { Navigate, Route, Routes } from "react-router-dom";

import { Step1Area } from "./features/form/Step1Area";
import { Step2Ingredient } from "./features/form/Step2Ingredient";
import { RecommendationPage } from "./features/recommendation/RecommendationPage";
import { HistoryPage } from "./features/history/HistoryPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/step/1" replace />} />
      <Route path="/step/1" element={<Step1Area />} />
      <Route path="/step/2" element={<Step2Ingredient />} />
      <Route path="/result" element={<RecommendationPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="*" element={<Navigate to="/step/1" replace />} />
    </Routes>
  );
}
