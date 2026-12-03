# Alves Jacob Law Firm · proposta de site

Proposta da Concept Agência para https://www.alvesjacob.com/. HTML, CSS e JS estáticos, sem build.

No ar: https://guleite.github.io/alves-jacob/

## Rodar

Servidor local na porta 5208 (configuração `alves-jacob` em `.claude/launch.json`).

- Pular a abertura animada: `index.html?sem-intro`
- Forçar idioma: `index.html?lang=en` ou `?lang=pt`. Sem o parâmetro, vale a última escolha do visitante e depois o idioma do navegador.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | Página inteira. O texto em português fica no HTML, com chaves `data-i18n`. |
| `assets/js/i18n-en.js` | Texto em inglês, com as mesmas chaves. Toda chave nova no HTML precisa entrar aqui. |
| `assets/js/main.js` | Idioma, rolagem suave (Lenis), menu, áreas, Atlântico fixado, passos, perguntas, botão flutuante. |
| `assets/js/ondas.js` | Os três canvas de ondas: abertura do hero, mar do Atlântico e fundo do contato. |
| `assets/js/ficha.js` | Popup "Ficha do caso", que qualifica o contato e abre o WhatsApp. |
| `privacidade.html` | Política de privacidade (LGPD), em português e inglês. |
| `_fontes/` | Imagens originais do site do cliente. Não publicar (está no `.gitignore`). |
| `NOTAS.md` | Argumentos de venda e itens a confirmar. Fica só na máquina (está no `.gitignore`). |

## Onde trocar

| O quê | Onde |
|---|---|
| Número do WhatsApp | `assets/js/ficha.js`, `AJ_WHATSAPP`, e o link `wa.me` no contato do `index.html` |
| Destino extra do lead (CRM, planilha) | `assets/js/ficha.js`, `AJ_LEAD_ENDPOINT`. Vazio = só WhatsApp. Recebe JSON por POST. |
| Telefones, endereços e e-mail | `index.html`, seções Atlântico e Contato |
| Foto do sócio | `assets/img/alessandro.webp` |

## Publicação

GitHub Pages, branch `main`, raiz. `noindex` nas duas páginas e `robots.txt` bloqueando tudo, por ser proposta. Retirar os dois quando virar o site oficial.

Depois de editar CSS ou JS, aumente o `?v=` nas referências de `index.html` e `privacidade.html`.
