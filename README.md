# MVP Material

Aplicação web estática para gerar folhas de atividades em formato A4 personalizadas a partir de uma lista de nomes de alunos.

## Aplicação de Uso

Resolve o trabalho repetitivo de montar manualmente folhas individuais de treino de escrita e coordenação motora para turmas de educação infantil.

- **Entrada:** lista de nomes (um por linha) e parâmetros de formatação na barra lateral.
- **Saída:** pré-visualização A4 paginada em tempo real e impressão direta pelo navegador (`window.print()`).

## Arquitetura e Técnicas da Lógica

Projeto em HTML5, CSS3 e JavaScript Vanilla, sem etapa de build.

```text
├── assets/
│   └── logo.png     # Marca e favicon
├── index.html       # Estrutura semântica (preview A4 + sidebar com accordions)
├── tokens.css       # Variáveis visuais (claro padrão e [data-theme="dark"])
├── style.css        # Layout responsivo, folha A4 e regras @media print
└── script.js        # Estado em memória, eventos e renderização do preview
```

**Dependências externas (CDN):** Google Fonts (`Big Shoulders`, `Bricolage Grotesque`, `Geist Mono`, `Comic Neue`, `Quicksand`) e Phosphor Icons (`2.1.1`).

**Principais mecanismos em `script.js`:**
- **Estado centralizado:** um único objeto `state` controla template ativo, lista de alunos, layout da folha (`1` ou `2` alunos, retrato ou paisagem), estilo/tamanho do nome (`18px` a `48px`), linhas (`1` a `10`), marcadores (`1` a `20`), página atual e zoom (`30%` a `150%`).
- **Parsing e paginação:** a lista colada no `textarea` passa por `split('\n')`, `trim` e remoção de linhas vazias. A paginação calcula `Math.ceil(total / perPage)` e fatia a lista com `slice()` antes de renderizar os cartões da folha.
- **Templates e visibilidade condicional:** `updateSidebarVisibility()` exibe o bloco de linhas apenas no template `nome-com-linha` e o bloco de marcadores apenas em `marcadores`; o template `pontilhados` renderiza 5 círculos numerados.
- **Sincronização e segurança:** o controle de quantidade de marcadores sincroniza slider e input numérico bidirecionalmente (`syncMarkerCount()`). Os nomes inseridos passam por `escapeHtml()` antes da injeção no DOM.
- **Impressão e tema:** `@media print` oculta a interface e isola `.a4-sheet` sem escala nem sombras. O tema escuro alterna o atributo `data-theme="dark"` no elemento `html` com persistência em `localStorage`.

## Execução Local

**Pré-requisitos:** navegador atualizado. Não requer Node.js, banco de dados nem arquivo `.env`.

Abra `index.html` diretamente no navegador ou suba um servidor estático na raiz do diretório:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000` e cole nomes fictícios no campo **Alunos** (por exemplo: `Student 01`, `Student 02`, `Student 03`) para testar paginação, templates e impressão.
