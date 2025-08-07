import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import {
  ChartBarIcon,
  CalendarIcon,
  TableCellsIcon,
  ArrowPathIcon,
  ShareIcon,
  PlusIcon,
  PencilSquareIcon,
  ArrowUpTrayIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from './firebase';

import NewSaleModal from './components/NewSaleModal';
import BulkUploadModal from './components/BulkUploadModal';
import { SalesRecord } from './types/sales';
import DataManagementView from './components/DataManagementView';
import DashboardView from './components/DashboardView';
import CalendarView from './components/CalendarView';

type View = 'dashboard' | 'calendar' | 'data';

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isNewSaleModalOpen, setIsNewSaleModalOpen] = useState(false);
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);

  const openNewSaleModal = () => setIsNewSaleModalOpen(true);
  const closeNewSaleModal = () => setIsNewSaleModalOpen(false);

  const openBulkUploadModal = () => setIsBulkUploadModalOpen(true);
  const closeBulkUploadModal = () => setIsBulkUploadModalOpen(false);

  const handleSaveSale = async (record: Omit<SalesRecord, 'id' | 'updated_at'>) => {
    try {
      const docRef = await addDoc(collection(db, 'sales_records'), {
        ...record,
        updated_at: Timestamp.now(),
      });
      console.log('Document written with ID: ', docRef.id);
      toast.success('日報を保存しました！');
      closeNewSaleModal();
    } catch (e) {
      console.error('Error adding document: ', e);
      toast.error('保存に失敗しました。');
    }
  };

  const handleBulkUpload = async (records: Omit<SalesRecord, 'id' | 'updated_at'>[]) => {
    try {
      const batch = [];
      for (const record of records) {
        batch.push(addDoc(collection(db, 'sales_records'), {
          ...record,
          updated_at: Timestamp.now(),
        }));
      }
      await Promise.all(batch);
      toast.success(`${records.length}件の日報を一括保存しました！`);
      closeBulkUploadModal();
    } catch (e) {
      console.error('Error bulk uploading documents: ', e);
      toast.error('一括保存に失敗しました。');
    }
  };

  // Load saved view from local storage on initial render
  useEffect(() => {
    const savedView = localStorage.getItem('sales-tracker-view') as View;
    if (savedView && ['dashboard', 'calendar', 'data'].includes(savedView)) {
      setView(savedView);
    }
  }, []);

  // Save view to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('sales-tracker-view', view);
  }, [view]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('共有リンクをコピーしました！');
  };

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <DashboardView />;
      case 'calendar':
        return <CalendarView />;
      case 'data':
        return <DataManagementView />;
      default:
        return <DashboardView />;
    }
  };

  const NavItem = ({
    targetView,
    icon: Icon,
    label,
  }: {
    targetView: View;
    icon: React.ElementType;
    label: string;
  }) => (
    <button
      onClick={() => setView(targetView)}
      className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        view === targetView
          ? 'bg-blue-500 text-white'
          : 'text-gray-600 hover:bg-gray-200'
      }`}
    >
      <Icon className="h-5 w-5 mr-2" />
      {label}
    </button>
  );

  return (
    <div className="bg-gray-100 min-h-screen font-sans">
      <Toaster position="top-right" />
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-3">
            <h1 className="text-xl font-bold text-gray-800">営業日報トラッカー</h1>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleShare}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                title="共有リンクを作成"
              >
                <ShareIcon className="h-6 w-6 text-gray-600" />
              </button>
              <button
                onClick={() => toast.success('データを更新しました！')}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
                title="データ更新"
              >
                <ArrowPathIcon className="h-6 w-6 text-gray-600" />
              </button>
            </div>
          </div>
          <nav className="flex space-x-2 border-b">
            <NavItem targetView="dashboard" icon={ChartBarIcon} label="ダッシュボード" />
            <NavItem targetView="calendar" icon={CalendarIcon} label="カレンダー" />
            <NavItem targetView="data" icon={TableCellsIcon} label="データ管理" />
          </nav>
        </div>
      </header>

      <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 text-center" role="alert">
        <p className="font-bold">注意</p>
        <p className="text-sm">このアプリケーションは公開されています。機密情報の入力は避けてください。</p>
      </div>

      <main className="container mx-auto p-4">{renderView()}</main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <div className="relative">
          {isFabOpen && (
            <div className="flex flex-col items-center space-y-2 mb-2">
              <button
                className="flex items-center bg-white p-3 rounded-full shadow-lg hover:bg-gray-100 transition"
                title="一括アップロード"
                onClick={openBulkUploadModal}
              >
                <ArrowUpTrayIcon className="h-6 w-6 text-gray-700" />
              </button>
              <button
                className="flex items-center bg-white p-3 rounded-full shadow-lg hover:bg-gray-100 transition"
                title="新規登録"
                onClick={openNewSaleModal}
              >
                <PencilSquareIcon className="h-6 w-6 text-gray-700" />
              </button>
            </div>
          )}
          <button
            onClick={() => setIsFabOpen(!isFabOpen)}
            className="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-transform transform hover:scale-105"
          >
            {isFabOpen ? <XMarkIcon className="h-7 w-7" /> : <PlusIcon className="h-7 w-7" />}
          </button>
        </div>
      </div>
      <NewSaleModal isOpen={isNewSaleModalOpen} onClose={closeNewSaleModal} onSave={handleSaveSale} />
      <BulkUploadModal isOpen={isBulkUploadModalOpen} onClose={closeBulkUploadModal} onUpload={handleBulkUpload} />
    </div>
  );
}

export default App;

