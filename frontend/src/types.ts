export type Category = 'all' | 'food' | 'ingredients' | 'crafts' | 'beauty';
export interface Company {
  id: string;
  name: string;
  description: string;
  city: string;
  state: string;
  category: Exclude<Category, 'all'>;
  demo: boolean;
}
export interface Product {
  id: string;
  name: string;
  description: string;
  category: Exclude<Category, 'all'>;
  image: string;
  unit: string;
  minimumOrder: number;
  company: Company;
}
export interface Rfq {
  id: string;
  title: string;
  category: Exclude<Category, 'all'>;
  destination: string;
  quantity: number;
  unit: string;
  deadline: string;
  demo: boolean;
}
export interface RfqInput {
  title: string;
  category: string;
  destination: string;
  quantity: number;
  unit: string;
  deadline: string;
  description: string;
  companyName: string;
  contactEmail: string;
  supplierId?: string;
  productId?: string;
}
export interface CompanyInput {
  name: string;
  description: string;
  city: string;
  state: string;
  category: string;
  contactEmail: string;
}
