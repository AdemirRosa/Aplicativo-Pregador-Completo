# Meu Púlpito

Aplicativo pessoal para organizar mensagens, estudos bíblicos e a preparação para ministrações.

## Plataformas

- PWA responsiva para Android, iPhone/iPad, tablets e Windows.
- Pode ser instalada pelo navegador compatível.
- Interface adaptável para celular, tablet e computador.
- Recursos principais da PWA funcionam offline depois do primeiro carregamento.

## Recursos da versão inicial

- Biblioteca pessoal de mensagens e estudos.
- Editor de esboços com introdução, tópicos, versículos, explicações, aplicações, ilustrações e conclusão.
- Modo pregação com navegação entre seções e cronômetro visual.
- Prévia de apresentação em slides.
- Catálogo das seis traduções solicitadas (ARC, ARA, NVI, NBV, ACF e NVT), com seleção persistente da versão principal.
- Leitor bíblico conectado à API aberta Midvash: lista de livros, navegação por capítulos, busca por referência, filtro de palavras no capítulo, comparação entre traduções abertas e favoritos.
- Traduções abertas identificadas no leitor: Bíblia Livre (Almeida 1819), Open Nova Bíblia Viva (ONBV), Bíblia Nova Versão de Acesso Livre (NVA) e Bíblia Portuguesa Mundial (BPM). A atribuição/licença retornada pelo provedor é exibida junto ao texto.
- Cache local dos livros e capítulos já consultados para leitura offline posterior.
- Caderno pessoal de referências bíblicas, identificando a tradução associada a cada anotação.
- Agenda de compromissos.
- Anotações pessoais.
- Backup e restauração em arquivo JSON.
- Dados salvos localmente no navegador/dispositivo.

## Publicação da versão PWA

A aplicação fica na pasta `web/`. O workflow **Publicar Meu Púlpito (PWA)** compila a aplicação e publica o conteúdo de `web/dist` no GitHub Pages quando há alterações na pasta `web/` ou quando o workflow é executado manualmente.

Depois que o GitHub Pages estiver habilitado para usar **GitHub Actions**, a publicação ficará disponível em:

https://ademirrosa.github.io/Aplicativo-Pregador-Completo/

## Recursos planejados

- Sincronização em nuvem entre dispositivos.
- Projeção sincronizada por QR Code/código de pareamento.
- Integração autorizada das edições exatas ARC, ARA, NVI, NBV, ACF e NVT. O leitor não substitui essas edições por traduções livres; cada uma será ativada após confirmação de licença e fonte autorizada.
- Pesquisa textual em toda a Bíblia, além do filtro por capítulo já disponível.
- Assistente para estruturar apresentações.
- Importação e exportação de apresentações.

## Versão Android nativa anterior

A pasta `app/` mantém a primeira versão Android nativa, com armazenamento local e workflow próprio para gerar APK de teste.

Para compilar o APK:
1. Abra a aba **Actions** do repositório.
2. Execute **Compilar APK Android**.
3. Baixe o artefato **Pregador-Completo-debug** após a conclusão.

## Privacidade

Na versão PWA inicial, mensagens, agenda, anotações e referências ficam armazenadas localmente no navegador do dispositivo. Faça backups periódicos em **Configurações**. A sincronização em nuvem será implementada em uma etapa posterior.
