import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import AdminPanel from "./pages/AdminPanel";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorProfile from "./pages/DoctorProfile";
import CitySpecialtyDoctors from "./pages/CitySpecialtyDoctors";
import SpecialtyLanding from "./pages/SpecialtyLanding";
import CityLanding from "./pages/CityLanding";
import Cities from "./pages/Cities";
import Clinics from "./pages/Clinics";
import ClinicProfile from "./pages/ClinicProfile";
import ClinicsBySpecialty from "./pages/ClinicsBySpecialty";
import Specialties from "./pages/Specialties";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/klinike" element={<Clinics />} />
              <Route path="/klinika/:slug" element={<ClinicProfile />} />
              <Route path="/klinike/specijalnost/:specijalnost" element={<ClinicsBySpecialty />} />
              <Route path="/specijalnosti" element={<Specialties />} />
              <Route path="/doktor/:slug" element={<DoctorProfile />} />
              <Route path="/specijalnost/:naziv" element={<SpecialtyLanding />} />
              <Route path="/gradovi" element={<Cities />} />
              <Route path="/grad/:grad" element={<CityLanding />} />
              <Route path="/doktori/:grad/:specijalnost" element={<CitySpecialtyDoctors />} />
              <Route path="/doktori/:grad" element={<CitySpecialtyDoctors />} />
              <Route path="/doktori/specijalnost/:specijalnost" element={<CitySpecialtyDoctors />} />
              
              {/* Protected routes - require authentication */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              
              {/* Doctor-only routes */}
              <Route path="/doctor-dashboard" element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              } />
              
              {/* Admin-only routes */}
              <Route path="/admin" element={
                <ProtectedRoute requiredRole="admin">
                  <AdminPanel />
                </ProtectedRoute>
              } />
              <Route path="/admin/*" element={
                <ProtectedRoute requiredRole="admin">
                  <AdminPanel />
                </ProtectedRoute>
              } />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
