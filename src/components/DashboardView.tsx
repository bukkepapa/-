
import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, orderBy, limit, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { db } from '../firebase';
import { SalesRecord } from '../types/sales';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const DashboardView = () => {
  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'sales_records'), orderBy('date', 'desc'), limit(100));

    const unsubscribe = onSnapshot(q,
      (querySnapshot) => {
        const records: SalesRecord[] = [];
        querySnapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
          const data = doc.data();
          records.push({
            id: doc.id,
            date: data.date,
            salesperson: data.salesperson,
            sales_amount: data.sales_amount,
            visit_count: data.visit_count,
            planned_sales: data.planned_sales,
            planned_visits: data.planned_visits,
            updated_at: data.updated_at && typeof data.updated_at.toMillis === 'function' ? data.updated_at.toMillis() : (typeof data.updated_at === 'number' ? data.updated_at : Date.now()),
          });
        });
        setSalesRecords(records);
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

  // KPIデータの計算
  const totalSales = salesRecords.reduce((sum, record) => sum + record.sales_amount, 0);
  const totalVisits = salesRecords.reduce((sum, record) => sum + record.visit_count, 0);
  const averageSalesPerVisit = totalVisits > 0 ? totalSales / totalVisits : 0;
  const uniqueSalespersons = new Set(salesRecords.map(record => record.salesperson)).size;

  // 売上トレンドチャートデータの準備
  const salesTrendData = salesRecords.reduce((acc, record) => {
    const existing = acc.find(item => item.date === record.date);
    if (existing) {
      existing.sales_amount += record.sales_amount;
    } else {
      acc.push({ date: record.date, sales_amount: record.sales_amount });
    }
    return acc;
  }, [] as { date: string | Date; sales_amount: number }[]).sort((a, b) => {
    let dateA: string;
    let dateB: string;

    if (a.date instanceof Date) {
      dateA = a.date.toISOString();
    } else if (typeof a.date === 'string') {
      dateA = a.date;
    } else {
      return 0; // 想定外の型の場合、ソート順を変えない
    }

    if (b.date instanceof Date) {
      dateB = b.date.toISOString();
    } else if (typeof b.date === 'string') {
      dateB = b.date;
    } else {
      return 0; // 想定外の型の場合、ソート順を変えない
    }

    return dateA.localeCompare(dateB);
  });

  // 個人別実績チャートデータの準備
  const salespersonPerformanceData = salesRecords.reduce((acc, record) => {
    const existing = acc.find(item => item.name === record.salesperson);
    if (existing) {
      existing.sales_amount += record.sales_amount;
      existing.visit_count += record.visit_count;
    } else {
      acc.push({ name: record.salesperson, sales_amount: record.sales_amount, visit_count: record.visit_count });
    }
    return acc;
  }, [] as { name: string; sales_amount: number; visit_count: number }[]).sort((a, b) => b.sales_amount - a.sales_amount);

  if (loading) {
    return <div className="p-4 bg-white rounded-lg shadow text-center">データを読み込み中...</div>;
  }

  if (error) {
    return <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow text-center">{error}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">ダッシュボード</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">総売上</h3>
          <p className="text-2xl font-bold text-blue-600">{totalSales.toLocaleString()} 千円</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">総訪問件数</h3>
          <p className="text-2xl font-bold text-green-600">{totalVisits.toLocaleString()} 件</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">訪問あたり平均売上</h3>
          <p className="text-2xl font-bold text-purple-600">{averageSalesPerVisit.toLocaleString(undefined, { maximumFractionDigits: 2 })} 千円</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-700">担当者数</h3>
          <p className="text-2xl font-bold text-orange-600">{uniqueSalespersons} 人</p>
        </div>
      </div>

      <div className="mt-6 bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">売上トレンド</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={salesTrendData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="sales_amount" stroke="#8884d8" name="売上実績" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">個人別実績</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={salespersonPerformanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="sales_amount" fill="#82ca9d" name="売上実績" />
            <Bar dataKey="visit_count" fill="#8884d8" name="訪問件数" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-6 bg-white p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">最新の実績詳細</h3>
        {salesRecords.length === 0 ? (
          <p className="text-gray-600">まだ売上データがありません。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">日付</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">担当者</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上実績 (千円)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問件数</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上目標 (千円)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問目標</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">更新日時</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {salesRecords.slice(0, 5).map((record) => (
                  <tr key={record.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.salesperson}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.sales_amount.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.visit_count.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planned_sales.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planned_visits.toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(record.updated_at), 'yyyy/MM/dd HH:mm')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardView;
