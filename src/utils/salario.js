// A tela tem um campo só ("Ex.: R$ 3.000 – R$ 4.500"); a API guarda salarioMin e salarioMax.

export function interpretarFaixa(texto) {
  const achados = String(texto ?? '').match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?/g) ?? [];
  const numeros = achados.map((n) => Number(n.replace(/\./g, '').replace(',', '.')));
  if (numeros.length === 0 || numeros.length > 2) return null;
  if (numeros.length === 1) return { min: numeros[0] };
  const [min, max] = numeros;
  if (max < min) return null;
  return { min, max };
}

const moeda = (v) =>
  `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export function formatarFaixaCampo(min, max) {
  const temMin = min != null && min !== '';
  const temMax = max != null && max !== '';
  if (temMin && temMax) return `${moeda(min)} – ${moeda(max)}`;
  if (temMin) return moeda(min);
  return '';
}
