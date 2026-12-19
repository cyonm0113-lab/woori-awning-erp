import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geopbsueyhtwyjjvybou.supabase.co';
const supabaseAnonKey = 'sb_publishable_tgJOFMEGjYG8uzSbiJ6ntw_0uSndAQk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [fabricType, setFabricType] = useState('두현 Sunbow');
  const [driveMode, setDriveMode] = useState('수동');
  const [widthCm, setWidthCm] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState('견적');

  async function loadOrders() {
    setLoading(true);
    setErrorMsg('');
    const { data, error } = await supabase
      .from('awning_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleAddOrder(e) {
    e.preventDefault();
    if (!customerName.trim()) return;

    const { error } = await supabase.from('awning_orders').insert([
      {
        customer_name: customerName.trim(),
        fabric_type: fabricType,
        drive_mode: driveMode,
        width_cm: widthCm ? Number(widthCm) : null,
        amount: amount ? Number(amount) : 0,
        status,
      },
    ]);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setCustomerName('');
    setWidthCm('');
    setAmount('');
    loadOrders();
  }

  return (
    <main style={{ padding: '24px', fontFamily: 'sans-serif', maxWidth: '900px', margin: '0 auto' }}>
      <h1>우리어닝 통합관리 ERP</h1>
      <p style={{ color: '#555' }}>견적 · 수주 · 시공 기초 관리 화면</p>

      {errorMsg && (
        <div style={{ padding: '12px', background: '#fee2e2', color: '#991b1b', marginBottom: '16px', borderRadius: '6px' }}>
          오류: {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleAddOrder}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '10px',
          padding: '16px',
          border: '1px solid #ddd',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
      >
        <input
          type="text"
          placeholder="고객명/상호 *"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
          style={{ padding: '8px' }}
        />
        <select value={fabricType} onChange={(e) => setFabricType(e.target.value)} style={{ padding: '8px' }}>
          <option value="두현 Sunbow">두현 Sunbow</option>
          <option value="스페인 Docrill">스페인 Docrill</option>
        </select>
        <select value={driveMode} onChange={(e) => setDriveMode(e.target.value)} style={{ padding: '8px' }}>
          <option value="수동">수동</option>
          <option value="자동">자동</option>
        </select>
        <input
          type="number"
          placeholder="가로 폭(cm)"
          value={widthCm}
          onChange={(e) => setWidthCm(e.target.value)}
          style={{ padding: '8px' }}
        />
        <input
          type="number"
          placeholder="금액(원)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          style={{ padding: '8px' }}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: '8px' }}>
          <option value="견적">견적</option>
          <option value="실측">실측</option>
          <option value="수주">수주</option>
          <option value="시공완료">시공완료</option>
        </select>
        <button type="submit" style={{ padding: '8px 14px', cursor: 'pointer', fontWeight: 'bold' }}>
          등록하기
        </button>
      </form>

      <h2>등록된 내역 ({orders.length}건)</h2>
      {loading ? (
        <p>불러오는 중...</p>
      ) : (
        <table border="1" cellPadding="8" cellSpacing="0" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>고객/상호</th>
              <th>원단</th>
              <th>구동</th>
              <th>폭(cm)</th>
              <th>금액(원)</th>
              <th>상태</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((row) => (
              <tr key={row.id}>
                <td>{row.customer_name}</td>
                <td>{row.fabric_type}</td>
                <td>{row.drive_mode}</td>
                <td>{row.width_cm ?? '-'}</td>
                <td>{Number(row.amount || 0).toLocaleString()}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
