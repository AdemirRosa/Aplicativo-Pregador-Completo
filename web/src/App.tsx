import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import {
  ArrowLeft, BookMarked, BookOpen, CalendarDays, CheckCircle2, ChevronLeft,
  ChevronRight, Clock3, Download, FileText, Home, Library, Lightbulb,
  MonitorPlay, NotebookPen, Pause, Play, Plus, Presentation, RotateCcw,
  Search, Settings, Trash2, Upload, X
} from 'lucide-react';

type Page = 'home' | 'messages' | 'editor' | 'bible' | 'agenda' | 'notes' | 'settings' | 'preach' | 'slides';
type Topic = { id: string; title: string; verse: string; explanation: string; application: string; illustration: string };
type Message = {
  id: string; title: string; reference: string; date: string; category: string;
  introduction: string; topics: Topic[]; conclusion: string; notes: string; updatedAt: string;
};
type AgendaEvent = { id: string; title: string; date: string; time: string; place: string; messageId: string };
type Note = { id: string; title: string; content: string; updatedAt: string };
type SavedVerse = { id: string; reference: string; text: string; note: string; version?: string };

const KEYS = { messages: 'meu-pulpito-messages-v1', events: 'meu-pulpito-events-v1', notes: 'meu-pulpito-notes-v1', verses: 'meu-pulpito-verses-v1' };
const BIBLE_VERSION_KEY = 'meu-pulpito-bible-version-v1';
const BIBLE_VERSIONS = [
  { id: 'ARC', name: 'Almeida Revista e Corrigida', owner: 'Sociedade Bíblica do Brasil', access: 'A API.Bible lista esta tradução sob licença padrão. É necessário contratar/aceitar a licença aplicável antes de exibir o texto.', status: 'Licença padrão necessária' },
  { id: 'ARA', name: 'Almeida Revista e Atualizada', owner: 'Sociedade Bíblica do Brasil', access: 'A API.Bible lista esta tradução sob licença padrão. É necessário contratar/aceitar a licença aplicável antes de exibir o texto.', status: 'Licença padrão necessária' },
  { id: 'NVI', name: 'Nova Versão Internacional', owner: 'Biblica, Inc.', access: 'A API.Bible indica licença exclusiva para a NVI em português. A autorização deve ser negociada diretamente com a Biblica.', status: 'Autorização específica necessária' },
  { id: 'NBV', name: 'Nova Bíblia Viva', owner: 'Direitos da edição a confirmar', access: 'Existe uma edição aberta chamada Biblica® Open Nova Bíblia Viva (ONBV). Ela não deve ser tratada automaticamente como idêntica à edição NBV solicitada; precisamos confirmar a edição e os termos antes de ativá-la.', status: 'Confirmar edição e licença' },
  { id: 'ACF', name: 'Almeida Corrigida Fiel', owner: 'Sociedade Bíblica Trinitariana do Brasil', access: 'Ainda precisamos confirmar uma fonte de texto e a autorização de uso desta edição no aplicativo.', status: 'Fonte e autorização a confirmar' },
  { id: 'NVT', name: 'Nova Versão Transformadora', owner: 'Tyndale House Publishers / Editora Mundo Cristão', access: 'A API.Bible lista esta tradução sob licença padrão. É necessário contratar/aceitar a licença aplicável antes de exibir o texto.', status: 'Licença padrão necessária' }
] as const;
const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const today = () => new Date().toISOString().slice(0, 10);
function loadData<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}
function blankTopic(): Topic {
  return { id: makeId(), title: '', verse: '', explanation: '', application: '', illustration: '' };
}
function blankMessage(): Message {
  return { id: makeId(), title: '', reference: '', date: today(), category: 'Sermão', introduction: '', topics: [blankTopic()], conclusion: '', notes: '', updatedAt: new Date().toISOString() };
}
function formatDate(value: string) {
  if (!value) return 'Sem data';
  return new Date(value + 'T12:00:00').toLocaleDateString('pt-BR');
}
function Button({ children, onClick, variant = 'primary', className = '', type = 'button', disabled = false }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; className?: string; type?: 'button' | 'submit'; disabled?: boolean;
}) {
  return <button type={type} disabled={disabled} className={'button button-' + variant + ' ' + className} onClick={onClick}>{children}</button>;
}

