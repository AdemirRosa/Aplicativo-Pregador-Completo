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
- Catálogo das seis traduções solicitadas (ARC, ARA, NVI, NBV, ACF e NVT), com situação de licenciamento, titular identificado e links oficiais para consulta ou pedido de autorização. As edições protegidas só serão ativadas no leitor após a confirmação da licença e de uma fonte autorizada.
- A edição Biblica® Open Nova Bíblia Viva 2007 (ONBV) está disponível separadamente no leitor, identificada com seu título e sigla corretos. A fonte oficial Open.Bible informa a licença Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional (CC BY-SA 4.0), copyright © 2007, 2010 Biblica, Inc. O aplicativo exibe os créditos e o link para a fonte junto à leitura. A licença exige preservar título e avisos de direitos autorais; adaptações devem indicar as alterações e ser compartilhadas sob a mesma licença. ONBV não é apresentada como se fosse automaticamente idêntica a outra edição comercial chamada NBV.
- Leitor bíblico conectado à API aberta Midvash: lista de livros, navegação por capítulos, busca por referência, filtro de palavras no capítulo, comparação entre traduções abertas e favoritos.
- Pesquisa textual em toda a Bíblia usando a edição Bíblia Livre (BLIVRE), identificada como domínio público no catálogo de origem; os resultados mostram livro, capítulo e versículo e podem iniciar um estudo temático.
- Biblioteca de estudos bíblicos organizada por tema, referência e método, com edição, busca e conversão de estudo em esboço de pregação.
- Assistente de estudo: prepara um roteiro de pesquisa para copiar no ChatGPT; a resposta pode ser colada no estudo e guardada no dispositivo.
- Traduções abertas identificadas no leitor: Bíblia Livre (Almeida 1819), Biblica® Open Nova Bíblia Viva 2007 (ONBV), Bíblia Nova Versão de Acesso Livre (NVA) e Bíblia Portuguesa Mundial (BPM). Para ONBV, o leitor apresenta também o crédito e a licença CC BY-SA 4.0 com link para a fonte oficial.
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
- Integração autorizada das edições exatas ARC, ARA, NVI, NBV, ACF e NVT. ARC/ARA/NVT constam no catálogo da API.Bible sob licença Standard, sujeita ao plano e aos termos; a NVI exige consulta específica à Biblica; a NBV original não deve ser confundida com a edição aberta ONBV; a ACF tem limites de citação publicados pela SBTB. A leitura integral de cada edição só será ativada com licença adequada.
- A Biblica informa que licenças para a Bíblia completa ou Novo Testamento são concedidas apenas a entidades legais registradas, não a indivíduos. A política também exige licença expressa para qualquer uso de conteúdo Biblica conectado a IA; como o Meu Púlpito possui assistente de IA, a autorização precisa contemplar esse recurso.
- Integração autorizada das edições exatas ARC, ARA, NVI, NBV, ACF e NVT. O leitor não substitui essas edições por traduções livres; cada uma será ativada após confirmação de licença e fonte autorizada.
- Integração direta com API de IA dentro do aplicativo, após configurar um serviço de backend seguro; a versão atual prepara o prompt e abre o ChatGPT, sem armazenar chaves de API.
- Assistente para estruturar apresentações.
- Importação e exportação de apresentações.

## Versão Android nativa anterior

A pasta `app/` mantém a primeira versão Android nativa, com armazenamento local e workflow próprio para gerar APK de teste.

Para compilar o APK:
1. Abra a aba **Actions** do repositório.
2. Execute **Compilar APK Android**.
3. Baixe o artefato **Pregador-Completo-debug** após a conclusão.

## Privacidade

Na versão PWA inicial, mensagens, agenda, anotações, estudos e referências ficam armazenados localmente no navegador do dispositivo. A pesquisa bíblica envia o termo digitado ao serviço público ABíbliaDigital para consultar a versão BLIVRE. O assistente de estudo abre o ChatGPT em outra aba e copia o roteiro preparado; a resposta só é guardada no Meu Púlpito quando o usuário a cola e salva. Faça backups periódicos em **Configurações**. A sincronização em nuvem será implementada em uma etapa posterior.
