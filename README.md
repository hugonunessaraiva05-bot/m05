Trabalho realizado por: *Hugo Nunes* **881942**. Licenciatura em Informática. 05/12/2026.

# Módulo 05 — Programação Web: Node.js e Express

Doze exercícios do Módulo 05, com uma biblioteca de bairro como exemplo. A revisão compara o projeto com os requisitos oficiais EX01–EX12 fornecidos pelo autor nesta conversa. A grelha de pontuação e a lista oficial de bónus não foram fornecidas.

A primeira linha identifica *Hugo Nunes*, número mecanográfico **881942**, Licenciatura em Informática e data de submissão 05/12/2026, conforme os dados fornecidos pelo autor.

## Conformidade com os requisitos oficiais fornecidos

| Exercício | Requisito | Estado |
| --- | --- | --- |
| EX01 | Argumentos da linha de comandos | Cumprido: nome com um ou vários argumentos e erro sem nome |
| EX02 | Ler, escrever, atualizar e eliminar ficheiros | Cumprido: fs e persistência JSON |
| EX03 | JSON: add, list, search, update e remove | Cumprido: cinco comandos e UUID |
| EX04 | HTTP, diferentes URLs e métodos, sem Express | Cumprido: node:http, GET/POST e respostas de erro |
| EX05 | Express, GET, JSON e status codes | Cumprido: rotas GET, JSON, 200 e 404 |
| EX06 | GET /api/books e GET /api/books/:id | Cumprido: listagem, consulta e 404 |
| EX07 | GET, POST, PUT, PATCH e DELETE | Cumprido: CRUD e distinção PUT/PATCH |
| EX08 | Logging, autenticação simulada e validação | Cumprido: três middlewares |
| EX09 | Tabelas books, authors e categories | Cumprido: tabelas, dados e chaves estrangeiras |
| EX10 | Conexão SQL, pool, queries e parâmetros | Cumprido: pg.Pool, joins e parâmetros $1 |
| EX11 | Username/email, password, validação e hashing | Cumprido: validação, duplicados e scrypt com salt |
| EX12 | POST /api/auth/register e /api/auth/login | Cumprido: registo/login e persistência |
| README | Identificação, módulo, exercícios, descrições e decisões | Cumprido |
| Bónus | Critérios e pesos oficiais | Por confirmar: lista e grelha não fornecidas |

Extras existentes: pesquisa sem distinguir maiúsculas e UUID (EX03), erros HTTP e limite do body (EX04), filtros combinados (EX06), Location e validação PUT/PATCH (EX07), relações e restrições SQL (EX09), queries parametrizadas (EX10), duplicados, salt aleatório e persistência (EX11/12). São funcionalidades verificáveis, mas não se atribuem pontos de bónus sem o respetivo enunciado.

Pontuação potencial na escala **0–26**: não calculável com rigor sem os pesos por exercício, documentação e bónus. Os **12/12 requisitos funcionais fornecidos estão cumpridos**; isto não equivale a uma nota de 26/26. Não se inventam pesos nem se garante a classificação máxima.

## Preparação

É necessário Node.js 22 ou superior e npm. No terminal PowerShell do VS Code, na pasta `m05`:

```powershell
npm.cmd install
npm.cmd test
```

As dependências estão num único `package.json` na raiz; os exercícios encontram-nas automaticamente. `npm.cmd` evita problemas com a política de execução do PowerShell. Não é necessário instalar Express globalmente. O ficheiro `package-lock.json` fixa as versões instaladas; depois da primeira instalação também podes usar `npm.cmd ci`.

## Exercícios e execução

Executa os comandos a partir da raiz. Cada servidor ocupa o terminal até premires **Ctrl+C**. Podes abrir vários terminais porque as portas são diferentes.

