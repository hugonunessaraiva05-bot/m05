# Resultados dos testes locais

Verificação repetida em 05/12/2026, Windows, Node.js v24.22.0 e npm 11.19.1.

Execução final de `npm.cmd test` com `M05_POSTGRES_TESTS=1`: **9 grupos passaram, 0 falharam e 0 foram ignorados**. Inclui a integração PostgreSQL real EX09/EX10. Última repetição: aproximadamente 9,75 segundos.

| Exercício | Estado | Resultado |
| --- | --- | --- |
| EX01 | Concluído | Saudação com nome completo; erro sem nome |
| EX02 | Concluído | Escrita, leitura, atualização, eliminação e argumentos em falta |
| EX03 | Concluído | add/list/search/update/remove, ID gerado e ID inexistente |
| EX04 | Concluído | GET/POST, JSON inválido, 400/404/405/415 e limite 413 |
| EX05 | Concluído | Informação, health e rota inexistente |
| EX06 | Concluído | Consulta por ID, filtros combinados, 404 e filtros repetidos inválidos |
| EX07 | Concluído | CRUD, Location, PUT/PATCH e rejeição de alteração de ID |
| EX08 | Concluído | Acesso público, autenticação simulada, validação e registo dos pedidos |
| EX09 | Concluído | SQL executado num esquema isolado; dados e rejeição de referência inválida confirmados; tabelas e chaves estrangeiras de public verificadas |
| EX10 | Concluído | Ligação à m05, health, joins, filtros, consulta por ID e respostas 200/400/404/503 verificadas |
| EX11 | Concluído | Registo, validação, duplicados, hash/salt e resposta sem segredos |
| EX12 | Concluído | Registo/login, credenciais erradas e persistência entre instâncias |

“Concluído” refere-se aos requisitos oficiais EX01–EX12 fornecidos pelo autor na conversa e aos comportamentos abrangidos pelos testes disponíveis. Os doze requisitos funcionais fornecidos estão cumpridos. A lista oficial de bónus e os pesos da grelha 0–26 não foram fornecidos. Alguns grupos testam mais de um exercício. Não foi feita sessão manual no Postman nem se afirma cobertura exaustiva.

## PostgreSQL

O serviço `postgresql-x64-18` está em execução. A primeira repetição ainda falhou com `28P01`: as credenciais atualizadas estavam em `ex10/. env` (com espaço), enquanto `ex10/.env`, carregado pela aplicação, mantinha a password de exemplo. A configuração válida foi copiada para o ficheiro esperado, sem imprimir os valores. A ligação a `m05` passou depois dessa correção.

Na base `m05`, o esquema `public` contém `authors`, `categories` e `books`, com dois registos em cada tabela. Foram confirmadas as duas chaves estrangeiras de `books` e os joins. Uma verificação HTTP adicional, sem substituir o pool, confirmou `/health` (200 e database connected), listagem (200, igual à consulta SQL), ID existente (200), ID inexistente (404), ID inválido (400), filtro repetido (400) e filtro por título sem distinguir maiúsculas. Não ficaram esquemas `m05_test_*` após os testes. Não foi necessário recriar tabelas nem alterar dados existentes.

Para repetir todos os testes, incluindo a integração:

```powershell
$env:M05_POSTGRES_TESTS='1'
npm.cmd test
Remove-Item Env:M05_POSTGRES_TESTS
```

O teste cria um esquema isolado dentro de uma transação, executa o SQL do EX09, verifica dados e referências inválidas e exercita a API EX10 com a mesma ligação real. Verifica health, joins, filtros, entrada semelhante a SQL injection e respostas 200/400/404. Termina com ROLLBACK e requer permissão para criar esquemas. Todas estas verificações passaram na execução final.

## Alterações e limites

O código de aplicação funcional foi preservado: não foram encontrados requisitos funcionais em falta na lista oficial fornecida. Nesta revisão, os testes foram reforçados para verificar argumentos separados, conteúdo dos ficheiros antes/depois da atualização, eliminação efetiva, UUID, pesquisa sem distinguir maiúsculas, atualização persistida, JSON e status do EX05, GET base de EX06/07, logging capturado do EX08, token incorreto, validação individual de username/email/password, email duplicado e login sem campos. O teste PostgreSQL real foi novamente executado. README e este relatório foram atualizados.

Os testes funcionais usam HTTP real em portas temporárias e ficheiros temporários, preservando dados locais. Não foram alteradas passwords nem configurações do servidor. `.env` e `. env` estão excluídos pelas regras do `.gitignore`; `.env.example` contém valores fictícios. Não foram publicados ficheiros ou credenciais. A pasta não tem `.git`, pelo que não foi possível verificar o histórico do GitHub.

## Pendências

As regras de exclusão foram também verificadas com `git check-ignore --no-index` num repositório temporário contendo uma cópia do `.gitignore`, sem inicializar Git no projeto. Foram confirmadas as exclusões de `.env`, `ex10/.env`, `ex10/. env`, `ex10/.env.local`, `node_modules/express/index.js` e `ex10/node_modules/pg/index.js`. Confirmou-se que `ex10/.env.example` e `package-lock.json` ficam incluídos. O repositório temporário foi removido. Esta verificação comprova as regras; sem o repositório real não permite verificar ficheiros já versionados nem o histórico remoto.

- Não restam falhas nos testes disponíveis; EX09/EX10 estão validados com PostgreSQL real.
- Fornecer a lista oficial de bónus e a grelha de pontuação para calcular a nota potencial de 0 a 26. Não se atribuem pontos arbitrários.
- Identificação do README concluída: *Hugo Nunes*, **881942**, Licenciatura em Informática, submissão em 05/12/2026.
- Verificar os ficheiros versionados e o histórico quando existir acesso ao repositório Git.
