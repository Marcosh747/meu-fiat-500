import React, { useState, useEffect, useMemo } from 'react';
import { 
  VehicleProfile, 
  MaintenanceRecord, 
  FuelLog, 
  VehicleDocument, 
  MaintenancePlanItem 
} from './types';
import { 
  getStoredVehicle, 
  saveVehicle, 
  getStoredHistory, 
  addHistoryRecord, 
  getStoredFuelLogs, 
  addFuelLog, 
  getStoredDocuments, 
  addDocument 
} from './utils/storage';
import { generateInternalNotifications } from './utils/maintenanceEngine';
import { getStoredCalendarSettings } from './utils/googleCalendar';
import { getStoredDriveBackupSettings } from './utils/driveSyncEngine';
import { Header } from './components/Header';
import { BottomNav, NavTab } from './components/BottomNav';
import { Dashboard } from './components/Dashboard';
import { MaintenancePlanView } from './components/MaintenancePlanView';
import { HistoryView } from './components/HistoryView';
import { PartsCatalogView } from './components/PartsCatalogView';
import { FinancialView } from './components/FinancialView';
import { ManualQuickRefView } from './components/ManualQuickRefView';
import { QuickLogModal } from './components/QuickLogModal';
import { VehicleConfigModal } from './components/VehicleConfigModal';
import { NotificationsModal } from './components/NotificationsModal';
import { GoogleCalendarModal } from './components/GoogleCalendarModal';
import { DriveBackupModal } from './components/DriveBackupModal';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('cinquecento_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  });

  const [vehicle, setVehicleState] = useState<VehicleProfile>(getStoredVehicle);
  const [history, setHistoryState] = useState<MaintenanceRecord[]>(getStoredHistory);
  const [fuelLogs, setFuelLogsState] = useState<FuelLog[]>(getStoredFuelLogs);
  const [documents, setDocumentsState] = useState<VehicleDocument[]>(getStoredDocuments);

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');

  // Modals
  const [isQuickLogOpen, setIsQuickLogOpen] = useState(false);
  const [preselectedItem, setPreselectedItem] = useState<MaintenancePlanItem | null>(null);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [isDriveBackupOpen, setIsDriveBackupOpen] = useState(false);

  // Dynamic notifications calculation
  const notifications = useMemo(() => {
    return generateInternalNotifications(vehicle, history, fuelLogs, documents);
  }, [vehicle, history, fuelLogs, documents]);

  const calendarSettings = getStoredCalendarSettings();
  const driveBackupSettings = getStoredDriveBackupSettings();

  const reloadAllLocalData = () => {
    setVehicleState(getStoredVehicle());
    setHistoryState(getStoredHistory());
    setFuelLogsState(getStoredFuelLogs());
    setDocumentsState(getStoredDocuments());
  };

  useEffect(() => {
    localStorage.setItem('cinquecento_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Sync states with localStorage
  const handleSaveVehicle = (updated: VehicleProfile) => {
    setVehicleState(updated);
    saveVehicle(updated);
  };

  const handleUpdateKm = (newKm: number) => {
    const updated = { ...vehicle, currentKm: newKm };
    setVehicleState(updated);
    saveVehicle(updated);
  };

  const handleAddHistoryRecord = (record: MaintenanceRecord) => {
    const updated = addHistoryRecord(record);
    setHistoryState(updated);
  };

  const handleAddFuelLog = (log: FuelLog) => {
    const updated = addFuelLog(log);
    setFuelLogsState(updated);
  };

  const handleAddDocument = (doc: VehicleDocument) => {
    const updated = addDocument(doc);
    setDocumentsState(updated);
  };

  const handleOpenPlanServiceModal = (item: MaintenancePlanItem) => {
    setPreselectedItem(item);
    setIsQuickLogOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 font-sans p-4 sm:p-6 md:p-8 flex flex-col justify-between selection:bg-red-600 selection:text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col">
        {/* Header */}
        <Header 
          vehicle={vehicle} 
          theme={theme}
          unreadNotificationsCount={notifications.length}
          isCalendarSynced={calendarSettings.enabled}
          isDriveBackupEnabled={driveBackupSettings.enabled}
          onToggleTheme={toggleTheme}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenGoogleCalendar={() => setIsCalendarModalOpen(true)}
          onOpenDriveBackup={() => setIsDriveBackupOpen(true)}
          onOpenVehicleConfig={() => setIsConfigOpen(true)}
          onOpenMileageModal={() => setIsQuickLogOpen(true)}
        />

        {/* Tab Content */}
        <main className="flex-grow my-2">
          {activeTab === 'dashboard' && (
            <Dashboard 
              vehicle={vehicle}
              history={history}
              fuelLogs={fuelLogs}
              documents={documents}
              onOpenMileageModal={() => setIsQuickLogOpen(true)}
              onOpenQuickLog={() => { setPreselectedItem(null); setIsQuickLogOpen(true); }}
              onNavigateTab={(tab) => setActiveTab(tab as NavTab)}
            />
          )}

          {activeTab === 'plan' && (
            <MaintenancePlanView 
              vehicle={vehicle}
              history={history}
              onRegisterService={handleOpenPlanServiceModal}
            />
          )}

          {activeTab === 'parts' && (
            <PartsCatalogView />
          )}

          {activeTab === 'financial' && (
            <FinancialView 
              vehicle={vehicle}
              history={history}
              fuelLogs={fuelLogs}
              documents={documents}
              onOpenQuickLog={() => { setPreselectedItem(null); setIsQuickLogOpen(true); }}
            />
          )}

          {activeTab === 'manual' && (
            <ManualQuickRefView />
          )}
        </main>

        {/* Bottom Navigation */}
        <BottomNav 
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenQuickLog={() => { setPreselectedItem(null); setIsQuickLogOpen(true); }}
        />
      </div>

      {/* Quick Activity Modal */}
      <QuickLogModal 
        isOpen={isQuickLogOpen}
        preselectedPlanItem={preselectedItem}
        currentKm={vehicle.currentKm}
        onClose={() => setIsQuickLogOpen(false)}
        onSaveRecord={handleAddHistoryRecord}
        onSaveFuelLog={handleAddFuelLog}
        onSaveDocument={handleAddDocument}
        onUpdateKm={handleUpdateKm}
      />

      {/* Vehicle Config Modal */}
      <VehicleConfigModal 
        isOpen={isConfigOpen}
        vehicle={vehicle}
        onClose={() => setIsConfigOpen(false)}
        onSaveVehicle={handleSaveVehicle}
      />

      {/* Notifications Modal */}
      <NotificationsModal 
        isOpen={isNotificationsOpen}
        notifications={notifications}
        onClose={() => setIsNotificationsOpen(false)}
        onOpenQuickLogWithItem={handleOpenPlanServiceModal}
      />

      {/* Google Calendar Modal */}
      <GoogleCalendarModal 
        isOpen={isCalendarModalOpen}
        vehicle={vehicle}
        history={history}
        fuelLogs={fuelLogs}
        documents={documents}
        onClose={() => setIsCalendarModalOpen(false)}
      />

      {/* Google Drive Backup & Recovery Modal */}
      <DriveBackupModal 
        isOpen={isDriveBackupOpen}
        onClose={() => setIsDriveBackupOpen(false)}
        onDataRestored={reloadAllLocalData}
      />
    </div>
  );
}

