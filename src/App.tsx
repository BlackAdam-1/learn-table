import React, { useState } from 'react';
import { Layout, type NavKey } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { InstitutionPage } from './pages/InstitutionPage';
import {
  DepartmentsPage,
  GroupsPage,
  RoomsPage,
  SemestersPage,
  SubjectsPage,
} from './pages/MasterCrudPages';
import { OfferingsPage } from './pages/OfferingsPage';
import { SchedulerPage } from './pages/SchedulerPage';
import { TeachersPage } from './pages/TeachersPage';
import { TimetablePage } from './pages/TimetablePage';
import { AppProvider } from './store/AppContext';

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<NavKey>('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage onNavigate={setActivePage} />;
      case 'offerings':
        return <OfferingsPage />;
      case 'scheduler':
        return <SchedulerPage onNavigate={setActivePage} />;
      case 'timetable':
        return <TimetablePage />;
      case 'institution':
        return <InstitutionPage />;
      case 'semesters':
        return <SemestersPage />;
      case 'departments':
        return <DepartmentsPage />;
      case 'teachers':
        return <TeachersPage />;
      case 'groups':
        return <GroupsPage />;
      case 'rooms':
        return <RoomsPage />;
      case 'subjects':
        return <SubjectsPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} />;
    }
  };

  return (
    <AppProvider>
      <Layout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </Layout>
    </AppProvider>
  );
};

export default App;
