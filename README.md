# SetupMaster — Inteligência e Padronização de Setups CNC

## Equipe de Desenvolvimento

| Integrante | Função / Responsabilidade | GitHub |
| :--- | :--- | :--- |
| **Arthur Mota** | Tech Lead | [@motatur](https://github.com/itsarthurmota) |
| **Guilherme** | Banco de Dados / Database | [@GuilhermeMFerreira](https://github.com/GuilhermeMFerreira) |
| **Iris** | UI/UX Design & Front-End | [@Iris-Caetano](https://github.com/Iris-Caetano) |







> **Reduza o tempo de máquina parada e elimine erros de preparação no chão de fábrica com gestão centralizada de ferramental e comparação inteligente de setups.**

---

## O Problema vs. A Solução

Na indústria metalúrgica e automotiva, a troca de lote (setup) em tornos e centros de usinagem CNC é um dos maiores gargalos de produtividade. Planilhas desatualizadas, fichas de papel perdidas e a falta de visibilidade sobre o ferramental já montado na máquina geram **paradas não programadas**, **retrabalho** e **desperdício de insumos**.

O **SetupMaster** resolve esse problema conectando a **Engenharia/Gestão** diretamente ao **Operador de Máquina**:
1. **Padronização:** Cadastro único de máquinas, peças e listas de ferramentas vinculadas.
2. **Comparação Inteligente (Setup-Rápido):** Ao trocar de uma peça para outra, o sistema cruza os ferramentais e indica exatamente o que **manter**, **remover** ou **adicionar** no carrossel CNC.
3. **Execução Guiada:** O operador recebe um checklist visual direto no posto de trabalho, eliminando falhas humanas na preparação.

---

## Principais Funcionalidades (MVP)

### Visão de Gestão & Engenharia (Painel Administrativo)
* **Dashboard Operacional (KPIs):** Monitoramento em tempo real de máquinas ativas, ferramentas em uso, saldo de estoque e histórico recente de atividades.
* **Gestão de Parque Fabril:** Cadastro de equipamentos CNC com controle de capacidade do magazine/carrossel e ciclos de manutenção preventiva.
* **Engenharia de Peças e Ferramental:** Catálogo técnico de brocas, fresas, mandris e insertos vinculados diretamente ao código de cada peça.
* **Motor de Comparação de Setups:** Algoritmo de interseção de conjuntos que otimiza a transição entre ordens de produção (OPs).

### Visão de Chão de Fábrica (Painel do Operador)
* **Interface Kiosk de Alta Legibilidade:** Tela enxuta, sem distrações administrativas, projetada para tablets ou terminais ao lado da máquina.
* **Checklist Interativo de Troca:** Validação passo a passo das ferramentas removidas (vermelho), adicionadas (azul) e mantidas (verde) antes da liberação do equipamento.

---

## Arquitetura Técnica e Engenharia de Software

Para garantir escalabilidade, manutenibilidade e fidelidade aos padrões de mercado, o front-end foi construído sem dependências pesadas, aplicando conceitos sólidos de engenharia:

* **Arquitetura CSS (ITCSS 7-1):** Estilização modular dividida em camadas (`base`, `components`, `layout`, `pages`), utilizando variáveis CSS para identidade visual dark industrial e responsividade completa.
* **Algoritmo de Setup via Teoria dos Conjuntos (`Set`):** O módulo `setup-compare` utiliza estruturas `Set` do JavaScript (complexidade $O(n)$) para calcular diferenças simétricas e interseções entre listas de ferramentas de duas peças distintas.
* **Simulação de Persistência e RBAC:** Gerenciamento de estado e controle de acesso baseado em papéis (*Admin* vs. *Operador*) utilizando `localStorage` e base relacional simulada (`mockData.js`), preparando o terreno para consumo de APIs REST.
* **Acessibilidade:** Integração nativa com **VLibras** e semântica HTML5/ARIA.

---

O **SetupMaster** ainda é um MVP (Produto Mínimo Viável) desenvolvido para resolver problemas reais de chão de fábrica e usinagem CNC. A plataforma permite o cadastro centralizado de peças e ferramentas automotivas, a gestão preventiva do estoque de insumos e a comparação inteligente de setups entre diferentes produtos para otimizar o tempo de preparação de máquinas.

---

## Funcionalidades do MVP

- [x] **Autenticação & Acesso Corporativo:** Interface segura para login e cadastro de indústrias.
- [x] **Gestão de Ferramental (Estoque):** Controle de fresas, brocas e mandris, com alertas de estoque mínimo e taxa de desgastes/quebras.
- [x] **Cadastro de Peças & Vinculação:** Mapeamento de atributos das peças automotivas e associação com as ferramentas utilizadas em seu processo fabril.
- [x] **Comparador Inteligente de Setups:** Módulo core para seleção de duas peças e cruzamento das listas de ferramentas (exibindo itens em comum, exclusivos de cada peça e facilitando o pré-ajuste).
- [x] **Dashboard de Métricas Fabris:** Indicadores visuais do estado das ferramentas e insumos.

## Anexos

## Página inicial
<img width="1908" height="882" alt="home" src="https://github.com/user-attachments/assets/f5c1e082-0b7f-4dbe-8df1-ea33140a2f35" />

## Dashboard Principal
<img width="1908" height="882" alt="dashboard" src="https://github.com/user-attachments/assets/e0673e39-994b-45dc-81b6-1080e565826a" />


## Comparador (Setup)

<img width="1908" height="882" alt="setup-compare" src="https://github.com/user-attachments/assets/1a73342d-79cc-4741-a8a6-847e8f725c94" />


## Estrutura do Projeto

```text
dvl-web/
├── assets/
│   ├── css/
│   │   ├── base/          # Reset, tipografia, fontes e variáveis globais
│   │   ├── components/    # Botões, cards, formulários, modais e benefícios
│   │   ├── layout/        # Grid, header e footer
│   │   ├── pages/         # Estilos isolados por tela (dashboard, auth, operator, etc.)
│   │   └── main.css       # Ponto de entrada único (ITCSS)
│   ├── fonts/
│   ├── images/
│   └── js/
│       ├── components/    # Componentes reutilizáveis (ex: togglePassword)
│       ├── pages/         # Regras de negócio e manipulação de DOM por página
│       ├── utils/         # Formatadores e validadores
│       ├── main.js
│       ├── mockData.js    # Banco de dados simulado (Máquinas, Peças, Ferramentas)
│       └── sidebar.js     # Controle de navegação lateral e responsividade
├── pages/
│   ├── dashboard.html     # Visão geral e KPIs (Admin)
│   ├── machines.html      # Cadastro e monitoramento de máquinas CNC
│   ├── tools.html         # Catálogo de ferramentas e insertos
│   ├── parts.html         # Cadastro de peças e vinculação técnica
│   ├── setup-compare.html # Comparador inteligente de setups
│   ├── operator.html      # Interface dedicada ao operador CNC
│   ├── login.html         # Autenticação corporativa e social simulada
│   └── register.html      # Cadastro de indústrias
├── index.html             # Landing Page comercial do produto
└── README.md
