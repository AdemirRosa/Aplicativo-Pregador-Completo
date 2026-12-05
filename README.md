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
- Caderno pessoal de referências bíblicas.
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
- Bíblia integrada com versões licenciadas ou de domínio público.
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