| Exercício | O que faz | Comando | Porta |
| --- | --- | --- | --- |
| EX01 | Saudação com nome recebido nos argumentos | `node ex01/app.js "Hugo Nunes"` | — |
| EX02 | Ler, escrever, acrescentar e eliminar dados JSON com fs | `node ex02/app.js read` | — |
| EX03 | Gestor de livros persistente com UUID | `node ex03/app.js list` | — |
| EX04 | Servidor nativo node:http com GET e POST | `node ex04/app.js` | 3004 |
| EX05 | Primeira API Express e estado de saúde | `node ex05/app.js` | 3005 |
| EX06 | Listar e consultar livros, com filtros | `node ex06/app.js` | 3006 |
| EX07 | CRUD em memória com validação | `node ex07/app.js` | 3007 |
| EX08 | Middlewares de registo, autenticação simulada e validação | `node ex08/app.js` | 3008 |
| EX09 | Tabelas SQL relacionadas e dados de exemplo | Executar `ex09/schema.sql` no PostgreSQL | 5432 (BD) |
| EX10 | API Express ligada ao PostgreSQL | `node ex10/app.js` | 3010 |
| EX11 | Registo com validação, duplicados e hash scrypt | `node ex11/app.js` | 3011 |
| EX12 | Registo e login com utilizadores persistentes | `node ex12/app.js` | 3012 |

### EX01 — First Node Program

```powershell
node ex01/app.js "Hugo Nunes"
node ex01/app.js Hugo Nunes
node ex01/app.js
```

Os dois primeiros comandos mostram a saudação completa. O último explica a utilização e termina com código 1.

### EX02 — File System

```powershell
node ex02/app.js write "Livros para a feira do bairro"
node ex02/app.js read
node ex02/app.js update "Levar também livros infantis"
node ex02/app.js read
node ex02/app.js delete
node ex02/app.js read
```

`write` cria ou substitui `ex02/data.json`; `update` acrescenta uma linha ao campo `text`; `delete` elimina o ficheiro. O último comando mostra uma mensagem de ficheiro inexistente. Argumentos em falta também são tratados.

### EX03 — JSON Data Manager

```powershell
node ex03/app.js add "O Jardim da Escola" "Hugo Nunes"
node ex03/app.js list
node ex03/app.js search "jardim"
node ex03/app.js update ID_DO_LIVRO "O Jardim Renovado" "Ana Lopes"
node ex03/app.js remove ID_DO_LIVRO
```

Substitui `ID_DO_LIVRO` pelo UUID mostrado no `add` ou no `list`. Os dados ficam em `ex03/books.json`. A pesquisa ignora maiúsculas e procura parte do título. Atualizar ou eliminar um ID inexistente mostra um erro claro.

## Testar as APIs no Postman

Inicia o servidor respetivo, cria um pedido no Postman, escolhe o método e introduz a URL completa. Para enviar JSON, seleciona **Body → raw → JSON**; isto define `Content-Type: application/json`. Consulta o código HTTP e o corpo da resposta. Não é necessário enviar body nos GET ou DELETE.

### EX04 — HTTP Server

| Método | URL | Resultado |
| --- | --- | --- |
| GET | `http://localhost:3004/` | 200, apresentação |
| GET | `http://localhost:3004/about` | 200, informação |
| POST | `http://localhost:3004/messages` | 201, mensagem recebida |
| GET | `http://localhost:3004/inexistente` | 404 |
| GET | `http://localhost:3004/messages` | 405 e cabeçalho Allow |

Body do POST: `{"text":"Quero reservar um livro."}`. Experimenta `{}` ou JSON incompleto: 400. Um POST sem tipo JSON recebe 415; acima de 16 KiB recebe 413. Este servidor não usa Express.

### EX05 — First Express API

Faz GET a `http://localhost:3005/`, `http://localhost:3005/api/info` e `http://localhost:3005/health`: todos devolvem 200 e JSON. Uma rota inexistente devolve 404.

### EX06 — Routes and Parameters

Faz GET a:

```text
http://localhost:3006/api/books
http://localhost:3006/api/books/1
http://localhost:3006/api/books/999
http://localhost:3006/api/books?title=horta
http://localhost:3006/api/books?category=Natureza
http://localhost:3006/api/books?title=horta&category=Natureza
```

O ID 999 recebe 404. Os filtros combinam-se, procuram partes das palavras e ignoram maiúsculas; uma lista sem resultados devolve `[]` com 200.

### EX07 — CRUD API

Base: `http://localhost:3007/api/books`.

