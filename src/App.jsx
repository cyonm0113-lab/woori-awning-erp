import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geopbsueyhtwyjjvybou.supabase.co';
const supabaseAnonKey = 'sb_publishable_tgJOFMEGjYG8uzSbiJ6ntw_0uSndAQk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const STATUS_STYLE = {
  견적: { bg: 'rgba(148, 163, 184, 0.16)', color: '#cbd5e1', border: 'rgba(148, 163, 184, 0.35)' },
  실측: { bg: 'rgba(245, 158, 11, 0.16)', color: '#fbbf24', border: 'rgba(245, 158, 11, 0.4)' },
  수주: { bg: 'rgba(59, 130, 246, 0.18)', color: '#60a5fa', border: 'rgba(59, 130, 246, 0.45)' },
  시공완료: { bg: 'rgba(34, 197, 94, 0.16)', color: '#4ade80', border: 'rgba(34, 197, 94, 0.4)' },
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
  const contractedCount = orders.filter(
    (item) => item.status === '수주' || item.status === '시공완료'
  ).length;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {/* 상단 헤더 */}
        <header style={styles.header}>
          <div>
            <div style={styles.badge}>WOORI AWNING ERP · DARK</div>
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
            <strong style={styles.statValueAccent}>{contractedCount}건</strong>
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
          ) : (
            <div style={styles.tableWrap}>
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>고객 / 상호</th>
                    <th style={styles.th}>원단</th>
                    <th style={styles.th}>구동</th>
                    <th style={styles.thRight}>폭 (cm)</th>
                    <th style={styles.thRight}>금액 (원)</th>
                    <th style={styles.thCenter}>상태</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((row) => {
                    const st = STATUS_STYLE[row.status] || STATUS_STYLE.견적;
                    return (
                      <tr key={row.id} style={styles.tr}>
                        <td style={styles.tdStrong}>{row.customer_name}</td>
                        <td style={styles.td}>{row.fabric_type}</td>
                        <td style={styles.td}>{row.drive_mode}</td>
                        <td style={styles.tdRight}>
                          {row.width_cm != null ? Number(row.width_cm).toLocaleString() : '-'}
                        </td>
                        <td style={styles.tdRightStrong}>
                          {Number(row.amount || 0).toLocaleString()}
                        </td>
                        <td style={styles.tdCenter}>
                          <span
                            style={{
                              ...styles.statusPill,
                              backgroundColor: st.bg,
                              color: st.color,
                              borderColor: st.border,
                            }}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#0b1120',
    color: '#f1f5f9',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans KR", sans-serif',
    padding: '32px 16px',
  },
  container: {
    maxWidth: '1020px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  badge: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.06em',
    color: '#93c5fd',
    backgroundColor: 'rgba(59, 130, 246, 0.14)',
    border: '1px solid rgba(59, 130, 246, 0.35)',
    padding: '4px 10px',
    borderRadius: '999px',
    marginBottom: '8px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    fontWeight: 800,
    letterSpacing: '-0.02em',
    color: '#f8fafc',
  },
  subtitle: {
    margin: '6px 0 0',
    fontSize: '14px',
    color: '#94a3b8',
  },
  refreshBtn: {
    backgroundColor: '#1e293b',
    color: '#e2e8f0',
    border: '1px solid #334155',
    borderRadius: '10px',
    padding: '10px 14px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '14px',
    marginBottom: '20px',
  },
  statCard: {
    backgroundColor: '#111827',
    border: '1px solid #1f2937',
    borderRadius: '14px',
    padding: '18px 20px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  },
  statLabel: {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: '#94a3b8',
    marginBottom: '6px',
  },
  statValue: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#f8fafc',
  },
  statValueAccent: {
    fontSize: '22px',
    fontWeight: 800,
    color: '#60a5fa',
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
    color: '#fca5a5',
    border: '1px solid rgba(239, 68, 68, 0.35)',
    borderRadius: '12px',
    padding: '12px 16px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: 500,
  },
  card: {
    backgroundColor: '#111827',
    border: '1px solid #1f2937',
    borderRadius: '16px',
    padding: '22px',
    marginBottom: '20px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
  },
  sectionTitle: {
    margin: 0,
    fontSize: '17px',
    fontWeight: 700,
    color: '#f8fafc',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
    gap: '14px',
    marginTop: '16px',
    alignItems: 'end',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#cbd5e1',
  },
  input: {
    height: '40px',
    padding: '0 12px',
    borderRadius: '10px',
    border: '1px solid #334155',
    backgroundColor: '#0b1120',
    color: '#f8fafc',
    fontSize: '14px',
    outline: 'none',
  },
  submitWrap: {
    display: 'flex',
    alignItems: 'flex-end',
  },
  submitBtn: {
    width: '100%',
    height: '40px',
    border: 'none',
    borderRadius: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
  },
  countText: {
    fontSize: '13px',
    fontWeight: 600,
    color: '#94a3b8',
  },
  emptyText: {
    margin: '12px 0',
    fontSize: '14px',
    color: '#94a3b8',
  },
  tableWrap: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    textAlign: 'left',
    padding: '11px 12px',
    fontSize: '12px',
    fontWeight: 700,
    color: '#94a3b8',
    backgroundColor: '#0f172a',
    borderBottom: '1px solid #1f2937',
    whiteSpace: 'nowrap',
  },
  thRight: {
    textAlign: 'right',
    padding: '11px 12px',
    fontSize: '12px',
    fontWeight: 700,
    color: '#94a3b8',
    backgroundColor: '#0f172a',
    borderBottom: '1px solid #1f2937',
    whiteSpace: 'nowrap',
  },
  thCenter: {
    textAlign: 'center',
    padding: '11px 12px',
    fontSize: '12px',
    fontWeight: 700,
    color: '#94a3b8',
    backgroundColor: '#0f172a',
    borderBottom: '1px solid #1f2937',
    whiteSpace: 'nowrap',
  },
  tr: {
    borderBottom: '1px solid #1e293b',
  },
  td: {
    padding: '12px',
    color: '#cbd5e1',
    whiteSpace: 'nowrap',
  },
  tdStrong: {
    padding: '12px',
    fontWeight: 700,
    color: '#f8fafc',
    whiteSpace: 'nowrap',
  },
  tdRight: {
    padding: '12px',
    textAlign: 'right',
    color: '#cbd5e1',
    whiteSpace: 'nowrap',
  },
  tdRightStrong: {
    padding: '12px',
    textAlign: 'right',
    fontWeight: 700,
    color: '#f8fafc',
    whiteSpace: 'nowrap',
  },
  tdCenter: {
    padding: '12px',
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
  statusPill: {
    display: 'inline-block',
    padding: '4px 10px',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 700,
    border: '1px solid',
  },
};
