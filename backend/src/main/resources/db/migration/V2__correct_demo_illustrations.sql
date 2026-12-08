-- Changes only fictional seed content, never submitted company or quotation data.
UPDATE products SET image = '/products/brazil-nuts.svg'
WHERE name = 'Castanha-do-brasil' AND company_id IN (SELECT id FROM companies WHERE demo = TRUE);
UPDATE products SET image = '/products/acai.svg'
WHERE name = 'Polpa de açaí' AND company_id IN (SELECT id FROM companies WHERE demo = TRUE);
UPDATE products SET image = '/products/basket.svg'
WHERE name = 'Cestaria em fibras naturais' AND company_id IN (SELECT id FROM companies WHERE demo = TRUE);
UPDATE products SET name = 'Cacau e derivados', description = 'Exemplo de derivados de cacau para compradores profissionais. Composição, apresentação, origem e parâmetros de qualidade precisam de confirmação comercial.'
WHERE name = 'Cacau em amêndoas' AND company_id IN (SELECT id FROM companies WHERE demo = TRUE);
