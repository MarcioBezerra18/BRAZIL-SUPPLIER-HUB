import type { Company, CompanyInput, Product, Rfq, RfqInput } from './types';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message || 'Não foi possível concluir a solicitação. Tente novamente.');
  }
  return response.json();
}

export const api = {
  products: () => request<Product[]>('/catalog/products'),
  companies: () => request<Company[]>('/catalog/companies'),
  rfqs: () => request<Rfq[]>('/opportunities'),
  register: (input: CompanyInput) => request<{ id: string; status: string }>('/registrations', {
    method: 'POST', body: JSON.stringify(input),
  }),
  createRfq: (input: RfqInput) => request<{ id: string; status: string }>('/opportunities', {
    method: 'POST', body: JSON.stringify(input),
  }),
};
