// 가로폭(mm) 기준 암 개수 및 서포터 규칙
function getAwningSpecByMm(widthMm) {
  if (!Number.isFinite(widthMm) || widthMm <= 0) return null;
  if (widthMm <= 5000) return { arms: 2, supporters: 0, label: '2400~5000mm (2암)' };
  if (widthMm <= 7200) return { arms: 3, supporters: 1, label: '5500~7200mm (3암, 1서포터)' };
  if (widthMm <= 9500) return { arms: 4, supporters: 2, label: '7700~9500mm (4암, 2서포터)' };
  if (widthMm <= 11000) return { arms: 5, supporters: 3, label: '10000~11000mm (5암, 3서포터)' };
  if (widthMm <= 13600) return { arms: 6, supporters: 3, label: '11200~13600mm (6암, 3서포터)' };
  return { arms: 6, supporters: 3, label: '13600mm 초과 (6암 기준 확인)' };
}

// 시공비 공식: 150,000원 + (암 개수 - 2) * 50,000원
function calcInstallCost(arms) {
  if (!arms || arms < 2) return 0;
  return 150000 + (arms - 2) * 50000;
}

function formatWon(num) {
  return `${Number(num || 0).toLocaleString('ko-KR')}원`;
}

function findWidthAndAmountInputs() {
  const inputs = Array.from(document.querySelectorAll('input'));
  let widthInput = null;
  let amountInput = null;

  for (const input of inputs) {
    const labelText = (
      input.closest('label')?.textContent ||
      input.parentElement?.textContent ||
      ''
    ).replace(/\s+/g, ' ');
    const placeholder = input.getAttribute('placeholder') || '';

    if (!widthInput && (labelText.includes('가로 폭') || placeholder.includes('350'))) {
      widthInput = input;
    }
    if (!amountInput && (labelText.includes('금액') || placeholder.includes('1200000'))) {
      amountInput = input;
    }
  }
  return { widthInput, amountInput };
}

function initAwningCalc() {
  const { widthInput, amountInput } = findWidthAndAmountInputs();
  if (!widthInput) return;
  if (document.getElementById('woori-awning-calc-info')) return;

  const infoBox = document.createElement('div');
  infoBox.id = 'woori-awning-calc-info';
  infoBox.style.cssText = [
    'margin-top: 10px',
    'padding: 10px 12px',
    'border-radius: 8px',
    'background: rgba(59, 130, 246, 0.12)',
    'border: 1px solid rgba(96, 165, 250, 0.35)',
    'color: #dbeafe',
    'font-size: 13px',
    'line-height: 1.5'
  ].join(';');
  infoBox.textContent = '가로 폭(cm)을 입력하면 암 개수·서포터·시공비가 자동 계산됩니다.';

  const anchor = amountInput?.closest('div')?.parentElement || widthInput.parentElement;
  anchor.insertAdjacentElement('afterend', infoBox);

  let lastAutoAmount = null;

  function updateCalculation() {
    const rawCm = parseFloat(String(widthInput.value).replace(/,/g, '').trim());
    if (!Number.isFinite(rawCm) || rawCm <= 0) {
      infoBox.textContent = '가로 폭(cm)을 입력하면 암 개수·서포터·시공비가 자동 계산됩니다.';
      return;
    }

    const widthMm = rawCm * 10;
    const spec = getAwningSpecByMm(widthMm);
    const installCost = calcInstallCost(spec.arms);

    const supporterText = spec.supporters > 0 ? `서포터 ${spec.supporters}개` : '서포터 없음';
    infoBox.innerHTML =
      `<strong>자동 계산 (${widthMm.toLocaleString('ko-KR')}mm)</strong>: ` +
      `${spec.arms}암 · ${supporterText} · 시공비 <strong>${formatWon(installCost)}</strong>`;

    if (amountInput) {
      const currentVal = Number(String(amountInput.value).replace(/,/g, '').trim() || 0);
      if (currentVal === 0 || currentVal === lastAutoAmount) {
        amountInput.value = String(installCost);
        amountInput.dispatchEvent(new Event('input', { bubbles: true }));
        amountInput.dispatchEvent(new Event('change', { bubbles: true }));
        lastAutoAmount = installCost;
      }
    }
  }

  widthInput.addEventListener('input', updateCalculation);
  widthInput.addEventListener('change', updateCalculation);
  updateCalculation();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAwningCalc);
} else {
  initAwningCalc();
}