1. GET à base para listar; GET a `/1` para consultar.
2. POST à base com o JSON abaixo: 201 e cabeçalho `Location` com o URL do novo livro.
3. PUT ao URL criado com todos os três campos: 200; omitir algum recebe 400.
4. PATCH ao URL criado com `{"title":"A Praça Renovada"}`: 200; mantém autor e categoria.
5. DELETE ao URL criado: 204 sem corpo. Um GET posterior recebe 404.

```json
{"title":"A Praça do Bairro","author":"Hugo Nunes","category":"Contos"}
```

Campos desconhecidos, valores que não sejam texto, textos vazios ou PATCH vazio recebem 400. O ID é atribuído pelo servidor e não pode ser alterado pelo cliente.

### EX08 — Middleware

GET `http://localhost:3008/public` é público. GET `http://localhost:3008/api/profile` sem autenticação recebe 401. No separador **Headers**, adiciona `Authorization` com valor `Bearer aula-hugo`: recebe 200. Também podes escolher **Authorization → Bearer Token** e introduzir apenas `aula-hugo`.

POST `http://localhost:3008/api/books`, com o mesmo token e o JSON do EX07, recebe 201. Com `{}` recebe 400; sem token recebe 401. Cada pedido aparece no terminal com método e caminho. O token é fixo para demonstrar o middleware; esta rota apenas valida e confirma os dados, não os guarda.

## EX09 e EX10 — PostgreSQL no Windows

