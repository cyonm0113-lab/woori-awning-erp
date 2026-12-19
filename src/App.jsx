import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://geopbsueyhtwyjjvybou.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_tgJOFMEGjYG8uzSbiJ6ntw_0uSndAQk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [status, setStatus] = useState('Supabase 연결 확인 중...');

  useEffect(() => {
    async function checkConnection() {
      if (!supabaseUrl.startsWith('https://')) {
        setStatus('Supabase URL 설정을 확인해 주세요.');
        return;
      }
      const { error } = await supabase.from('orders').select('*').limit(1);
      if (error) {
        setStatus(`연결 완료 (테이블 확인 필요: ${error.message})`);
      } else {
        setStatus('우리어닝 ERP 및 Supabase 연결 정상');
      }
    }
    checkConnection();
  }, []);

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: '640px' }}>
      <h1>우리어닝 ERP</h1>
      <p>상태: {status}</p>
    </main>
  );
}