import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import * as XLSX from 'xlsx';
import { SalesRecord } from '../types/sales';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (records: Omit<SalesRecord, 'id' | 'updated_at'>[]) => void;
}

const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ isOpen, onClose, onUpload }) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
    } else {
      setFile(null);
      setFileName('');
    }
  };

  const handleUpload = () => {
    if (!file) {
      setError('ファイルを選択してください。');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { raw: false, dateNF: 'yyyy-mm-dd' });

        const parsedRecords: Omit<SalesRecord, 'id' | 'updated_at'>[] = json.map((row) => ({
          date: typeof row.日付 === 'number' ? new Date(1899, 11, 30 + row.日付).toISOString().split('T')[0] : (row.日付 || row.date), // Excel serial date to YYYY-MM-DD
          salesperson: row.担当者 || row.salesperson,
          sales_amount: !isNaN(parseInt(row.売上実績)) ? parseInt(row.売上実績) : 0,
          visit_count: !isNaN(parseInt(row.訪問実績)) ? parseInt(row.訪問実績) : 0,
          planned_sales: !isNaN(parseInt(row.予定売上)) ? parseInt(row.予定売上) : 0,
          planned_visits: !isNaN(parseInt(row.予定訪問)) ? parseInt(row.予定訪問) : 0,
        }));

        onUpload(parsedRecords);
        onClose();
      } catch (err) {
        console.error('Error parsing Excel file:', err);
        setError('ファイルの読み込みまたは解析中にエラーが発生しました。ファイル形式を確認してください。');
      }
    };
    reader.readAsBinaryString(file);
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
        <h2 className="text-xl font-bold mb-4">一括アップロード</h2>
        <div className="mb-4">
          <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
            Excelファイルを選択してください
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".xlsx, .xls"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          {fileName && <p className="mt-2 text-sm text-gray-500">選択中のファイル: {fileName}</p>}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
        <div className="flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
          >
            キャンセル
          </button>
          <button
            type="button"
            onClick={handleUpload}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            アップロード
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkUploadModal;
