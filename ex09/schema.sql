-- Executar numa base de dados m05 vazia. A transação evita alterações parciais.
BEGIN;
CREATE TABLE authors (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(120) NOT NULL CHECK (length(trim(name)) > 0)
);
CREATE TABLE categories (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE CHECK (length(trim(name)) > 0)
);
CREATE TABLE books (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title VARCHAR(200) NOT NULL CHECK (length(trim(title)) > 0),
  author_id INTEGER NOT NULL REFERENCES authors(id),
  category_id INTEGER NOT NULL REFERENCES categories(id)
);
INSERT INTO authors (name) VALUES ('Ana Lopes'), ('Rui Costa');
INSERT INTO categories (name) VALUES ('Natureza'), ('Aventura');
INSERT INTO books (title, author_id, category_id)
VALUES ('A Horta da Avó', 1, 1), ('Viagem de Comboio', 2, 2);
COMMIT;
