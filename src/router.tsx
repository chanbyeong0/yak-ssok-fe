import { createBrowserRouter } from "react-router-dom";

import { AppShell } from "@/components/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardPage } from "@/pages/DashboardPage";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OnboardingReminderPage } from "@/pages/OnboardingReminderPage";
import { ReminderEditPage } from "@/pages/ReminderEditPage";
import { ReminderNewPage } from "@/pages/ReminderNewPage";
import { SignupPage } from "@/pages/SignupPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    path: "/onboarding/reminder",
    element: (
      <ProtectedRoute>
        <OnboardingReminderPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "reminders/new", element: <ReminderNewPage /> },
      { path: "reminders/:reminderId/edit", element: <ReminderEditPage /> },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);
