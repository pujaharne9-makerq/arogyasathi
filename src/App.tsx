/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { Layout } from './components/Layout.tsx';
import { WelcomeAuthPage } from './pages/WelcomeAuthPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { HealthDiseasesPage } from './pages/HealthDiseasesPage.tsx';
import { SchemesPage } from './pages/SchemesPage.tsx';
import { FacilitiesPage } from './pages/FacilitiesPage.tsx';
import { EmergencyPage } from './pages/EmergencyPage.tsx';
import { AiAssistantPage } from './pages/AiAssistantPage.tsx';
import { ArticlesAwarenessPage } from './pages/ArticlesAwarenessPage.tsx';
import { ContactFeedbackPage } from './pages/ContactFeedbackPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import {
  DailyTipsPage,
  HealthQuizPage,
  NutritionPage,
  PeriodHealthPage,
  PeriodTrackerPage,
  PregnancyPage,
} from './pages/FamilyHealthModules.tsx';

function WithLayout({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomeAuthPage />} />
          <Route path="/home" element={<WithLayout><HomePage /></WithLayout>} />
          <Route path="/health" element={<WithLayout><HealthDiseasesPage /></WithLayout>} />
          <Route path="/schemes" element={<WithLayout><SchemesPage /></WithLayout>} />
          <Route path="/facilities" element={<WithLayout><FacilitiesPage /></WithLayout>} />
          <Route path="/emergency" element={<WithLayout><EmergencyPage /></WithLayout>} />
          <Route path="/ai" element={<WithLayout><AiAssistantPage /></WithLayout>} />
          <Route path="/articles" element={<WithLayout><ArticlesAwarenessPage /></WithLayout>} />
          <Route path="/contact" element={<WithLayout><ContactFeedbackPage /></WithLayout>} />
          <Route path="/profile" element={<WithLayout><ProfilePage /></WithLayout>} />
          <Route path="/admin" element={<WithLayout><AdminDashboardPage /></WithLayout>} />
          <Route path="/nutrition" element={<WithLayout><NutritionPage /></WithLayout>} />
          <Route path="/pregnancy" element={<WithLayout><PregnancyPage /></WithLayout>} />
          <Route path="/periods" element={<WithLayout><PeriodHealthPage /></WithLayout>} />
          <Route path="/period-tracker" element={<WithLayout><PeriodTrackerPage /></WithLayout>} />
          <Route path="/quizzes" element={<WithLayout><HealthQuizPage /></WithLayout>} />
          <Route path="/tips" element={<WithLayout><DailyTipsPage /></WithLayout>} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
