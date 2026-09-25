# Corrigir o catálogo de anime

## Alterações
- Substituir a página vazia pelo catálogo enviado, adaptado ao projeto atual.
- Reforçar a consulta e o filtro para aceitar somente anime japonês nos formatos TV, ONA e OVA.
- Bloquear recaps, especiais promocionais, conteúdo infantil, desenhos ocidentais e títulos/versões chibi.
- Exigir um título oficial em inglês e exibi-lo sobre cada capa.
- Preservar as abas, ordenação, carregamento contínuo e navegação visual da página.
- Ajustar a aparência para celular e incluir os metadados próprios da PlayNime.

## Detalhes técnicos
- A listagem continuará usando a API pública AniList.
- O filtro combinará país, formato, gêneros, tags e palavras-chave, evitando depender apenas do nome do título.
- Itens sem título inglês não serão exibidos, para garantir que todas as capas tenham identificação em inglês.
