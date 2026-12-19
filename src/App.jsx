import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geopbsueyhtwyjjvybou.supabase.co';
const supabaseAnonKey = 'sb_publishable_tgJOFMEGjYG8uzSbiJ6ntw_0uSndAQk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const STATUS_STYLE = {
  견적: { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1' },
  실측: { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
  수주: { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
  시공완료: { bg: '#dcfce7', color: '#166534', border: '#86efac' },
};

export default function App() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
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

    setSubmitting(true);
    setErrorMsg('');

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

    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
      return;
    }

    setCustomerName('');
    setWidthCm('');
    setAmount('');
    loadOrders();
  }

  const totalAmount = orders.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const contractedCount = orders.filter((item) => item.status === '수주' || item.status === '시공완료').length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* 상단 헤더 */}
        <header style={styles.header}>
          <div>
            <div style={styles.badge}>WOORI AWNING ERP</div>
            <h1 style={styles.title}>우리어닝 통합관리</h1>
            <p style={styles.subtitle}>견적 · 실측 · 수주 · 시공 현황을 한눈에 관리합니다</p>
          </div>
          <button type="button" onClick={loadOrders} style={styles.refreshBtn}>
            새로고침
          </button>
        </header>

        {/* 요약 카드 */}
        <section style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>전체 등록 건수</span>
            <strong style={styles.statValue}>{orders.length}건</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>수주 · 시공완료</span>
            <strong style={styles.statValue}>{contractedCount}건</strong>
          </div>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>누적 금액</span>
            <strong style={styles.statValue}>{totalAmount.toLocaleString()}원</strong>
          </div>
        </section>

        {/* 오류 알림 */}
        {errorMsg && <div style={styles.errorBox}>오류: {errorMsg}</div>}

        {/* 입력 카드 */}
        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>새 견적 / 주문 등록</h2>
          <form onSubmit={handleAddOrder} style={styles.formGrid}>
            <div style={styles.field}>
              <label style={styles.label}>고객명 / 상호 *</label>
              <input
                type="text"
                placeholder="예: 진천 카페"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>원단</label>
              <select
                value={fabricType}
                onChange={(e) => setFabricType(e.target.value)}
                style={styles.input}
              >
                <option value="두현 Sunbow">두현 Sunbow</option>
                <option value="스페인 Docrill">스페인 Docrill</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>구동 방식</label>
              <select
                value={driveMode}
                onChange={(e) => setDriveMode(e.target.value)}
                style={styles.input}
              >
                <option value="수동">수동</option>
                <option value="자동">자동</option>
              </select>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>가로 폭 (cm)</label>
              <input
                type="number"
                placeholder="예: 350"
                value={widthCm}
                onChange={(e) => setWidthCm(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>금액 (원)</label>
              <input
                type="number"
                placeholder="예: 1200000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>진행 상태</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                style={styles.input}
              >
                <option value="견적">견적</option>
                <option value="실측">실측</option>
                <option value="수주">수주</option>
                <option value="시공완료">시공완료</option>
              </select>
            </div>

            <div style={styles.submitWrap}>
              <button type="submit" disabled={submitting} style={styles.submitBtn}>
                {submitting ? '저장 중...' : '내역 등록'}
              </button>
            </div>
          </form>
        </section>

        {/* 목록 카드 */}
        <section style={styles.card}>
          <div style={styles.listHeader}>
            <h2 style={styles.sectionTitle}>등록된 내역</h2>
            <span style={styles.countText}>총 {orders.length}건</span>
          </div>

          {loading ? (
            <p style={styles.emptyText}>데이터를 불러오는 중입니다...</p>
          ) : orders.length === 0 ? (
            <p style={styles.emptyText}>아직 등록된 내역이 없습니다. 위에서 첫 내역을 등록해 보세요.</p>
