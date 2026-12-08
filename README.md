# Brazil Supplier Hub

Primeiro incremento do produto: descoberta de fornecedores brasileiros, catálogo e captação de solicitações de cotação. Identidade visual baseada na marca fornecida pelo proprietário.

## Executar localmente

Requisitos: **Java 25 LTS**, **Maven 3.9+**, **Node.js 22.12+** e npm.

Clone o repositório e entre na pasta antes de iniciar:

```powershell
git clone https://github.com/MarcioBezerra18/BRAZIL-SUPPLIER-HUB.git
cd BRAZIL-SUPPLIER-HUB
```

Nenhum banco local, documento privado ou arquivo de credenciais acompanha a instalação. O modo padrão funciona sem configurar senhas; as tabelas e os exemplos fictícios são criados na primeira execução.

Em um terminal na raiz:

```powershell
cd backend
mvn spring-boot:run
```

Em outro terminal na raiz:

```powershell
cd frontend
npm ci
npm run dev
```

Abra **http://127.0.0.1:5173**. API: **http://127.0.0.1:8080**. Saúde: `/actuator/health`.

O perfil padrão usa H2 em arquivo (`backend/data/`) para permitir o piloto sem instalação de banco. Os envios persistem após reiniciar a API. O Flyway cria o esquema; o Hibernate apenas o valida. Dados de demonstração são inseridos apenas na base vazia.

## Entrega atual

- Home responsiva com a identidade Brazil Supplier Hub.
- Catálogo com busca por texto sem distinção de acentos, categoria e estado.
- Seleção de favoritos salva neste navegador; não exige conta.
- Diretório de fornecedores e produtos de cada empresa.
- Detalhes dos produtos e início de cotação a partir de um produto.
- Cadastro de interesse de fornecedores com validação e protocolo.
- Cotações com quantidade, destino, data futura e requisitos; gravação com protocolo.
- Interface em português, inglês e espanhol. Conteúdo comercial demonstrativo em português, com aviso de fallback.
- API Spring Boot, JPA, migração Flyway e testes de integração.

**Empresas, ofertas e oportunidades de exemplo são fictícias. Imagens são ilustrativas.** Não existem selos de verificação, certificações ou resultados comerciais reais. A marca original está em `frontend/public/brand-original.png`; o cabeçalho mostra o símbolo por recorte visual em CSS, preservando o arquivo original.

Cadastros e cotações entram em `PENDING_REVIEW`. Não são publicados automaticamente nem enviados por e-mail. Os endpoints públicos não expõem os contatos desses envios. Ainda não há interface de análise administrativa.

## Limites desta versão

Esta é uma **base local de validação**, ainda sem autenticação, membros, propostas, mensagens, assinaturas, cobrança, verificação documental ou IA. Não inserir dados pessoais reais ou informações comerciais confidenciais. A API escuta apenas em `127.0.0.1`, não habilita CORS externo e rejeita origens de escrita externas. Não publicar esta versão na internet nem alterar o endereço de escuta antes de implementar autenticação, autorização, proteção contra abuso, políticas e revisão de segurança.

O catálogo público inicial é pequeno e carregado integralmente para filtragem no cliente. Paginação de API, busca no servidor, renderização pública para SEO, rotas por idioma e critérios de moderação fazem parte das próximas entregas; não estão concluídos aqui.

## PostgreSQL

O driver e as migrações estão preparados para PostgreSQL. Configure uma base vazia e execute:

```powershell
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/supplier_hub'
$env:DB_USERNAME = 'seu_usuario'
$env:DB_PASSWORD = 'sua_senha'
# Opcional, apenas na base de testes: $env:SEED_DEMO = 'true'
cd backend
mvn spring-boot:run '-Dspring-boot.run.profiles=postgres'
```

O perfil PostgreSQL não insere exemplos por padrão. A integração com um PostgreSQL real deve ser validada antes de usá-lo na operação. Não há credenciais reais no repositório.

## Verificação

```powershell
cd frontend
npm run build
# Em outro terminal, a partir da raiz:
cd backend
mvn test
```

Testes cobrem persistência de cadastro e cotação, privacidade dos dados públicos, rejeição de valores inválidos, vínculo produto/fornecedor e rejeição de origens externas. Usam H2 isolado em memória.

## Estrutura

```text
frontend/             React + TypeScript + Vite
backend/              Java 25 LTS + Spring Boot
  .../catalog/        Empresas e produtos públicos
  .../registrations/  Interesse de fornecedores
  .../opportunities/  Solicitações de cotação
  .../shared/         Validação de erros e proteção do piloto
```

Fotos ilustrativas carregadas do Unsplash e fontes do Google Fonts exigem internet no navegador; existem cores e fontes de fallback. Nenhuma foto demonstra capacidade ou certificação de fornecedor.

## Próxima entrega recomendada

Autenticação e confirmação de e-mail; empresas e membros com autorização por organização; painel de revisão; edição/publicação de produtos. Em seguida, associar RFQs a empresas autenticadas e implementar convites e propostas com histórico. O escopo comercial precisa continuar sendo validado com compradores e fornecedores.
