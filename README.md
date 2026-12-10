# Startup em Campo

[Abra o site no GitHub Pages](https://gmbueno.github.io/startup-em-campo/).

Simulados de múltipla escolha e flashcards em português para praticar decisões de startup. São 100 perguntas e 100 flashcards em oito trilhas, com sessões de cinco itens ou da trilha inteira. O progresso e a fila de revisão ficam no navegador.

## Conteúdo

Os exercícios são originais e usam situações fictícias. As explicações apontam para os [ensaios de Paul Graham](https://paulgraham.com/articles.html), as [aulas da Startup School](https://www.ycombinator.com/blog/startup-school-videos) e outros textos da [Y Combinator](https://www.ycombinator.com/library/). O [catálogo de fontes](https://gmbueno.github.io/startup-em-campo/#fontes) apresenta os 34 materiais usados. Este é um projeto independente.

## Rodar localmente

O site é estático e não precisa instalar dependências. Na raiz do repositório, rode:

```sh
python3 -m http.server 8000
```

Abra [localhost na porta 8000](http://localhost:8000/). Para editar os exercícios, use `conteudo.mjs`. Cada entrada vincula uma pergunta e um flashcard a uma fonte.

As famílias Bricolage Grotesque e DM Sans são distribuídas sob a SIL Open Font License. As licenças estão em `assets/`.
