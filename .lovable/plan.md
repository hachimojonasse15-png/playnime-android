# Completar a página Account do PlayNime

## Resultado
- Criar uma página `/account` funcional, mantendo o visual escuro do PlayNime.
- Ligar o botão Account do catálogo à nova página.
- Guardar localmente nome, username, avatar, fundo, idiomas, legendas e preferências até o cadastro ser fornecido.

## Funcionalidades
- Editar e guardar perfil com validação e confirmação visual.
- Alternar PIN, legendas, dados móveis e notificações.
- Abrir e selecionar áudio e idioma de legendas.
- Criar páginas internas completas para email, palavra-passe, privacidade, ajuda, termos e política.
- Fazer Log Out limpar os dados locais e apresentar claramente o estado desconectado; a autenticação real será ligada depois ao código de cadastro.
- Permitir fechar painéis pelo botão voltar e pela tecla Escape.

## Avatares e fundos
- Buscar personagens e capas diretamente do AniList, organizados por anime.
- Exibir muitos animes em carregamento progressivo, em vez de uma lista curta fixa.
- Usar imagens nítidas dos personagens com enquadramento que mostre rosto e parte do corpo.
- Organizar fundos em grade consistente, com título do anime, seleção visível e carregamento/erro tratados.

## Verificação
- Testar edição, seleções, interruptores, ajuda, privacidade e saída.
- Conferir visualmente em telemóvel e desktop.
- Confirmar que a página e o catálogo continuam sem erros.

## Nota técnica
- Esta etapa não cria autenticação. Email/Google/palavra-passe serão conectados quando o código de cadastro chegar, evitando implementar um fluxo incompatível agora.
