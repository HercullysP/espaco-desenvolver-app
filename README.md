# Clínica Espaço Desenvolver — app para tablets

Primeira versão, para demonstração, de um app de atendimento para clínica infantil de fonoaudiologia e psicologia.

Todos os pacientes são fictícios. O PIN de teste é **1234**.

## O que tem nesta versão

- Entrada por profissional com PIN.
- Tela Início com o próximo atendimento, a agenda do dia e alertas.
- Agenda semanal com repetição e aviso de conflito.
- Caminho de cada paciente: anamnese, avaliação com protocolos, plano terapêutico, devolutiva à família e sessões. A ficha mostra a etapa e o próximo passo.
- Protocolos do app e registro de protocolos aplicados em papel. As dificuldades encontradas viram metas, e cada meta guarda de onde veio.
- Planejamento da semana: a profissional revisa cada paciente e escolhe o que aplicar; o modo sessão já abre com isso.
- Agenda com tipo de atendimento (anamnese, avaliação, devolutiva, sessão, reunião).
- Evolução, orientações à família, recados da equipe e relatório.
- Modo sessão com cronômetro e contador de acertos.
- Botão **Sugestão** para a equipe anotar o que falta e enviar a lista pelo WhatsApp.

## Limitação atual

Os dados ficam salvos só no tablet em que foram digitados. A sincronização entre os tablets está prevista para a próxima versão.

## Rodar no computador

```
node servidor.js
```

Depois abra http://localhost:5173 no navegador.
