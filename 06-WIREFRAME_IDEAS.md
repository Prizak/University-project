# 🗺️ 06-WIREFRAME_IDEAS.md: Arquitetura Visual e Esboços

## 📑 1. Objetivo da Arquitetura

Este documento serve como o "esqueleto" e guia visual para a implementação. Ele garante a aplicação da **Regra 80/20** (foco no que entrega valor) e do princípio **Data-First**, onde a interface respeita rigorosamente o contrato do `SCHEMA.md`.

---

## 👥 2. Diagrama de Caso de Uso (DCU)

*Visão funcional de alto nível descrevendo quem faz o quê no sistema.*

```mermaid
graph LR
    J(["João (Aluno)"])
    A(["Ana (Gestora)"])
    B(["Bot WhatsApp"])

    J -->|"Envia mensagem"| B
    B -->|"POST /api/registrar"| UC1["Registrar Presença"]
    UC1 -->|"requer"| UC2["Aceitar Termos LGPD"]
    A -->|"Acessa via browser"| UC3["Visualizar Painel de Controle"]
    A -->|"Clica no botão"| UC4["Exportar Lista CSV"]
```

---

## 📱 3. Wireframe: Tela do João (Mobile-First)

*Foco: Registro ultra-rápido (< 15s) com design Glassmorphism.*

**Estrutura Visual:**

1. **Header:** Título do dia e logo translúcido.
2. **Card Central (Glassmorphism):**
    * Fundo com `blur` e borda fina branca.
    * `aluno_nome`: Input com label visível.
    * `aluno_telefone`: Input com teclado numérico (formato WhatsApp).
    * `aluno_matricula`: Input com teclado numérico.
    * `aluno_faculdade`: Input ou Select com lista de faculdades.
    * `aluno_curso`: Input ou Select com lista de cursos.
3. **Checkbox LGPD:** "Aceito o tratamento dos meus dados para fins de registro de presença" (Obrigatório — campo `lgpd_aceito`).
4. **Botão CTA:** "Confirmar Presença" (Cor sólida para alto contraste AAA).

> **Nota:** Este formulário web é um canal alternativo ao WhatsApp Bot — ambos enviam para `POST /api/registrar` com o mesmo payload do `SCHEMA.md`.

---

## 🖥️ 4. Wireframe: Painel da Ana (Desktop Admin)

*Foco: Gestão de dados e exportação limpa.*

**Estrutura Visual:**

1. **Dashboard:** Contador de presentes em tempo real (Total: X | Por Faculdade | Por Curso).
2. **Gráfico de Barras:** Distribuição de alunos por faculdade e por curso.
3. **Tabela de Dados:**
    * Colunas: Nome | Telefone | Matrícula | Faculdade | Curso | Horário do Registro.
4. **Barra de Ação:** Botão "Exportar CSV" que gera o arquivo com BOM e cabeçalhos corretos (`nome, telefone, matricula, faculdade, curso`).

---

## 🔄 5. Diagrama de Sequência (Fluxo de Dados)

*Detalhamento da interação entre o celular do João e o motor da Ana.*

```mermaid
sequenceDiagram
    participant J as Celular do João
    participant W as WhatsApp Bot
    participant S as Flask Server (Ana)
    participant DB as MySQL Database
    participant Q as queue_offline.jsonl
    
    J->>W: Mensagem de votação
    W->>S: POST /api/registrar (JSON Payload)
    Note over S: Valida contra o SCHEMA.md
    alt MySQL disponível
        S->>DB: INSERT INTO presencas
        DB-->>S: Confirmação de persistência
    else MySQL offline
        S->>Q: Append em queue_offline.jsonl
        Q-->>S: Registro em fila
    end
    S-->>W: Status 200 (Success)
    W-->>J: Confirmação via WhatsApp
```

---

## 🎨 6. Mock Data e Estética (The Vibe)

Para validar a interface antes da conexão real com o backend, o Agente José deve usar:

* **Paleta de Cores:** Gradientes lineares profundos (Deep Blue para Dark Purple).
* **Comportamento:** Ao clicar em enviar, o formulário deve sumir com uma transição suave, exibindo uma tela de sucesso com um ícone de "Check" animado (SVG embutido).
* **Resiliência:** A interface deve carregar apenas ativos locais para garantir o funcionamento **Offline-First**.

---

### 🛂 Instrução para a IA
>
> *"José, use este wireframe como base inegociável para o `index.html`. Não adicione 'enfeites' que aumentem a latência ou o consumo de dados. Ana, certifique-se de que o motor backend suporte exatamente o fluxo descrito no Diagrama de Sequência."*
