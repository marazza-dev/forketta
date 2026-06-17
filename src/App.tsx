import { Header } from "./components/Header";
import { useUrlSync } from "./features/form/urlSync";
import { AppRoutes } from "./routes";

export function App() {
  useUrlSync();
  return (
    <>
      <Header />
      <main>
        <AppRoutes />
      </main>
    </>
  );
}
