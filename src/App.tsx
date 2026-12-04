import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AccessGate } from "./components/AccessGate";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Strengths } from "./pages/Strengths";
import { Study } from "./pages/Study";
import { Reading } from "./pages/Reading";
import { Fluency } from "./pages/Fluency";
import { MosaicSummary } from "./pages/MosaicSummary";

export default function App() {
  return (
    <AccessGate>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="strengths" element={<Strengths />} />
            <Route path="study" element={<Study />} />
            <Route path="reading" element={<Reading />} />
            <Route path="fluency" element={<Fluency />} />
            <Route path="mosaic" element={<MosaicSummary />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AccessGate>
  );
}
