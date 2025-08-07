
import React, { useState, useMemo, useEffect } from 'react';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy, QueryDocumentSnapshot, DocumentData, Timestamp, writeBatch, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { SalesRecord } from '../types/sales';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import EditSaleModal from './EditSaleModal';
import { toast } from 'react-hot-toast';

const DataManagementView = () => {
  const [records, setRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SalesRecord | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'sales_records'), orderBy('date', 'desc'));

    const unsubscribe = onSnapshot(q,
      (querySnapshot) => {
        const recordsData = querySnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => {
          const data = doc.data();
          return {
            id: doc.id,
            date: data.date,
            salesperson: data.salesperson,
            sales_amount: data.sales_amount,
            visit_count: data.visit_count,
            planned_sales: data.planned_sales,
            planned_visits: data.planned_visits,
            updated_at: data.updated_at && typeof data.updated_at.toMillis === 'function' ? data.updated_at.toMillis() : (typeof data.updated_at === 'number' ? data.updated_at : Date.now()),
          };
        });
        setRecords(recordsData);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching sales records: ", err);
        setError("データの取得中にエラーが発生しました。");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleEdit = (record: SalesRecord) => {
    setEditingRecord(record);
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (updatedRecord: SalesRecord) => {
    try {
      const recordRef = doc(db, 'sales_records', updatedRecord.id);
      await updateDoc(recordRef, {
        ...updatedRecord,
        updated_at: Timestamp.now(),
      });
      toast.success('日報を更新しました！');
      setIsEditModalOpen(false);
      setEditingRecord(null);
    } catch (e) {
      console.error('Error updating document: ', e);
      toast.error('更新に失敗しました。');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('この日報を削除してもよろしいですか？')) {
      try {
        await deleteDoc(doc(db, 'sales_records', id));
        toast.success('日報を削除しました！');
      } catch (e) {
        console.error('Error deleting document: ', e);
        toast.error('削除に失敗しました。');
      }
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm('本当にすべてのデータを削除してもよろしいですか？この操作は元に戻せません。')) {
      try {
        const salesRecordsRef = collection(db, 'sales_records');
        const q = query(salesRecordsRef);
        const querySnapshot = await getDocs(q); // getDocsをインポートする必要がある

        if (querySnapshot.empty) {
          toast('削除するデータがありません。');
          return;
        }

        const batch = writeBatch(db);
        querySnapshot.forEach((document) => {
          batch.delete(document.ref);
        });

        await batch.commit();
        toast.success('すべてのデータを削除しました！');
      } catch (e) {
        console.error('Error deleting all documents: ', e);
        toast.error('全データの削除に失敗しました。');
      }
    }
  };

  const filteredRecords = useMemo(() => {
    return records.filter(record =>
      record.salesperson.toLowerCase().includes(filter.toLowerCase())
    );
  }, [records, filter]);

  if (loading) {
    return <div className="text-center p-8">読み込み中...</div>;
  }

  if (error) {
    return <div className="text-center p-8 text-red-500">{error}</div>;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">データ管理</h2>
        <div className="flex items-center space-x-4">
          <input
            type="text"
            placeholder="担当者で絞り込み..."
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="border p-2 rounded-md"
          />
          <button
            onClick={handleDeleteAll}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            全データ削除
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">日付</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">担当者</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上実績 (千円)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問実績</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上予定 (千円)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問予定</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredRecords.map(record => (
              <tr key={record.id}>
                <td className="px-6 py-4 whitespace-nowrap">{record.date}</td>
                <td className="px-6 py-4 whitespace-nowrap">{record.salesperson}</td>
                <td className="px-6 py-4 whitespace-nowrap">{record.sales_amount.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">{record.visit_count}</td>
                <td className="px-6 py-4 whitespace-nowrap">{record.planned_sales.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap">{record.planned_visits}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    className="text-indigo-600 hover:text-indigo-900 mr-3"
                    onClick={() => handleEdit(record)}
                  >
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button
                    className="text-red-600 hover:text-red-900"
                    onClick={() => handleDelete(record.id)}
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <EditSaleModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        record={editingRecord}
        onSave={handleSaveEdit}
      />
    </div>
  );
};

export default DataManagementView;