1. Instala PostgreSQL para Windows a partir de [postgresql.org](https://www.postgresql.org/download/windows/), incluindo servidor, ferramentas de linha de comandos e, se quiseres, pgAdmin. Define uma password para `postgres` e mantém a porta 5432.
2. Confirma que o serviço PostgreSQL está em execução na aplicação **Serviços** do Windows.
3. Se `psql` não for reconhecido, adiciona a pasta `C:\Program Files\PostgreSQL\<versão>\bin` ao PATH e abre um novo terminal. Em alternativa, usa o caminho completo com o operador `&` do PowerShell.
4. Na raiz do projeto, cria uma base de dados vazia e executa o script:

```powershell
psql -U postgres -h localhost -c "CREATE DATABASE m05;"
psql -U postgres -h localhost -d m05 -v ON_ERROR_STOP=1 -f ex09/schema.sql
psql -U postgres -h localhost -d m05 -c "SELECT * FROM books;"
Copy-Item ex10/.env.example ex10/.env
```

O `psql` pede a password local. O script destina-se a uma base vazia e não elimina tabelas existentes; uma segunda execução acusa tabelas já existentes. No pgAdmin podes criar a base `m05`, abrir **Query Tool**, carregar `ex09/schema.sql` e executá-lo. Se a execução falhar numa transação, executa `ROLLBACK;` antes de tentar novamente.

Edita `ex10/.env` e coloca os valores locais de PGHOST, PGPORT, PGDATABASE, PGUSER e PGPASSWORD. O Node carrega esse ficheiro pelo caminho do exercício; também aceita as mesmas variáveis definidas no ambiente. Não publiques passwords. Inicia:

```powershell
node ex10/app.js
```

No Postman:

| Método | URL | Resultado esperado com BD disponível |
| --- | --- | --- |
| GET | `http://localhost:3010/health` | 200, database connected |
| GET | `http://localhost:3010/api/books` | 200, livros com autor e categoria |
| GET | `http://localhost:3010/api/books?title=horta` | 200, lista filtrada |
| GET | `http://localhost:3010/api/books/1` | 200 |
| GET | `http://localhost:3010/api/books/999` | 404 |
| GET | `http://localhost:3010/api/books/abc` | 400 |

Se a ligação falhar, os pedidos à base devolvem 503 sem revelar credenciais. `pg.Pool` reutiliza ligações; os valores dos filtros e IDs são enviados como parâmetros `$1`, seguindo a [documentação de pg](https://node-postgres.com/features/queries).

## EX11 e EX12 — Registo e login

No EX11, POST `http://localhost:3011/api/auth/register`. No EX12, POST `http://localhost:3012/api/auth/register`. Body:

```json
{"username":"hugo","email":"hugo@example.com","password":"Aula2026!"}
```

O registo válido recebe 201. Repetir username ou email, mesmo com maiúsculas diferentes, recebe 409. O username aceita 3–30 letras sem acentos, números ou `_`; o email tem de ter formato válido; a password tem 8–128 caracteres. Um body inválido recebe 400. A resposta só contém mensagem, ID, username e email.

No EX12, POST `http://localhost:3012/api/auth/login`:

```json
{"email":"hugo@example.com","password":"Aula2026!"}
```

O login válido recebe 200. Password errada ou email não registado recebem exatamente 401 e `{"error":"Credenciais inválidas."}`. Argumentos ausentes recebem 400. JSON malformado recebe 400 no middleware. Todos os erros das APIs usam o formato `{"error":"mensagem"}`.

Para verificar a persistência, regista um utilizador, termina com Ctrl+C, volta a iniciar EX12 e repete o login. Cada exercício guarda o seu próprio `users.json`; um registo no EX11 não é partilhado com o EX12.

## Decisões principais

- Exemplos próprios e pequenos, com títulos de livros fictícios, e CommonJS (`require`) para facilitar a explicação em aula.
- `shared/` reúne apenas a configuração HTTP, os livros de exemplo, a validação e o registo/login usados por mais de um exercício. Cada pasta mantém o seu ponto de entrada.
- EX02/03 usam `fs` e JSON para persistir. EX06/07 usam dados em memória, repostos ao reiniciar. EX10 usa a BD do EX09. EX11/12 usam JSON persistente para permitir testar sem PostgreSQL.
- EX09 relaciona cada livro com um autor e uma categoria através de chaves estrangeiras; a base impede referências inexistentes.
- EX11/12 usam scrypt com salt aleatório de 16 bytes, conforme a [documentação do Node.js](https://nodejs.org/api/crypto.html#cryptoscryptsyncpassword-salt-keylen-options). Apenas salt e hash ficam no disco, nunca a password original. A comparação usa `timingSafeEqual`. Não é criado token ou sessão: o objetivo do EX12 é verificar as credenciais.
- As operações síncronas sobre JSON e scrypt mantêm o código simples para uma aplicação didática local, com uma instância por exercício. Para vários processos/utilizadores simultâneos seria necessário armazenamento transacional e operações assíncronas.
- `node_modules`, ficheiros `.env` e dados locais gerados ficam excluídos do Git; `.env.example` contém apenas exemplos. Nada foi publicado no GitHub.

## Verificação local

Os testes funcionais em `tests/exercises.test.js` usam servidores HTTP locais em portas temporárias e dados em pastas temporárias. Não alteram os ficheiros de dados dos exercícios. Executa `npm.cmd test` para os repetir.

O resultado efetivo da execução e as limitações de PostgreSQL estão registados em `TESTES.md`.

### Teste de integração PostgreSQL

Configura as credenciais locais em `ex10/.env` (sem espaços no nome) e executa todos os testes, incluindo PostgreSQL:

```powershell
$env:M05_POSTGRES_TESTS="1"
npm.cmd test
Remove-Item Env:M05_POSTGRES_TESTS
```

O teste executa o SQL do EX09 num esquema temporário, verifica as chaves estrangeiras e testa a API EX10 com PostgreSQL real. Requer permissão para criar esquemas; termina com `ROLLBACK`, sem alterar as tabelas existentes. Por omissão, `npm.cmd test` assinala esta integração como ignorada.

Na execução final de 05/12/2026, os nove grupos passaram, incluindo a integração PostgreSQL, sem falhas nem testes ignorados. As credenciais válidas tinham sido guardadas em `. env` (com espaço); foram copiadas para `.env`, o ficheiro esperado pelo EX10. A base `m05` contém as três tabelas e dois registos em cada uma; foram confirmadas as chaves estrangeiras e as consultas HTTP aos dados existentes. Não foi necessário alterar o código dos exercícios nem os dados existentes. Ambos os ficheiros locais estão excluídos do Git; mantém apenas `.env.example` com valores fictícios. Esta pasta não contém repositório `.git`, pelo que não foi possível verificar o histórico ou ficheiros anteriormente publicados.
