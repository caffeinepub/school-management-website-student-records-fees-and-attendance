import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/userProfile';
import LoginScreen from './components/auth/LoginScreen';
import ProfileSetupModal from './components/auth/ProfileSetupModal';
import AppShell from './components/layout/AppShell';
import DashboardPage from './pages/dashboard/DashboardPage';
import StudentListPage from './pages/students/StudentListPage';
import StudentDetailPage from './pages/students/StudentDetailPage';
import StudentFormPage from './pages/students/StudentFormPage';
import StudentFeesPage from './pages/fees/StudentFeesPage';
import DailyAttendancePage from './pages/attendance/DailyAttendancePage';
import StudentAttendancePage from './pages/attendance/StudentAttendancePage';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';

function AuthenticatedLayout() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return (
    <>
      <AppShell>
        <Outlet />
      </AppShell>
      {showProfileSetup && <ProfileSetupModal />}
    </>
  );
}

const rootRoute = createRootRoute({
  component: AuthenticatedLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
});

const studentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students',
  component: StudentListPage,
});

const studentDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$studentId',
  component: StudentDetailPage,
});

const studentNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/new',
  component: StudentFormPage,
});

const studentEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$studentId/edit',
  component: StudentFormPage,
});

const studentFeesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$studentId/fees',
  component: StudentFeesPage,
});

const studentAttendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students/$studentId/attendance',
  component: StudentAttendancePage,
});

const dailyAttendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/attendance',
  component: DailyAttendancePage,
});

const routeTree = rootRoute.addChildren([
  dashboardRoute,
  studentsRoute,
  studentDetailRoute,
  studentNewRoute,
  studentEditRoute,
  studentFeesRoute,
  studentAttendanceRoute,
  dailyAttendanceRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <RouterProvider router={router} />
      <Toaster />
    </ThemeProvider>
  );
}
