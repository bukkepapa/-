
import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, orderBy, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { db } from '../firebase';
import { SalesRecord } from '../types/sales';
import { format, isSameDay, parseISO } from 'date-fns';
import Calendar, { CalendarProps } from 'react-calendar'; // CalendarProps をインポート
import 'react-calendar/dist/Calendar.css'; // react-calendarのスタイルをインポート
import holiday_jp from '@holiday-jp/holiday_jp';

const CalendarView: React.FC = () => {
  const [salesRecords, setSalesRecords] = useState<SalesRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date()); // 型を Date | null に変更

  useEffect(() => {
    const q = query(collection(db, 'sales_records'), orderBy('date', 'desc'));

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

  const handleDateChange: CalendarProps['onChange'] = (value) => {
    if (value === null) {
      setSelectedDate(null); // null の場合は null をセット
    } else if (Array.isArray(value)) {
      setSelectedDate(value[0]);
    } else {
      setSelectedDate(value);
    }
  };

  const getTileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const holidays = holiday_jp.between(date, date);
      if (holidays.length > 0) {
        return <p className="holiday-marker text-red-500 text-xs">祝</p>;
      }
    }
    return null;
  };

  const recordsForSelectedDate = salesRecords.filter(record =>
    selectedDate && isSameDay(parseISO(record.date), selectedDate) // selectedDate が null でないことを確認
  );

  if (loading) {
    return <div className="p-4 bg-white rounded-lg shadow text-center">データを読み込み中...</div>;
  }

  if (error) {
    return <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg shadow text-center">{error}</div>;
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">カレンダービュー</h2>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="md:w-1/2 bg-white p-4 rounded-lg shadow">
          <Calendar
            onChange={handleDateChange}
            value={selectedDate}
            locale="ja-JP"
            tileContent={getTileContent}
          />
        </div>
        <div className="md:w-1/2 bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-bold text-gray-800 mb-3">
            {selectedDate ? format(selectedDate, 'yyyy年MM月dd日') : '日付を選択してください'} の日報
          </h3>
          {recordsForSelectedDate.length === 0 ? (
            <p className="text-gray-600">この日の売上データはありません。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">担当者</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上実績 (千円)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問件数</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">売上目標 (千円)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">訪問目標</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recordsForSelectedDate.map((record) => (
                    <tr key={record.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{record.salesperson}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.sales_amount.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.visit_count.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planned_sales.toLocaleString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{record.planned_visits.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
