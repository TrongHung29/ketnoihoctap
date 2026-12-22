import React from 'react';
import { AuthModal } from './components/AuthModal';
import { ExternalLinkModal } from './components/ExternalLinkModal';
import { Navbar } from './components/Navbar';
import { PreviewModal } from './components/PreviewModal';
import { QuickPostModal } from './components/QuickPostModal';
import { ReportModal } from './components/ReportModal';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminPage } from './pages/AdminPage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { SubjectDetailPage } from './pages/SubjectDetailPage';
import { SubjectsPage } from './pages/SubjectsPage';

const AppContent: React.FC = () => {
  const { page } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 pb-20 md:pb-10">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-5 sm:py-6">
        {page.name === 'home' && <HomePage />}
        {page.name === 'subjects' && <SubjectsPage />}
        {page.name === 'subject-detail' && (
          <SubjectDetailPage subjectId={page.subjectId} initialTab={page.tab} />
        )}
        {page.name === 'room-detail' && <DetailPage mode="room" targetId={page.roomId} />}
        {page.name === 'resource-detail' && (
          <DetailPage mode="resource" targetId={page.resourceId} />
        )}
        {page.name === 'profile' && <ProfilePage />}
        {page.name === 'admin' && <AdminPage />}
      </main>

      <AuthModal />
      <QuickPostModal />
      <ReportModal />
      <PreviewModal />
      <ExternalLinkModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
