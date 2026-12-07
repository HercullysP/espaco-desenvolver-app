# Clínica Espaço Desenvolver — app para tablets

Primeira versão, para demonstração, de um app de atendimento para clínica infantil de fonoaudiologia e psicologia.

Todos os pacientes são fictícios. O PIN de teste é **1234**.

## O que tem nesta versão

- Entrada por profissional com PIN. Cada profissional pode pôr foto de perfil e trocar o próprio PIN (toque no seu nome, no topo da tela).
- Tela Início com o próximo atendimento, a agenda do dia e alertas.
- Agenda semanal com repetição e aviso de conflito.
- Caminho de cada paciente: anamnese, avaliação com protocolos, plano terapêutico, devolutiva à família e sessões. A ficha mostra a etapa e o próximo passo.
- Protocolos do app e registro de protocolos aplicados em papel. As dificuldades encontradas viram metas, e cada meta guarda de onde veio.
- Planejamento da semana: a profissional revisa cada paciente e escolhe o que aplicar; o modo sessão já abre com isso.
- Agenda com tipo de atendimento (anamnese, avaliação, devolutiva, sessão, reunião).
- Evolução, orientações à família, recados da equipe e relatório.
- Frequência: ao encerrar a sessão, o responsável lê o resumo e assina com o dedo no tablet. A ficha tem a folha de frequência do mês para imprimir.
- Modo sessão com cronômetro, contador de acertos e erros, tipo de ajuda (física total, física parcial, modelo, gestual, verbal, visual) e fatores do dia.
- Fases de cada meta (linha de base, intervenção, manutenção, generalização, adquirido) e critério de aquisição automático: o app avisa quando a meta pode avançar.
- Painel de desempenho do paciente com gráfico por sessão (sem ajuda, com ajuda, erro).
- Ditado por voz nos campos de texto (precisa de internet; navegador Chrome).
- Botão **Sugestão** para a equipe anotar o que falta e enviar a lista pelo WhatsApp.

## Limitação atual

Os dados ficam salvos só no tablet em que foram digitados. A sincronização entre os tablets está prevista para a próxima versão.

## Rodar no computador

```
node servidor.js
```

Depois abra http://localhost:5173 no navegador.
