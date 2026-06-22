# 01-NORTH_STAR.md: Intenção e Limites do Projeto

## 🎯 1. Intenção Central (The North Star)

Uma única frase que define o sucesso absoluto do projeto.

R:Coleta autônoma e em temo real da votação via Whatsapp para garantir a presença e gerar um gráfico de alunos.

## 😫 2. O Problema Real (A Dor)

Qual é a dor do mundo real que estamos resolvendo?
R:A votação é feita manuamente, com isso causando problemas como: horário de votação variar, configuração da votação estar errada (uma pessoa pode votar mais de uma vez). Além disso não existe sistema que mostre um gráfico de alunos que foram em um determinado dia.
## 👥 3. Público-Alvo (As Personas)

O sistema é desenhado para atender às necessidades específicas destes dois perfis:
João (O Aluno): Quer realizar a votação às 7 horas da manhã (rapidamente 15 segundos no máximo) sem ter problemas de má configuração da mesma.
Ana (A Gestora/Organizadora): Deseja ter um dashboard que mostre gráficos e informações dos estudantes, além de ter acesso a informações sobre eles.

## 🔍 4. Checklist de Descoberta (5 Questões)

Critérios fundamentais que a IA deve respeitar ao propor soluções:
Fonte do Dado: O próprio celular do aluno via Whatsapp (BOT).
Entrega: Persistência imediata em banco de dados online e visibilidade para o gestor.
Regra de Ouro: O sistema não deve depender de um humano realizando os serviços.
Resiliência: Deve funcionar 100% offline se o sistema perder o acesso à internet.
Interface: Design Glassmorphism, premium e focado em dispositivos móveis.

## 🚫 5. Limites e Fora de Escopo

Para evitar o "scope creep" e manter a simplicidade Karpathy-style.
NÃO faremos login por redes sociais (Google/Facebook).
NÃO criaremos aplicativos para lojas (App Store/Play Store).
NÃO utilizaremos biometria facial ou reconhecimento de voz.
NÃO utilizaremos frameworks pesados (React/Vue) se o HTML Vanilla resolver.
NÃO utilizaremos a rede local da prefeitura para hospedar o bot e o dashboard

## ⚖️ 6. Mindset de Simplicidade (Karpathy Style)

Este projeto segue a Regra 80/20: 80% do valor operacional será entregue com 20% do código.
Foco: Um bot que realiaze a votação no Whatsapp e envie os dados de quantos alunos e suas respectias faculdades e cursos,também um checkbox de LGPD entrega todo o valor necessário para o MVP.

### 🛂 Instrução para a IA

"Antes de iniciar a Fase 2 (Requisitos), leia este arquivo. Qualquer funcionalidade sugerida que fira os limites do Item 5 ou o Mindset do Item 6 deve ser descartada imediatamente".
