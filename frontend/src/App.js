import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import MoodEntry from "./components/MoodEntry";
import CalendarView from "./components/CalendarView";
import GraphView from "./components/GraphView";
import { Toaster } from "./components/ui/toaster";

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<MoodEntry />} />
            <Route path="/calendar" element={<CalendarView />} />
            <Route path="/graphs" element={<GraphView />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;