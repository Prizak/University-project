# 📊 SCHEMA.md: Constituição dos Dados e Contratos de API

## 📑 1. Identificação do Modelo

**Projeto:** Sistema de Registro de Presença — Votação via WhatsApp + Dashboard Web
**Arquiteta de Dados:** Ana (Backend)  
**Revisora:** Maria (Conformidade/LGPD)  
**Versão:** 1.1 — Alinhado ao `01-NORTH_STAR.md` e `02-DERS_MESTRE.md`

> **JSON is Law:** Nenhum campo pode ser adicionado ou removido sem atualizar este arquivo primeiro.

---

## 🏛️ 2. Entidades e Atributos (The Law)

*Esta tabela define os campos que serão persistidos no banco de dados SQLite local. Nenhuma implementação pode adicionar campos "enfeite" fora desta lista.*

### 📱 Tabela: `presencas`

| Campo | Tipo | Restrição | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | Integer | Primary Key | Identificador único autoincremento. |
| `aluno_nome` | String (255) | Not Null | Nome completo do aluno. |
| `aluno_telefone` | String (20) | Not Null, Unique/Dia | Número do WhatsApp (apenas dígitos, ex: `5511999999999`). Identificador principal. |
| `aluno_matricula` | String (50) | Not Null | Número de matrícula (apenas dígitos). |
| `aluno_faculdade` | String (255) | Not Null | Nome da faculdade/instituição do aluno. |
| `aluno_curso` | String (255) | Not Null | Curso do aluno. |
| `lgpd_aceito` | Boolean | Not Null, Default: 0 | Confirmação do consentimento LGPD pelo aluno. |
| `status` | String (20) | Default: 'PRESENTE' | Estado do registro para controle da Ana. |
| `timestamp` | DateTime | Default: NOW | Data e hora automática do registro. |

> **LGPD — Minimização de Dados:** Não coletamos CPF, e-mail ou endereço. O telefone é o único dado de contato coletado, pois é o canal da votação (WhatsApp) e identificador único do aluno.

---

## 📜 3. Contrato de API (JSON is Law)

*Este é o formato exato que as requisições e respostas devem seguir para garantir o funcionamento Offline-First.*

### 📥 Entrada (POST /api/registrar)

```json
{
  "aluno_nome": "string",
  "aluno_telefone": "5511999999999",
  "aluno_matricula": "string",
  "aluno_faculdade": "string",
  "aluno_curso": "string",
  "lgpd_aceito": true
}
```

### 📤 Saída (GET /api/presencas)

```json
[
  {
    "id": 1,
    "aluno_nome": "João Silva",
    "aluno_telefone": "5511999999999",
    "aluno_faculdade": "FATEC",
    "aluno_curso": "Análise e Desenvolvimento de Sistemas",
    "status": "PRESENTE",
    "timestamp": "2026-06-03T07:00:00Z"
  }
]
```

---

## 🛡️ 4. Regras de Integridade e Validação

1. **Unicidade diária:** Um aluno (identificado por `aluno_telefone`) não pode registrar presença duas vezes no mesmo dia (RN01 do DERS).
2. **Validação de telefone:** O campo `aluno_telefone` deve conter somente dígitos (RN02 do DERS).
3. **Consentimento LGPD:** O campo `lgpd_aceito` deve ser `true` para que o registro seja aceito. Registros sem consentimento devem ser rejeitados com HTTP 422.
4. **Minimização (LGPD):** Não é permitida a coleta de CPF, e-mail ou endereço nesta fase do MVP para respeitar a privacidade por design.

---

## 🛂 5. Protocolo de Governança para Agentes

- **Ana (Backend):** Você está proibida de criar tabelas ou rotas que retornem dados fora deste esquema. Use os nomes de campos exatamente como definidos aqui.
- **José (Frontend/Dashboard):** Seus `inputs` no formulário e as chaves nos `fetch()` devem ser idênticos aos nomes dos campos desta constituição. Não invente campos.
- **Bot WhatsApp:** O payload enviado pelo bot ao `POST /api/registrar` deve seguir exatamente o contrato JSON acima.
- **Maria (Auditora):** Reprove qualquer código que introduza campos não documentados ou que viole a regra de minimização de dados.

---

### 💡 Por que este arquivo é vital?

O `SCHEMA.md` elimina o **Vibe Coding** desordenado onde a IA "adivinha" os nomes das colunas. Ele funciona como o alicerce técnico que permite que o frontend e o backend sejam construídos em paralelo com a certeza de que "conversarão" a mesma língua.
