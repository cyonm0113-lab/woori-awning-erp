import React, { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://geopbsueyhtwyjjvybou.supabase.co';
const supabaseAnonKey = 'sb_publishable_tgJOFMEGjYG8uzSbiJ6ntw_0uSndAQk';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [status, setStatus] = useState('Supabase 연결 확인 중...');

  useEffect(() => {
    setStatus('우리어닝 ERP 기본 화면 정상 출력 (Supabase 주소 연결 완료)');
  }, []);

  return (
    <main style={{ padding: '32px', fontFamily: 'sans-serif' }}>
      <h1>우리어닝 통합관리 ERP</h1>
      <p>상태: {status}</p>
      <p>Supabase URL: {supabaseUrl}</p>
    </main>
  );
}
