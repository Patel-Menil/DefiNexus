import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Portfolio from "./pages/Portfolio";
import Yield from "./pages/Yield";
import Lending from "./pages/Lending";
import Borrow from "./pages/Borrow";
import Risk from "./pages/Risk";
import AICenter from "./pages/AICenter";
import Activity from "./pages/Activity";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/yield" element={<Yield />} />
        <Route path="/lending" element={<Lending />} />
        <Route path="/borrow" element={<Borrow />} />
        <Route path="/risk" element={<Risk />} />
        <Route path="/ai" element={<AICenter />} />
        <Route path="/activity" element={<Activity />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