const navItems: { id: Page; label: string; icon: ReactNode }[] = [
  { id: 'home', label: 'Início', icon: <Home size={19} /> },
  { id: 'messages', label: 'Minhas mensagens', icon: <FileText size={19} /> },
  { id: 'bible', label: 'Bíblia e referências', icon: <BookOpen size={19} /> },
  { id: 'agenda', label: 'Agenda', icon: <CalendarDays size={19} /> },
  { id: 'notes', label: 'Anotações', icon: <NotebookPen size={19} /> }
];

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [messages, setMessages] = useState<Message[]>(() => loadData(KEYS.messages, []));
  const [events, setEvents] = useState<AgendaEvent[]>(() => loadData(KEYS.events, []));
  const [notes, setNotes] = useState<Note[]>(() => loadData(KEYS.notes, []));
  const [verses, setVerses] = useState<SavedVerse[]>(() => loadData(KEYS.verses, []));
  const [selectedBibleVersion, setSelectedBibleVersion] = useState<string>(() => localStorage.getItem(BIBLE_VERSION_KEY) || 'ARC');
  const [draft, setDraft] = useState<Message | null>(null);
  const [activeMessageId, setActiveMessageId] = useState('');
  const [search, setSearch] = useState('');
  const [duration, setDuration] = useState(30);
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState(today());
  const [eventTime, setEventTime] = useState('');
  const [eventPlace, setEventPlace] = useState('');
  const [eventMessageId, setEventMessageId] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [verseRef, setVerseRef] = useState('');
  const [verseText, setVerseText] = useState('');
  const [verseNote, setVerseNote] = useState('');

  useEffect(() => { localStorage.setItem(KEYS.messages, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem(KEYS.events, JSON.stringify(events)); }, [events]);
  useEffect(() => { localStorage.setItem(KEYS.notes, JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem(KEYS.verses, JSON.stringify(verses)); }, [verses]);
  useEffect(() => { localStorage.setItem(BIBLE_VERSION_KEY, selectedBibleVersion); }, [selectedBibleVersion]);
  useEffect(() => {
    if (!timerRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft(value => {
        if (value <= 1) { setTimerRunning(false); return 0; }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning]);

  const activeMessage = messages.find(item => item.id === activeMessageId) ?? null;
  const filteredMessages = useMemo(() => messages.filter(item => {
    const q = search.toLocaleLowerCase('pt-BR');
    return item.title.toLocaleLowerCase('pt-BR').includes(q) || item.reference.toLocaleLowerCase('pt-BR').includes(q);
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [messages, search]);
  const upcomingEvents = useMemo(() => [...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [events]);
  const selectedBibleInfo = BIBLE_VERSIONS.find(version => version.id === selectedBibleVersion) ?? BIBLE_VERSIONS[0];
  const pageTitle: Record<Page, string> = {
    home: 'Painel inicial', messages: 'Minhas mensagens', editor: draft?.id && messages.some(m => m.id === draft.id) ? 'Editar mensagem' : 'Nova mensagem',
    bible: 'Bíblia e referências', agenda: 'Agenda de pregações', notes: 'Minhas anotações', settings: 'Configurações',
    preach: 'Modo pregação', slides: 'Apresentação'
  };

  function openNewMessage() { setDraft(blankMessage()); setPage('editor'); }
  function openEditor(item: Message) { setDraft({ ...item, topics: item.topics.map(topic => ({ ...topic })) }); setPage('editor'); }
  function saveDraft() {
    if (!draft || !draft.title.trim()) return;
    const saved = { ...draft, updatedAt: new Date().toISOString() };
    setMessages(current => current.some(item => item.id === saved.id) ? current.map(item => item.id === saved.id ? saved : item) : [saved, ...current]);
    setDraft(null);
    setPage('messages');
  }
  function updateDraft(patch: Partial<Message>) { setDraft(current => current ? { ...current, ...patch } : current); }
  function updateTopic(id: string, patch: Partial<Topic>) {
    setDraft(current => current ? { ...current, topics: current.topics.map(topic => topic.id === id ? { ...topic, ...patch } : topic) } : current);
  }
  function deleteMessage(id: string) {
    if (!window.confirm('Deseja excluir esta mensagem?')) return;
    setMessages(current => current.filter(item => item.id !== id));
    setEvents(current => current.map(event => event.messageId === id ? { ...event, messageId: '' } : event));
  }
  function beginPreaching(id: string) {
    const item = messages.find(message => message.id === id);
    if (!item) return;
    setActiveMessageId(id); setSectionIndex(0); setDuration(30); setSecondsLeft(30 * 60); setTimerRunning(false); setPage('preach');
  }
  function beginSlides(id: string) { setActiveMessageId(id); setSlideIndex(0); setPage('slides'); }
  function resetTimer(nextDuration = duration) { setTimerRunning(false); setDuration(nextDuration); setSecondsLeft(nextDuration * 60); }
  function exportBackup() {
    const data = { app: 'Meu Púlpito', version: 1, exportedAt: new Date().toISOString(), messages, events, notes, verses };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'meu-pulpito-backup.json'; link.click();
    URL.revokeObjectURL(url);
  }
  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.messages)) throw new Error('Arquivo inválido');
      setMessages(data.messages); setEvents(Array.isArray(data.events) ? data.events : []);
      setNotes(Array.isArray(data.notes) ? data.notes : []); setVerses(Array.isArray(data.verses) ? data.verses : []);
      window.alert('Backup restaurado com sucesso.');
    } catch { window.alert('Não foi possível ler esse backup.'); }
    event.target.value = '';
  }
  function addEvent() {
    if (!eventTitle.trim() || !eventDate) return;
    setEvents(current => [...current, { id: makeId(), title: eventTitle.trim(), date: eventDate, time: eventTime, place: eventPlace, messageId: eventMessageId }]);
    setEventTitle(''); setEventTime(''); setEventPlace(''); setEventMessageId('');
  }
  function addNote() {
    if (!noteTitle.trim() && !noteContent.trim()) return;
    setNotes(current => [{ id: makeId(), title: noteTitle.trim() || 'Anotação sem título', content: noteContent, updatedAt: new Date().toISOString() }, ...current]);
    setNoteTitle(''); setNoteContent('');
  }
  function addVerse() {
    if (!verseRef.trim() || !verseText.trim()) return;
    setVerses(current => [{ id: makeId(), reference: verseRef.trim(), text: verseText.trim(), note: verseNote.trim(), version: selectedBibleVersion }, ...current]);
    setVerseRef(''); setVerseText(''); setVerseNote('');
  }

  const sections = activeMessage ? [
    { title: 'Introdução', text: activeMessage.introduction || 'Adicione a introdução no editor da mensagem.' },
    ...activeMessage.topics.map(topic => ({ title: topic.title || 'Tópico', text: [topic.verse, topic.explanation, topic.application, topic.illustration].filter(Boolean).join('\n\n') || 'Sem conteúdo neste tópico.' })),
    { title: 'Conclusão', text: activeMessage.conclusion || 'Adicione a conclusão no editor da mensagem.' }
  ] : [];
  const slideItems = activeMessage ? [
    { title: activeMessage.title, text: activeMessage.reference },
    { title: 'Introdução', text: activeMessage.introduction },
    ...activeMessage.topics.map(topic => ({ title: topic.title || 'Tópico', text: [topic.verse, topic.explanation, topic.application].filter(Boolean).join('\n\n') })),
    { title: 'Conclusão', text: activeMessage.conclusion }
  ] : [];
  const timerPercent = duration > 0 ? secondsLeft / (duration * 60) : 1;
  const timerTone = timerPercent <= 0.2 ? 'timer-danger' : timerPercent <= 0.5 ? 'timer-warning' : 'timer-normal';
  const timerLabel = String(Math.floor(secondsLeft / 60)).padStart(2, '0') + ':' + String(secondsLeft % 60).padStart(2, '0');

  function renderHome() {
    return <div className="page-stack">
      <section className="welcome-card">
        <div className="welcome-copy">
          <span className="eyebrow">SEU ESPAÇO DE PREPARAÇÃO</span>
          <h2>Prepare a mensagem. <em>Cuide do propósito.</em></h2>
          <p>Organize seus estudos, guarde suas ideias e tenha tudo à mão quando chegar a hora de ministrar.</p>
          <Button onClick={openNewMessage}><Plus size={17} /> Criar mensagem</Button>
        </div>
        <div className="welcome-mark"><BookOpen size={74} strokeWidth={1.15} /><span>MEU PÚLPITO</span></div>
      </section>
      <section className="stats-grid">
        <div className="stat-card"><span>Mensagens salvas</span><strong>{messages.length}</strong><FileText size={20} /></div>
        <div className="stat-card"><span>Compromissos</span><strong>{events.length}</strong><CalendarDays size={20} /></div>
        <div className="stat-card"><span>Anotações</span><strong>{notes.length}</strong><NotebookPen size={20} /></div>
      </section>
      <div className="section-heading"><div><span className="eyebrow">ACESSO RÁPIDO</span><h3>O que você deseja fazer?</h3></div></div>
      <section className="quick-grid">
        <button className="quick-card" onClick={openNewMessage}><span className="quick-icon"><FileText /></span><strong>Nova mensagem</strong><small>Comece um novo esboço</small></button>
        <button className="quick-card" onClick={() => setPage('bible')}><span className="quick-icon"><BookOpen /></span><strong>Estudar referências</strong><small>Guarde textos e observações</small></button>
        <button className="quick-card" onClick={() => setPage('agenda')}><span className="quick-icon"><CalendarDays /></span><strong>Adicionar compromisso</strong><small>Organize sua agenda</small></button>
        <button className="quick-card" onClick={() => setPage('notes')}><span className="quick-icon"><Lightbulb /></span><strong>Anotar uma ideia</strong><small>Não perca uma inspiração</small></button>
      </section>
      <div className="content-columns">
        <section className="panel">
          <div className="section-heading"><div><span className="eyebrow">SEU CONTEÚDO</span><h3>Mensagens recentes</h3></div><button className="text-link" onClick={() => setPage('messages')}>Ver todas <ChevronRight size={15} /></button></div>
          {messages.length === 0 ? <EmptyState icon={<Library />} title="Sua biblioteca começa aqui" text="Crie sua primeira mensagem para organizar seus estudos neste espaço." /> :
            messages.slice().sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0,4).map(item =>
              <div className="list-row" key={item.id}><div className="list-icon"><FileText size={18} /></div><div className="list-main"><strong>{item.title}</strong><small>{item.reference || item.category} · {formatDate(item.date)}</small></div><button className="icon-button" onClick={() => openEditor(item)} aria-label="Abrir mensagem"><ChevronRight size={18} /></button></div>
            )}
        </section>
        <section className="panel">
          <div className="section-heading"><div><span className="eyebrow">PRÓXIMOS DIAS</span><h3>Agenda</h3></div><button className="text-link" onClick={() => setPage('agenda')}>Abrir agenda <ChevronRight size={15} /></button></div>
          {upcomingEvents.length === 0 ? <EmptyState icon={<CalendarDays />} title="Nenhum compromisso cadastrado" text="Adicione datas e locais das próximas ministrações." /> :
            upcomingEvents.slice(0,4).map(item => <div className="list-row" key={item.id}><div className="date-tile"><b>{item.date.slice(8,10)}</b><small>{new Date(item.date + 'T12:00:00').toLocaleDateString('pt-BR',{month:'short'})}</small></div><div className="list-main"><strong>{item.title}</strong><small>{item.time || 'Horário a definir'} · {item.place || 'Local não informado'}</small></div></div>)}
        </section>
      </div>
    </div>;
  }

  function renderMessages() {
    return <div className="page-stack">
      <div className="toolbar"><div className="search-box"><Search size={18} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por título ou referência..." /></div><Button onClick={openNewMessage}><Plus size={17} /> Nova mensagem</Button></div>
      {filteredMessages.length === 0 ? <EmptyState icon={<FileText />} title={search ? 'Nenhum resultado encontrado' : 'Ainda não há mensagens'} text={search ? 'Tente outro título ou referência bíblica.' : 'Crie uma mensagem para começar sua biblioteca pessoal.'} /> :
        <div className="message-grid">{filteredMessages.map(item => <article className="message-card" key={item.id}>
          <div className="message-card-top"><span className="category-pill">{item.category}</span><button className="icon-button danger-icon" onClick={() => deleteMessage(item.id)} aria-label="Excluir"><Trash2 size={17} /></button></div>
          <h3>{item.title}</h3><p className="message-reference">{item.reference || 'Sem referência bíblica'}</p>
          <p className="message-preview">{item.introduction || item.topics[0]?.explanation || 'Abra para continuar organizando esta mensagem.'}</p>
          <div className="message-card-footer"><small>Atualizada em {formatDate(item.date)}</small><div className="card-actions"><Button variant="secondary" onClick={() => openEditor(item)}>Editar</Button><Button onClick={() => beginPreaching(item.id)}><Play size={14} /> Pregar</Button></div></div>
          <button className="slide-link" onClick={() => beginSlides(item.id)}><Presentation size={15} /> Preparar apresentação</button>
        </article>)}</div>}
    </div>;
  }

  function renderEditor() {
    if (!draft) return <EmptyState icon={<FileText />} title="Nenhuma mensagem selecionada" text="Volte à biblioteca e escolha uma mensagem." />;
    return <div className="page-stack editor-page">
      <div className="editor-toolbar"><Button variant="ghost" onClick={() => setPage('messages')}><ArrowLeft size={17} /> Voltar</Button><span className="save-hint"><CheckCircle2 size={15} /> Salve para manter suas alterações</span><Button onClick={saveDraft} disabled={!draft.title.trim()}>Salvar mensagem</Button></div>
      <section className="panel form-panel">
        <span className="eyebrow">IDENTIFICAÇÃO</span><h3>Informações principais</h3>
        <label className="field-label">Título da mensagem<input value={draft.title} onChange={e => updateDraft({title:e.target.value})} placeholder="Ex.: A fé que permanece" /></label>
        <div className="form-row">
          <label className="field-label">Referência bíblica<input value={draft.reference} onChange={e => updateDraft({reference:e.target.value})} placeholder="Ex.: Hebreus 11:1-6" /></label>
          <label className="field-label">Categoria<select value={draft.category} onChange={e => updateDraft({category:e.target.value})}><option>Sermão</option><option>Estudo bíblico</option><option>Mensagem</option><option>Devocional</option></select></label>
          <label className="field-label">Data<input type="date" value={draft.date} onChange={e => updateDraft({date:e.target.value})} /></label>
        </div>
      </section>
      <section className="panel form-panel"><span className="eyebrow">ABERTURA</span><h3>Introdução</h3><textarea rows={4} value={draft.introduction} onChange={e => updateDraft({introduction:e.target.value})} placeholder="Apresente o tema, o contexto e a ideia central da mensagem..." /></section>
      <section className="panel form-panel">
        <div className="section-heading"><div><span className="eyebrow">DESENVOLVIMENTO</span><h3>Tópicos da mensagem</h3></div><Button variant="secondary" onClick={() => updateDraft({topics:[...draft.topics,blankTopic()]})}><Plus size={16} /> Adicionar tópico</Button></div>
        {draft.topics.map((topic,index) => <div className="topic-editor" key={topic.id}>
          <div className="topic-heading"><strong>Tópico {index + 1}</strong><button className="icon-button danger-icon" onClick={() => updateDraft({topics:draft.topics.filter(item => item.id !== topic.id)})} aria-label="Remover tópico"><Trash2 size={16} /></button></div>
          <label className="field-label">Título do tópico<input value={topic.title} onChange={e => updateTopic(topic.id,{title:e.target.value})} placeholder="Ex.: A confiança em Deus" /></label>
          <label className="field-label">Versículo base<input value={topic.verse} onChange={e => updateTopic(topic.id,{verse:e.target.value})} placeholder="Referência ou texto bíblico" /></label>
          <label className="field-label">Explicação e observações<textarea rows={3} value={topic.explanation} onChange={e => updateTopic(topic.id,{explanation:e.target.value})} placeholder="Desenvolva a ideia principal..." /></label>
          <div className="form-row">
            <label className="field-label">Aplicação<textarea rows={3} value={topic.application} onChange={e => updateTopic(topic.id,{application:e.target.value})} placeholder="Como aplicar à vida?" /></label>
            <label className="field-label">Ilustração ou exemplo<textarea rows={3} value={topic.illustration} onChange={e => updateTopic(topic.id,{illustration:e.target.value})} placeholder="História, exemplo ou comparação..." /></label>
          </div>
        </div>)}
      </section>
      <section className="panel form-panel"><span className="eyebrow">ENCERRAMENTO</span><h3>Conclusão e apelo</h3><textarea rows={4} value={draft.conclusion} onChange={e => updateDraft({conclusion:e.target.value})} placeholder="Registre a conclusão, o convite e os pontos finais..." /></section>
      <section className="panel form-panel"><span className="eyebrow">USO PESSOAL</span><h3>Notas particulares</h3><textarea rows={3} value={draft.notes} onChange={e => updateDraft({notes:e.target.value})} placeholder="Lembretes para sua preparação..." /></section>
      <div className="bottom-save"><Button onClick={saveDraft} disabled={!draft.title.trim()}>Salvar mensagem</Button></div>
    </div>;
  }

  function renderPreach() {
    if (!activeMessage) return <EmptyState icon={<MonitorPlay />} title="Mensagem não encontrada" text="Escolha uma mensagem na biblioteca." />;
    const current = sections[Math.min(sectionIndex, Math.max(0, sections.length - 1))];
    return <div className="preach-layout">
      <div className="preach-top"><Button variant="ghost" onClick={() => {setTimerRunning(false);setPage('messages');}}><ArrowLeft size={17} /> Sair do modo pregação</Button><span className="live-label"><span /> MODO PREGAÇÃO</span><button className="icon-button" onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Tela cheia"><MonitorPlay size={18} /></button></div>
      <div className="preach-content">
        <div className="preach-message-title"><span>{activeMessage.reference}</span><h2>{activeMessage.title}</h2></div>
        <div className="preach-section"><span className="eyebrow">PARTE {sectionIndex + 1} DE {sections.length}</span><h1>{current?.title}</h1><p>{current?.text}</p></div>
        <div className="preach-controls"><Button variant="secondary" onClick={() => setSectionIndex(value => Math.max(0,value - 1))} disabled={sectionIndex === 0}><ChevronLeft /> Anterior</Button><span>{sectionIndex + 1} / {sections.length}</span><Button onClick={() => setSectionIndex(value => Math.min(sections.length - 1,value + 1))} disabled={sectionIndex >= sections.length - 1}>Próximo <ChevronRight /></Button></div>
      </div>
      <aside className={'timer-panel ' + timerTone}>
        <span className="eyebrow">TEMPO RESTANTE</span><strong>{timerLabel}</strong>
        <label>Duração <select value={duration} onChange={e => resetTimer(Number(e.target.value))}><option value={15}>15 minutos</option><option value={20}>20 minutos</option><option value={25}>25 minutos</option><option value={30}>30 minutos</option><option value={40}>40 minutos</option><option value={45}>45 minutos</option><option value={60}>60 minutos</option></select></label>
        <div className="timer-actions"><Button onClick={() => setTimerRunning(value => !value)}>{timerRunning ? <Pause size={16} /> : <Play size={16} />}{timerRunning ? 'Pausar' : 'Iniciar'}</Button><Button variant="secondary" onClick={() => resetTimer()}><RotateCcw size={16} /> Zerar</Button></div>
        {secondsLeft === 0 && <p className="timer-finished">Tempo encerrado</p>}
      </aside>
    </div>;
  }

  function renderSlides() {
    if (!activeMessage || slideItems.length === 0) return <EmptyState icon={<Presentation />} title="Apresentação indisponível" text="Escolha uma mensagem para preparar os slides." />;
    const current = slideItems[Math.min(slideIndex, slideItems.length - 1)];
    return <div className="slides-page">
      <div className="editor-toolbar"><Button variant="ghost" onClick={() => setPage('messages')}><ArrowLeft size={17} /> Voltar</Button><span className="save-hint">Prévia da apresentação · {slideIndex + 1}/{slideItems.length}</span><Button variant="secondary" onClick={() => document.documentElement.requestFullscreen?.()}><MonitorPlay size={16} /> Tela cheia</Button></div>
      <div className="slide-canvas"><span className="slide-brand">MEU PÚLPITO</span><div><span className="eyebrow">{activeMessage.reference}</span><h1>{current.title}</h1><p>{current.text || 'Adicione o conteúdo deste slide no editor da mensagem.'}</p></div><span className="slide-number">{String(slideIndex + 1).padStart(2,'0')}</span></div>
      <div className="preach-controls"><Button variant="secondary" onClick={() => setSlideIndex(value => Math.max(0,value - 1))} disabled={slideIndex === 0}><ChevronLeft /> Anterior</Button><span>Slide {slideIndex + 1} de {slideItems.length}</span><Button onClick={() => setSlideIndex(value => Math.min(slideItems.length - 1,value + 1))} disabled={slideIndex >= slideItems.length - 1}>Próximo <ChevronRight /></Button></div>
      <p className="muted center-text">Esta versão cria uma prévia local dos slides. A projeção sincronizada entre dispositivos será adicionada na etapa de conexão em nuvem.</p>
    </div>;
  }

  function renderBible() {
    return <div className="page-stack">
      <section className="welcome-strip">
        <div className="welcome-strip-icon"><BookOpen size={28} /></div>
        <div><h3>Bíblia de estudo do Meu Púlpito</h3><p>Escolha sua tradução preferida e organize as referências usadas nos seus estudos e mensagens.</p></div>
      </section>
      <section className="panel form-panel">
        <span className="eyebrow">SUAS TRADUÇÕES</span>
        <h3>Versão bíblica principal</h3>
        <label className="field-label">Escolha a tradução
          <select value={selectedBibleVersion} onChange={e => setSelectedBibleVersion(e.target.value)}>
            {BIBLE_VERSIONS.map(version => <option value={version.id} key={version.id}>{version.id} — {version.name}</option>)}
          </select>
        </label>
        <div className="bible-version-grid">
          {BIBLE_VERSIONS.map(version => <button type="button" key={version.id} className={'bible-version-card ' + (selectedBibleVersion === version.id ? 'selected' : '')} onClick={() => setSelectedBibleVersion(version.id)}>
            <span className="bible-version-code">{version.id}</span>
            <strong>{version.name}</strong>
            <small>{version.status}</small>
          </button>)}
        </div>
        <div className="bible-license-note">
          <div className="bible-license-top"><strong>{selectedBibleInfo.id} · {selectedBibleInfo.name}</strong><span>{selectedBibleInfo.status}</span></div>
          <p>{selectedBibleInfo.access}</p>
          <small>Titular indicado / referência: {selectedBibleInfo.owner}</small>
        </div>
        <p className="muted">A escolha da versão já fica salva neste dispositivo. A leitura automática de capítulos completos será ligada depois que a fonte e as permissões de cada edição estiverem confirmadas. Não vamos usar cópias não autorizadas nem apresentar uma edição diferente como se fosse a mesma.</p>
        <a className="bible-source-link" href="https://www.api.bible/bibles" target="_blank" rel="noreferrer">Consultar catálogo e licenças da API.Bible <ChevronRight size={15} /></a>
      </section>
      <section className="panel form-panel">
        <span className="eyebrow">CADERNO DE ESTUDO</span><h3>Guardar uma referência bíblica</h3>
        <label className="field-label">Livro, capítulo e versículo<input value={verseRef} onChange={e => setVerseRef(e.target.value)} placeholder="Ex.: Salmos 23:1-6" /></label>
        <label className="field-label">Texto bíblico na versão selecionada<textarea rows={4} value={verseText} onChange={e => setVerseText(e.target.value)} placeholder="Digite ou cole o trecho da sua Bíblia..." /></label>
        <label className="field-label">Sua observação<textarea rows={2} value={verseNote} onChange={e => setVerseNote(e.target.value)} placeholder="O que chamou sua atenção nesta passagem?" /></label>
        <div className="bible-save-meta"><span>Versão vinculada</span><strong>{selectedBibleVersion}</strong></div>
        <Button onClick={addVerse} disabled={!verseRef.trim() || !verseText.trim()}><Plus size={16} /> Salvar referência</Button>
      </section>
      <section className="panel">
        <div className="section-heading"><div><span className="eyebrow">BIBLIOTECA PESSOAL</span><h3>Referências guardadas</h3></div><span className="count-pill">{verses.length}</span></div>
        {verses.length === 0 ? <EmptyState icon={<BookMarked />} title="Nenhuma referência salva" text="Suas passagens favoritas e anotações aparecerão aqui." /> : verses.map(item => <article className="verse-card" key={item.id}>
          <div className="verse-card-head"><strong>{item.reference}</strong><div className="verse-card-actions"><span className="category-pill">{item.version || 'Versão não informada'}</span><button className="icon-button danger-icon" onClick={() => setVerses(current => current.filter(v => v.id !== item.id))} aria-label="Excluir referência"><Trash2 size={16} /></button></div></div>
          <p>{item.text}</p>{item.note && <small>Minha observação: {item.note}</small>}
        </article>)}
      </section>
    </div>;
  }

  function renderAgenda() {
    return <div className="page-stack">
      <section className="panel form-panel"><span className="eyebrow">NOVO COMPROMISSO</span><h3>Agendar ministração</h3>
        <label className="field-label">Nome do compromisso<input value={eventTitle} onChange={e => setEventTitle(e.target.value)} placeholder="Ex.: Culto de domingo" /></label>
        <div className="form-row"><label className="field-label">Data<input type="date" value={eventDate} onChange={e => setEventDate(e.target.value)} /></label><label className="field-label">Horário<input type="time" value={eventTime} onChange={e => setEventTime(e.target.value)} /></label></div>
        <label className="field-label">Local<input value={eventPlace} onChange={e => setEventPlace(e.target.value)} placeholder="Nome da igreja ou endereço" /></label>
        <label className="field-label">Vincular mensagem<select value={eventMessageId} onChange={e => setEventMessageId(e.target.value)}><option value="">Nenhuma mensagem selecionada</option>{messages.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
        <Button onClick={addEvent} disabled={!eventTitle.trim()}><Plus size={16} /> Adicionar à agenda</Button>
      </section>
      <section className="panel"><div className="section-heading"><div><span className="eyebrow">SEUS COMPROMISSOS</span><h3>Agenda organizada</h3></div><span className="count-pill">{events.length}</span></div>
        {upcomingEvents.length === 0 ? <EmptyState icon={<CalendarDays />} title="Sua agenda está vazia" text="Cadastre os próximos cultos, estudos e compromissos." /> : upcomingEvents.map(item => <div className="agenda-row" key={item.id}><div className="date-tile large-date"><b>{item.date.slice(8,10)}</b><small>{new Date(item.date + 'T12:00:00').toLocaleDateString('pt-BR',{month:'short'})}</small></div><div className="list-main"><strong>{item.title}</strong><small>{formatDate(item.date)} {item.time ? 'às ' + item.time : ''}</small><small>{item.place || 'Local não informado'}</small>{item.messageId && <small>Mensagem: {messages.find(m => m.id === item.messageId)?.title || 'Não encontrada'}</small>}</div><button className="icon-button danger-icon" onClick={() => setEvents(current => current.filter(e => e.id !== item.id))} aria-label="Excluir compromisso"><Trash2 size={17} /></button></div>)}
      </section>
    </div>;
  }

  function renderNotes() {
    return <div className="page-stack">
      <section className="panel form-panel"><span className="eyebrow">CAPTURE UMA IDEIA</span><h3>Nova anotação</h3><label className="field-label">Título<input value={noteTitle} onChange={e => setNoteTitle(e.target.value)} placeholder="Ex.: Uma reflexão para o próximo estudo" /></label><label className="field-label">Anotação<textarea rows={5} value={noteContent} onChange={e => setNoteContent(e.target.value)} placeholder="Escreva uma ideia, uma frase, uma pergunta ou um lembrete..." /></label><Button onClick={addNote} disabled={!noteTitle.trim() && !noteContent.trim()}><Plus size={16} /> Guardar anotação</Button></section>
      <section className="panel"><div className="section-heading"><div><span className="eyebrow">SEU ARQUIVO</span><h3>Anotações guardadas</h3></div><span className="count-pill">{notes.length}</span></div>
        {notes.length === 0 ? <EmptyState icon={<Lightbulb />} title="Nenhuma anotação ainda" text="Guarde aqui pensamentos e ideias para desenvolver depois." /> : notes.map(item => <article className="note-card" key={item.id}><div><h4>{item.title}</h4><small>{formatDate(item.updatedAt.slice(0,10))}</small></div><p>{item.content}</p><button className="icon-button danger-icon" onClick={() => setNotes(current => current.filter(note => note.id !== item.id))} aria-label="Excluir anotação"><Trash2 size={16} /></button></article>)}
      </section>
    </div>;
  }

  function renderSettings() {
    return <div className="page-stack">
      <section className="welcome-strip"><div className="welcome-strip-icon"><Settings size={28} /></div><div><h3>Seu aplicativo, do seu jeito</h3><p>O Meu Púlpito foi preparado para uso pessoal e guarda seus conteúdos neste dispositivo.</p></div></section>
      <section className="panel form-panel"><span className="eyebrow">SEUS DADOS</span><h3>Backup e restauração</h3><p className="muted">Faça uma cópia de segurança dos seus esboços, agenda, anotações e referências. Guarde o arquivo em um local seguro.</p><div className="settings-actions"><Button onClick={exportBackup}><Download size={17} /> Exportar backup</Button><label className="button button-secondary file-button"><Upload size={17} /> Restaurar backup<input type="file" accept="application/json,.json" onChange={importBackup} /></label></div></section>
      <section className="panel form-panel"><span className="eyebrow">DISPONIBILIDADE</span><h3>Instalar no seu dispositivo</h3><p className="muted">No Android e Windows, use a opção de instalar aplicativo no navegador. No iPhone e iPad, abra no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”.</p><div className="platform-tags"><span>Android</span><span>iPhone e iPad</span><span>Tablet</span><span>Windows</span></div></section>
      <section className="panel form-panel"><span className="eyebrow">PRÓXIMAS ETAPAS</span><h3>Recursos planejados</h3><ul className="roadmap-list"><li><CheckCircle2 size={17} /> Biblioteca pessoal e editor de mensagens</li><li><CheckCircle2 size={17} /> Modo pregação com cronômetro</li><li><CheckCircle2 size={17} /> Agenda, anotações e backup</li><li><Clock3 size={17} /> Sincronização em nuvem entre dispositivos</li><li><Clock3 size={17} /> Projeção remota por QR Code</li><li><Clock3 size={17} /> Bíblia integrada com versões disponíveis</li><li><Clock3 size={17} /> Assistente para estruturar slides</li></ul></section>
      <p className="muted tiny">Meu Púlpito · Versão inicial de desenvolvimento · Seus dados ficam salvos neste navegador.</p>
    </div>;
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><BookOpen size={24} /></div><div><strong>Meu Púlpito</strong><small>PREPARAÇÃO E PALAVRA</small></div></div>
      <div className="sidebar-label">MENU PRINCIPAL</div>
      <nav>{navItems.map(item => <button key={item.id} className={'nav-item ' + (page === item.id || (page === 'editor' && item.id === 'messages') ? 'active' : '')} onClick={() => setPage(item.id)}>{item.icon}<span>{item.label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="offline-indicator"><span /> Disponível neste dispositivo</div><button className={'nav-item ' + (page === 'settings' ? 'active' : '')} onClick={() => setPage('settings')}><Settings size={19} /><span>Configurações</span></button></div>
      <div className="sidebar-quote">“Tudo seja feito com decência e ordem.”<small>1 Coríntios 14:40</small></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div><span className="eyebrow">MEU ESPAÇO</span><h1>{pageTitle[page]}</h1></div><div className="topbar-actions"><span className="device-chip"><span /> Modo pessoal</span>{page !== 'editor' && page !== 'preach' && page !== 'slides' && <Button onClick={openNewMessage}><Plus size={17} /> Nova mensagem</Button>}</div></header>
      <div className="page-content">
        {page === 'home' && renderHome()}
        {page === 'messages' && renderMessages()}
        {page === 'editor' && renderEditor()}
        {page === 'preach' && renderPreach()}
        {page === 'slides' && renderSlides()}
        {page === 'bible' && renderBible()}
        {page === 'agenda' && renderAgenda()}
        {page === 'notes' && renderNotes()}
        {page === 'settings' && renderSettings()}
      </div>
      <footer className="mobile-nav">{navItems.filter(item => ['home','messages','bible','agenda','notes'].includes(item.id)).map(item => <button key={item.id} className={page === item.id ? 'mobile-active' : ''} onClick={() => setPage(item.id)}>{item.icon}<small>{item.label === 'Minhas mensagens' ? 'Mensagens' : item.label === 'Bíblia e referências' ? 'Bíblia' : item.label}</small></button>)}</footer>
    </main>
  </div>;
}

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><strong>{title}</strong><p>{text}</p></div>;
}
