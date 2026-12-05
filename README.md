# Clínica Espaço Desenvolver — app para tablets

Primeira versão, para demonstração, de um app de atendimento para clínica infantil de fonoaudiologia e psicologia.

Todos os pacientes são fictícios. O PIN de teste é **1234**.

## O que tem nesta versão

- Entrada por profissional com PIN.
- Tela Início com o próximo atendimento, a agenda do dia e alertas.
- Agenda semanal com repetição e aviso de conflito.
- Ficha do paciente com evolução, checklists, metas, orientações à família, recados da equipe e relatório.
- Modo sessão com cronômetro e contador de acertos.
- Botão **Sugestão** para a equipe anotar o que falta e enviar a lista pelo WhatsApp.

## Limitação atual

Os dados ficam salvos só no tablet em que foram digitados. A sincronização entre os tablets está prevista para a próxima versão.

## Rodar no computador

```
node servidor.js
```

Depois abra http://localhost:5173 no navegador.
