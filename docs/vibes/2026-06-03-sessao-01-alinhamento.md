# 📑 Vibe-Coding Canvas (VCC) — Sessão 01

> **Sessão de Alinhamento:** Preenchimento e correção dos arquivos de instrução do projeto.

---

## 📅 Identificação da Sessão

- **Projeto:** Sistema de Registro de Presença — Votação via WhatsApp + Dashboard Web
- **Data:** 03/06/2026
- **Responsável:** Equipe VEM

---

## 🧠 1. Contexto do Problema

- **A Dor:** A votação de presença dos alunos é feita manualmente, causando horários variáveis, dupla contagem e ausência de relatórios visuais por faculdade/curso.
- **O que já está pronto:**
  - [x] 01-NORTH_STAR.md (Visão Estratégica)
  - [x] 02-DERS_MESTRE.md (Requisitos — v1.1)
  - [x] SCHEMA.md (Dados — JSON is Law — v1.1)
  - [ ] Código Existente: nenhum ainda (Fase 0)
- **Fase do Ciclo de Vida (VEM):**
  - [x] Fase 0 a 2: Concepção e Requisitos ← **ESTA SESSÃO**
  - [ ] Fase 3: Projeto e Arquitetura
  - [ ] Fase 4: Build - Prototype (José)
  - [ ] Fase 5: Build - Productize (Ana)
  - [ ] Fase 6: Build - Deploy (Piloto)

---

## 🤖 2. Papel da IA (Persona)

- [x] **Arquiteta:** Revisou estrutura, identificou inconsistências e alinhou documentação.
- [ ] Implementadora (José/Ana): aguardando Fase 4/5.
- [ ] Revisora (Maria): a ser invocada antes da Fase 4.
- [ ] Testadora (Tiago): a ser invocada na Fase 5.

---

## 👤 3. Papel do Humano

- [x] **Supervisor Ativo:** Revisou e aprovou cada decisão antes da execução.
- **Nível de Supervisão (0-10):** 9
- **Justificativa:** Sessão de definição de arquitetura — todas as decisões estratégicas requerem aprovação humana.

---

## 🚀 4. Decisões Tomadas Nesta Sessão (Seed Decisions)

> Estas decisões são a base para as próximas sessões de build.

1. **Banco de Dados:** MySQL online via `mysql-connector-python` (não SQLite).
2. **Fallback Offline:** `queue_offline.jsonl` com sincronização automática ao reconectar.
3. **Arquitetura:** Híbrida — WhatsApp Bot coleta votação + Dashboard Web (`static/`) para Ana.
4. **Campos do SCHEMA:** `aluno_nome`, `aluno_telefone`, `aluno_matricula`, `aluno_faculdade`, `aluno_curso`, `lgpd_aceito`, `status`, `timestamp`. **Email removido** (LGPD minimização).
5. **Stack:** Python 3.10+ / Flask 2.0+ / MySQL / HTML+CSS+JS Vanilla.

---

## ⚙️ 5. Restrições Técnicas

- **Linguagem/Framework:** Python 3.10+ / Flask 2.0+ / HTML+JS Vanilla
- **Bibliotecas Proibidas:** React, Vue, SQLAlchemy, Bootstrap, Tailwind, CDNs externas
- **Tamanho Máximo de Arquivo:** 400 linhas.
- **Padrões Obrigatórios:** [x] Karpathy Style | [x] Acessibilidade POUR | [x] Resiliência Offline (queue)

---

## ✅ 6. Critérios de Aceite para o "Vibe"

- [x] Todos os arquivos de instrução estão consistentes entre si.
- [x] Não há referências a tecnologias fora da stack (ex: PHP, SQLite, React).
- [x] SCHEMA.md reflete exatamente os dados coletados pelo North Star.
- [ ] Código compila e roda sem tracebacks. *(Fase 4+)*
- [ ] Testado manualmente (Mobile/WhatsApp). *(Fase 5+)*

---

## 🔄 7. Ciclo de Feedback e Rollback

- **Ritmo de Validação:** [x] A cada bloco.
- **Estratégia de Rollback (Plano B):**
  - [x] `git revert` ou `git checkout`.
  - [x] Apagar bloco e pedir correção cirúrgica.

---

## 📦 8. Artefatos Produzidos

- **Documentação corrigida:**
  - `02-DERS_MESTRE.md` — v1.1 (stack, campos, RU, RN, RNF, rastreabilidade)
  - `04-BACKEND_GUIDE.md` — SQLite → MySQL + fallback offline
  - `SCHEMA.md` — v1.1 (campos corretos, LGPD, contratos de API)
  - `CLAUDE.md` — Referências PHP removidas, stack Python/Flask
  - `06-WIREFRAME_IDEAS.md` — DCU Mermaid corrigido, campos atualizados, WhatsApp Bot no diagrama de sequência

---

## 🛂 9. Checklist de Qualidade Karpathy

- [x] A IA explicitou suposições antes de codar?
- [x] A solução segue a Regra 80/20?
- [x] As mudanças foram cirúrgicas (apenas o necessário)?

---

## 📝 10. Observações Pós-Sessão

- **O que funcionou:** Diagnóstico prévio dos arquivos antes de editar — identificou 5 inconsistências críticas.
- **O que falhou:** n/a (sessão de alinhamento, sem código executado).
- **Alucinações detectadas:** `useCaseDiagram` (sintaxe Mermaid inválida), referências PHP em `CLAUDE.md`, SQLite no DERS contradizendo MySQL.
- **Próximo Passo:** Fase 3 — Invocar José para prototipar o formulário web e o bot WhatsApp seguindo o `SCHEMA.md` v1.1.

---
*Vibe Engineering Method (VEM) — Do problema ao deploy.*
