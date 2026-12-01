# Convite Digital · página de vendas

Site estático (HTML, CSS e JS puro). Não precisa instalar nada.
A versão anterior está em `Downloads/convite-digital-site-versao-1`.

## Rodar no computador
1. Abra a pasta no VS Code.
2. Instale a extensão "Live Server" e clique em "Go Live".

## Estrutura
- `index.html`: conteúdo (abertura com o convite de exemplo, festas + modelos, valor, contato).
- `css/style.css`: visual geral. Cores no bloco `:root`, no topo.
- `css/demo.css`: abertura e o convite de exemplo (os 3 temas ficam no começo do arquivo).
- `js/main.js`: WhatsApp, filtro por festa, botão de copiar número.
- `js/demo.js`: regras do convite de exemplo e os textos de cada tema (objeto `TEMAS`).
- `js/demo-animacoes.js`: animações de dentro do convite (troca de tela, deslizar, confete...).
- `js/animacoes.js`: animações da página (entrada, galeria, filtro, preço).

## O que editar
- **Preço:** em `index.html`, procure `TROQUE O VALOR AQUI`. Mude só o número.
- **WhatsApp:** no topo de `js/main.js` (`WHATSAPP` e `TELEFONE_VISIVEL`) e o número escrito no fim do `index.html`.
- **Velocidade das animações:** bloco `AJUSTES` no topo de `js/animacoes.js`.

## Modelos
Os 8 modelos da galeria são **demonstrações desenhadas em código**, com nomes fictícios.
Troque pelos seus convites reais assim que puder:

- Cada modelo é um `<li class="modelo">` no `index.html`.
- `data-nicho` define a festa: `aniversario`, `bebe` ou `revelacao`. A contagem nos botões é automática.
- Para usar um print real, apague o conteúdo de dentro de `<div class="tela ...">` e coloque
  `<img src="img/nome-do-modelo.jpg" alt="">` (print vertical, de celular).
- Os 3 celulares da abertura copiam modelos da galeria: mude `data-copia="safari"` para o id do modelo (sem o `m-`).
- Não use prints com nome, telefone ou chave Pix de clientes de verdade sem autorização.

## Animações
Feitas com GSAP (carregado de cdnjs). Se o GSAP não carregar, o site funciona sem animação.
Quem ativou "reduzir movimento" no celular ou no computador vê a página pronta, sem animar.

## Publicar (Netlify)
Arraste a pasta inteira em app.netlify.com/drop. Depois, em "Domain management", aponte seu domínio.
