import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useLenis } from "@/hooks/useLenis";
import { onIdle } from "@/lib/schedule";
import { HomePage } from "@/pages/HomePage";

const BlogsPage = lazy(() =>
  import("@/pages/BlogsPage").then((m) => ({ default: m.BlogsPage })),
);
const InteractiveDotGrid = lazy(() =>
  import("@/components/InteractiveDotGrid").then((m) => ({
    default: m.InteractiveDotGrid,
  })),
);

function IdleDotGrid() {
  const [ready, setReady] = useState(false);

  useEffect(() => onIdle(() => setReady(true), 1200), []);

  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <InteractiveDotGrid />
    </Suspense>
  );
}

function AppShell() {
  useLenis();

  return (
    <div className="app-shell">
      <IdleDotGrid />
      <Navbar />
      <main className="app-shell__main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/blogs"
            element={
              <Suspense fallback={<div className="page-slice" style={{ minHeight: "60vh" }} />}>
                <BlogsPage />
              </Suspense>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
