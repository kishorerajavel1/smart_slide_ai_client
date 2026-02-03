import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import "./App.css"
import { AppLayout } from "@/components/layout/app-layout"
import { HomePage } from "@/pages/home-page"
import { HistoryPage } from "@/pages/history-page"
import { Provider as ReduxProvider } from 'react-redux';
import store from './toolkit/store';

function App() {
  return (
    <ReduxProvider store={store}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ReduxProvider>
  )
}

export default App
