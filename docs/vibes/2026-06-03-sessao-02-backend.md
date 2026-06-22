# 📑 Vibe-Coding Canvas (VCC) — Sessão 02

> **Sessão de Backend:** Criação do motor Python/Flask com persistência em MySQL e Fallback Offline.

---

## 📅 Identificação da Sessão

- **Projeto:** Sistema de Registro de Presença — Votação via WhatsApp + Dashboard Web
- **Data:** 03/06/2026
- **Responsável:** Equipe VEM

---

## 🧠 1. Contexto do Problema

- **A Dor:** Precisamos de um motor robusto para receber os registros simulados pelo frontend e os futuros envios do bot do WhatsApp.
- **O que já está pronto:**
  - [x] 01 a 06 MDs (Documentação e Regras)
  - [x] Fase 4 (Protótipo Frontend concluído)
- **Fase do Ciclo de Vida (VEM):**
  - [ ] Fase 4: Build - Prototype (José)
  - [x] Fase 5: Build - Productize (Ana) ← **ESTA SESSÃO**
  - [ ] Fase 6: Build - Deploy (Piloto)

---

## 🤖 2. Papel da IA (Persona)

- [ ] Arquiteta
- [x] **Implementadora (Ana):** Escreve código Python/Flask, motor de persistência e fallback.
- [ ] Revisora (Maria)
- [ ] Testadora (Tiago)

---

## 👤 3. Papel do Humano

- [x] **Supervisor Ativo:** Revisa configurações de ambiente (MySQL) e aprova o plano de backend.
- **Nível de Supervisão (0-10):** 8
- **Justificativa:** Garantir que as restrições arquiteturais (fallback) sejam cumpridas antes da execução.

---

## 🚀 4. Prompt de Abertura (Seed Prompt)

> "Aja como a Ana (Backend). O protótipo visual já está pronto; agora, crie o motor app.py usando Flask e MySQL. Crie uma rota /api/registrar que receba o payload JSON conforme o SCHEMA.md e salve no banco. Implemente resiliência salvando num arquivo jsonl em caso de falha de conexão. Utilize caminhos absolutos e logs detalhados."

---

## ⚙️ 5. Restrições Técnicas

- **Linguagem/Framework:** Python 3.10+ / Flask 2.0+
- **Banco de Dados:** MySQL (`mysql-connector-python`)
- **Bibliotecas Proibidas:** SQLAlchemy, Django
- **Padrões Obrigatórios:** [x] Karpathy Style | [x] Offline Fallback | [x] JSON is Law

---

## ✅ 6. Critérios de Aceite para o "Vibe"

- [ ] Servidor sobe na porta 5000 e serve o frontend.
- [ ] API de registro insere no MySQL corretamente.
- [ ] Quando o MySQL está desligado, salva no arquivo `queue_offline.jsonl`.
- [ ] API de presenças retorna o formato JSON esperado pelo frontend.

---

## 📦 8. Artefatos Esperados

- **Código:** `agente/app.py`, `agente/db.py`, `agente/requirements.txt`, `.env.example`
- **Integração:** Ajustar o `app.js` do frontend para bater na API real.
