import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import AppDispatcher from "@/pages/AppDispatcher";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Auth pages
import LoginScreen from "./pages/auth/LoginScreen";
import RegisterScreen from "./pages/auth/RegisterScreen";

// Dashboard pages
import Dashboard from "./pages/Dashboard"; // Replaced StudentDashboard
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import TeacherDashboard from "./pages/dashboard/TeacherDashboard";

// Attendance pages
import FaceRecognitionScreen from "./pages/attendance/FaceRecognitionScreen";

// Report pages
import AttendanceReports from "./pages/reports/AttendanceReports";

// Profile pages
import ProfileSettings from "./pages/profile/ProfileSettings";

// Admin pages
import UserManagement from "./pages/admin/UserManagement";
import ClassManagement from "./pages/admin/ClassManagement";
import SchoolSettings from "./pages/admin/SchoolSettings";

// Other pages
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import CreateStudentScreen from "./pages/teacher/CreateStudentScreen";

const App = () => {
  return (
    <ThemeProvider attribute='class' defaultTheme='system' enableSystem>
      <BrowserRouter>
        <AuthProvider>
          <Toaster />
          <Routes>
              {/* Root redirects to login */}
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Auth routes */}
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/register" element={<RegisterScreen />} />
              
              {/* Protected Dashboard route */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/teacher"
                element={
                  <ProtectedRoute requiredRole="teacher">
                    <TeacherDashboard />
                  </ProtectedRoute>
                }
              />
               <Route
                path="/teacher/register-student"
                element={
                  <ProtectedRoute requiredRole="teacher">
                    <CreateStudentScreen />
                  </ProtectedRoute>
                }
              />
              
              {/* Protected Attendance routes */}
              <Route
                path="/attendance/mark"
                element={
                  <ProtectedRoute>
                    <FaceRecognitionScreen />
                  </ProtectedRoute>
                }
              />
              
              {/* Protected Report routes */}
              <Route
                path="/reports"
                element={
                  <ProtectedRoute>
                    <AttendanceReports />
                  </ProtectedRoute>
                }
              />
              
              {/* Protected Profile routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfileSettings />
                  </ProtectedRoute>
                }
              />
              
              {/* Protected Admin routes */}
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/classes"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ClassManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <SchoolSettings />
                  </ProtectedRoute>
                }
              />
              
              {/* Protected Other routes */}
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/help"
                element={
                  <ProtectedRoute>
                    <Help />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/about"
                element={
                  <ProtectedRoute>
                    <About />
                  </ProtectedRoute>
                }
              />
              
              {/* Catch all */}
              <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
