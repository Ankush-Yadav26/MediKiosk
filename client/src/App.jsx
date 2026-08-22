import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConsultationProvider } from './context/ConsultationContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DoctorLayout from './layouts/DoctorLayout';

// Patient Pages
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import IdentificationPage from './pages/IdentificationPage';
import ConsentPage from './pages/ConsentPage';
import ComplaintPage from './pages/ComplaintPage';
import HistoryPage from './pages/HistoryPage';
import DocumentUploadPage from './pages/DocumentUploadPage';
import ReviewPage from './pages/ReviewPage';
import DonePage from './pages/DonePage';
import PatientDashboard from './pages/PatientDashboard';

// Doctor Pages
import DoctorDashboard from './pages/DoctorDashboard';
import PatientDetailPage from './pages/PatientDetailPage';

// Demo
import DemoPage from './pages/DemoPage';

function App() {
  return (
    <ConsultationProvider>
      <Router>
        <Routes>
          {/* Patient Flow */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/dashboard" element={<PatientDashboard />} />
            <Route path="/identification" element={<IdentificationPage />} />
            <Route path="/consent" element={<ConsentPage />} />
            <Route path="/complaint" element={<ComplaintPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/documents" element={<DocumentUploadPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/done" element={<DonePage />} />
            <Route path="/demo" element={<DemoPage />} />
          </Route>

          {/* Doctor Flow */}
          <Route path="/doctor" element={<DoctorLayout />}>
            <Route index element={<DoctorDashboard />} />
            <Route path="patient/:id" element={<PatientDetailPage />} />
          </Route>
        </Routes>
      </Router>
    </ConsultationProvider>
  );
}

export default App;
