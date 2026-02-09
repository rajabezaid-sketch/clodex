import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from "./components/ui/sonner";
import { ThemeProvider } from "./context/ThemeContext";
import HomePage from "./pages/HomePage";
import SoftwareListPage from "./pages/SoftwareListPage";
import SoftwareDetailPage from "./pages/SoftwareDetailPage";
import CategoriesPage from "./pages/CategoriesPage";
import RequestPage from "./pages/RequestPage";
import DownloadPage from "./pages/DownloadPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";
import DMCAPage from "./pages/DMCAPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import PageTracker from "./components/PageTracker";
import AppsPage from "./pages/AppsPage";
import AppDetailPage from "./pages/AppDetailPage";

function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <div className="App">
          <BrowserRouter>
            <PageTracker />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/software" element={<SoftwareListPage />} />
              <Route path="/software/:slug" element={<SoftwareDetailPage />} />
              <Route path="/download/:slug" element={<DownloadPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/category/:slug" element={<SoftwareListPage />} />
              <Route path="/top-downloads" element={<SoftwareListPage />} />
              <Route path="/request" element={<RequestPage />} />
              
              {/* Android Apps Routes */}
              <Route path="/apps" element={<AppsPage />} />
              <Route path="/apps/:slug" element={<AppDetailPage />} />
              <Route path="/apps/category/:slug" element={<AppsPage />} />
              
              {/* Information Pages */}
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              
              {/* Legal Pages */}
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/dmca" element={<DMCAPage />} />
              
              {/* Hidden Admin Routes - Secret URL */}
              <Route path="/cp-admin-2024/login" element={<AdminLoginPage />} />
              <Route path="/cp-admin-2024" element={<AdminDashboard />} />
              <Route path="/cp-admin-2024/*" element={<AdminDashboard />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-center" richColors />
        </div>
      </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
