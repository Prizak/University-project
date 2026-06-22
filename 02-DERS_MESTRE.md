# 📝 02-DERS_MESTRE.md: Especificação Mestre de Requisitos

## 📑 1. Identificação e Controle de Versão

- **Projeto:** Sistema de Registro de Presença — Votação via WhatsApp + Dashboard Web.
- **Versão:** 1.1 (Alinhada ao North Star e decisões da sessão inicial).
- **Responsáveis:** Equipe de Engenharia.
- **Histórico:** Consolidação inicial pós-North Star. v1.1: correção de stack (MySQL), campos (telefone, faculdade, curso), arquitetura híbrida (WhatsApp Bot + Web).

---

## 🎯 2. Visão Geral e Escopo

- **Objetivo Central:** Coletar de forma autônoma a votação diária dos alunos via WhatsApp Bot, persistir os dados em MySQL e disponibilizar um dashboard web em tempo real para a gestora (Ana) visualizar gráficos de presença por faculdade e curso.
- **Público-Alvo:** **João** (Aluno que precisa votar em menos de 15 segundos pelo WhatsApp) e **Ana** (Gestora que precisa de dashboard com dados consolidados por faculdade e curso).
- **Fora de Escopo:** Aplicativos nativos, login social, biometria e hospedagem na rede local da prefeitura (Princípio Karpathy contra o *bloat*).

---

## 👥 3. Requisitos de Usuário (RU)

*Descrições abstratas das necessidades, escritas em linguagem natural para stakeholders.*

- **RU01:** O aluno deseja registrar sua presença usando o próprio WhatsApp em menos de 15 segundos, sem erros de dupla contagem.
- **RU02:** A gestora deseja visualizar um dashboard com gráficos de alunos presentes por faculdade e curso, e exportar essa lista em formato compatível com planilhas.

---

## ⚙️ 4. Requisitos de Sistema (RS)

*Detalhamento técnico das funções para orientar a implementação pela IA.*

- **RS01:** O sistema deve validar se o número de WhatsApp inserido contém somente dígitos e se o aluno já votou no dia atual (RN01).
- **RS02:** O motor de persistência deve utilizar **MySQL** online (`mysql-connector-python`) para garantir operação 100% autônoma. Em caso de falha de conexão, os registros devem ser enfileirados em `queue_offline.jsonl` e sincronizados automaticamente.

---

## ✅ 5. Requisitos Funcionais (RF) e Priorização

*Funcionalidades específicas mapeadas por prioridade.*

| ID | Descrição do Requisito | Tipo | Prioridade | Critério de Aceite (Sucesso) |
| :--- | :--- | :--- | :--- | :--- |
| **RF01** | Capturar dados via WhatsApp Bot ou formulário web. | RS | **Essencial** | João vota em < 15s e o registro é salvo no MySQL (ou enfileirado offline). |
| **RF02** | Exportar lista de presença em CSV com BOM. | RS | **Importante** | Arquivo gerado com cabeçalhos `nome, telefone, matricula, faculdade, curso`. |
| **RF03** | Painel administrativo com login seguro. | RS | **Essencial** | Senha via Header `X-Admin-Token` (nunca na URL). |
| **RF04** | Dashboard com gráficos de alunos por faculdade e curso. | RS | **Essencial** | Ana visualiza distribuição em tempo real após cada registro. |

> **Legenda de Prioridade:**
>
> - **Essencial:** Imprescindível para o funcionamento básico (Regra 80/20).
> - **Importante:** O sistema opera sem ele, mas com lacunas de controle.
> - **Desejável:** Funcionalidades acessórias para versões futuras (Giro do PDCA).

---

## 📏 6. Regras de Negócio (RN)

*Restrições que controlam a operação e a integridade do sistema.*

| ID | Descrição da Regra | Requisito Relacionado |
| :--- | :--- | :--- |
| **RN01** | Um aluno não pode registrar presença duas vezes no mesmo dia (chave: `aluno_telefone` + data). | RF01 |
| **RN02** | O campo `aluno_telefone` deve conter somente dígitos (ex: `5511999999999`). Registros com formato inválido são rejeitados com HTTP 422. | RS01 |
| **RN03** | O campo `lgpd_aceito` deve ser `true`. Registros sem consentimento são rejeitados com HTTP 422. | RF01 |

---

## 🛡️ 7. Requisitos Não Funcionais (RNF)

*Atributos de qualidade seguindo o modelo **FURPS**.*

| ID | Nome / Atributo | Categoria | Prioridade | Descrição Técnica |
| :--- | :--- | :--- | :--- | :--- |
| **RNF01** | Latência Zero | Performance | **Essencial** | Resposta das APIs em menos de 2s em condições normais de rede. |
| **RNF02** | Acessibilidade AAA | Usabilidade | **Importante** | Seguir princípios **POUR** (WCAG). |
| **RNF03** | Resiliência Offline | Confiabilidade | **Essencial** | Em caso de falha MySQL, registros enfileirados em `queue_offline.jsonl` e sincronizados automaticamente na reconexão. Interface web e dashboard não dependem de CDNs externas. |

---

## ⚖️ 8. Diretrizes Karpathy de Implementação (VEM)

*Instruções comportamentais inegociáveis para a IA José e Ana.*

1. **Pense antes de codar:** Explicite suposições no `FINDINGS.md` se o RF for ambíguo.
2. **Simplicidade Radical:** Implementar o código mínimo (HTML/JS Vanilla) para satisfazer o contrato.
3. **Mudanças Cirúrgicas:** Ao corrigir erros de validação, altere apenas as linhas afetadas no `app.py`.

---

## 🔗 9. Matriz de Rastreabilidade Simples

*Mapeamento para garantir que nenhum objetivo do North Star foi esquecido.*

- **RU01** → RF01, RNF01, RN01, RN02, RN03.
- **RU02** → RF02, RF04, RS02, RNF03.

---

**💡 Instrução para a IA:** Se durante o desenvolvimento for solicitada uma função que não esteja listada neste documento, você deve "empurrar de volta" (*push back*) citando a soberania do DERS e da Regra 80/20.
