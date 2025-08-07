import React, { useState } from 'react';
import { SalesRecord } from '../types/sales';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface NewSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: Omit<SalesRecord, 'id' | 'updated_at'>) => void;
}

const NewSaleModal: React.FC<NewSaleModalProps> = ({ isOpen, onClose, onSave }) => {
  const [salesperson, setSalesperson] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [sales_amount, setSalesAmount] = useState(0);
  const [visit_count, setVisitCount] = useState(0);
  const [planned_sales, setPlannedSales] = useState(0);
  const [planned_visits, setPlannedVisits] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      date,
      salesperson,
      sales_amount: Number(sales_amount),
      visit_count: Number(visit_count),
      planned_sales: Number(planned_sales),
      planned_visits: Number(planned_visits),
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
        >
          <XMarkIcon className="h-6 w-6" />
        </button>
        <h2 className="text-xl font-bold mb-4">新規日報登録</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                日付
              </label>
              <input
                type="date"
                id="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="salesperson" className="block text-sm font-medium text-gray-700">
                担当者名
              </label>
              <input
                type="text"
                id="salesperson"
                value={salesperson}
                onChange={(e) => setSalesperson(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="山田 太郎"
                required
              />
            </div>
            <div>
              <label htmlFor="sales_amount" className="block text-sm font-medium text-gray-700">
                売上実績 (千円)
              </label>
              <input
                type="number"
                id="sales_amount"
                value={sales_amount}
                onChange={(e) => setSalesAmount(Number(e.target.value))}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="visit_count" className="block text-sm font-medium text-gray-700">
                訪問件数
              </label>
              <input
                type="number"
                id="visit_count"
                value={visit_count}
                onChange={(e) => setVisitCount(Number(e.target.value))}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="planned_sales" className="block text-sm font-medium text-gray-700">
                売上目標 (千円)
              </label>
              <input
                type="number"
                id="planned_sales"
                value={planned_sales}
                onChange={(e) => setPlannedSales(Number(e.target.value))}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
            <div>
              <label htmlFor="planned_visits" className="block text-sm font-medium text-gray-700">
                訪問目標
              </label>
              <input
                type="number"
                id="planned_visits"
                value={planned_visits}
                onChange={(e) => setPlannedVisits(Number(e.target.value))}
                className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                required
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewSaleModal;
