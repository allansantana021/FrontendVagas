export function formatarSalario(min, max) {
  const moeda = (v) =>
    Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const temMin = min != null && min !== '';
  const temMax = max != null && max !== '';
  if (temMin && temMax) return `${moeda(min)} a ${moeda(max)}`;
  if (temMin) return `A partir de ${moeda(min)}`;
  if (temMax) return `Até ${moeda(max)}`;
  return 'A combinar';
}

export function formatarData(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

export function tempoRelativo(iso, agora = Date.now()) {
  if (!iso) return '';
  const dias = Math.floor((agora - new Date(iso).getTime()) / 86400000);
  if (dias <= 0) return 'Publicada hoje';
  if (dias === 1) return 'Publicada há 1 dia';
  return `Publicada há ${dias} dias`;
}

export function ehNova(iso, agora = Date.now()) {
  return iso ? agora - new Date(iso).getTime() < 7 * 86400000 : false;
}

// "2026-12-31T00:00:00.000Z" -> "2026-12-31" (valor do <input type="date">)
export const paraInputData = (iso) => (iso ? String(iso).slice(0, 10) : '');
