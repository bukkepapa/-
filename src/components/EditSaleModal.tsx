import React, { useState, useEffect } from 'react';
import { SalesRecord } from '../types/sales';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface EditSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: SalesRecord | null;
  onSave: (record: SalesRecord) => void;
}

const EditSaleModal: React.FC<EditSaleModalProps> = ({ isOpen, onClose, record, onSave }) => {
  const [formData, setFormData] = useState<Omit<SalesRecord, 'id' | 'updated_at'>>({
    date: '',
    salesperson: '',
    sales_amount: 0,
    visit_count: 0,
    planned_sales: 0,
    planned_visits: 0,
  });

  useEffect(() => {
    if (record) {
      setFormData({
        date: record.date,
        salesperson: record.salesperson,
        sales_amount: record.sales_amount,
        visit_count: record.visit_count,
        planned_sales: record.planned_sales,
        planned_visits: record.planned_visits,
      });
    }
  }, [record]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: id === 'sales_amount' || id === 'visit_count' || id === 'planned_sales' || id === 'planned_visits'
        ? Number(value)
        : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (record) {
      onSave({
        ...record,
        ...formData,
      });
    }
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
        <h2 className="text-xl font-bold mb-4">日報編集</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                日付
              </label>
              <input
                type="date"
                id="date"
                value={formData.date}
                onChange={handleChange}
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
                value={formData.salesperson}
                onChange={handleChange}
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
                value={formData.sales_amount}
                onChange={handleChange}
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
                value={formData.visit_count}
                onChange={handleChange}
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
                value={formData.planned_sales}
                onChange={handleChange}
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
                value={formData.planned_visits}
                onChange={handleChange}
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

export default EditSaleModal;
