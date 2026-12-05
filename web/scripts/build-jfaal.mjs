import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SOURCE_COMMIT = '5d41ae97bbe1fee9c48d8a3a36404addbb149621';
const SOURCE_URL = 'https://raw.githubusercontent.com/BibliaJFAAL/JFAAL/' + SOURCE_COMMIT + '/atualizada/1911-JFAAtualizadaLivre.json';
const SOURCE_PAGE = 'https://github.com/BibliaJFAAL/JFAAL';
const LICENSE_URL = 'https://creativecommons.org/licenses/by/3.0/br/';
const COPYRIGHT = 'As Escrituras em português são da JFAAL, Copyright © Marcos Cristiano Alves Ferreira. Setembro de 2024. Licença Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR). Texto atualizado a partir da edição de 1911 de João Ferreira de Almeida.';

const BOOKS = [
  ['GEN','genesis','Genesis','Gn','old'],['EXO','exodus','Exodus','Êx','old'],['LEV','leviticus','Leviticus','Lv','old'],
  ['NUM','numbers','Numbers','Nm','old'],['DEU','deuteronomy','Deuteronomy','Dt','old'],['JOS','joshua','Joshua','Js','old'],
  ['JDG','judges','Judges','Jz','old'],['RUT','ruth','Ruth','Rt','old'],['1SA','1-samuel','1 Samuel','1Sm','old'],
  ['2SA','2-samuel','2 Samuel','2Sm','old'],['1KI','1-kings','1 Kings','1Rs','old'],['2KI','2-kings','2 Kings','2Rs','old'],
  ['1CH','1-chronicles','1 Chronicles','1Cr','old'],['2CH','2-chronicles','2 Chronicles','2Cr','old'],['EZR','ezra','Ezra','Ed','old'],
  ['NEH','nehemiah','Nehemiah','Ne','old'],['EST','esther','Esther','Et','old'],['JOB','job','Job','Jó','old'],
  ['PSA','psalms','Psalms','Sl','old'],['PRO','proverbs','Proverbs','Pv','old'],['ECC','ecclesiastes','Ecclesiastes','Ec','old'],
  ['SNG','song-of-solomon','Song of Solomon','Ct','old'],['ISA','isaiah','Isaiah','Is','old'],['JER','jeremiah','Jeremiah','Jr','old'],
  ['LAM','lamentations','Lamentations','Lm','old'],['EZK','ezekiel','Ezekiel','Ez','old'],['DAN','daniel','Daniel','Dn','old'],
  ['HOS','hosea','Hosea','Os','old'],['JOL','joel','Joel','Jl','old'],['AMO','amos','Amos','Am','old'],
  ['OBA','obadiah','Obadiah','Ob','old'],['JON','jonah','Jonah','Jn','old'],['MIC','micah','Micah','Mq','old'],
  ['NAM','nahum','Nahum','Na','old'],['HAB','habakkuk','Habakkuk','Hc','old'],['ZEP','zephaniah','Zephaniah','Sf','old'],
  ['HAG','haggai','Haggai','Ag','old'],['ZEC','zechariah','Zechariah','Zc','old'],['MAL','malachi','Malachi','Ml','old'],
  ['MAT','matthew','Matthew','Mt','new'],['MRK','mark','Mark','Mc','new'],['LUK','luke','Luke','Lc','new'],
  ['JHN','john','John','Jo','new'],['ACT','acts','Acts','At','new'],['ROM','romans','Romans','Rm','new'],
  ['1CO','1-corinthians','1 Corinthians','1Co','new'],['2CO','2-corinthians','2 Corinthians','2Co','new'],
  ['GAL','galatians','Galatians','Gl','new'],['EPH','ephesians','Ephesians','Ef','new'],
  ['PHP','philippians','Philippians','Fp','new'],['COL','colossians','Colossians','Cl','new'],
  ['1TH','1-thessalonians','1 Thessalonians','1Ts','new'],['2TH','2-thessalonians','2 Thessalonians','2Ts','new'],
  ['1TI','1-timothy','1 Timothy','1Tm','new'],['2TI','2-timothy','2 Timothy','2Tm','new'],
  ['TIT','titus','Titus','Tt','new'],['PHM','philemon','Philemon','Fm','new'],['HEB','hebrews','Hebrews','Hb','new'],
  ['JAS','james','James','Tg','new'],['1PE','1-peter','1 Peter','1Pe','new'],['2PE','2-peter','2 Peter','2Pe','new'],
  ['1JN','1-john','1 John','1Jo','new'],['2JN','2-john','2 John','2Jo','new'],['3JN','3-john','3 John','3Jo','new'],
  ['JUD','jude','Jude','Jd','new'],['REV','revelation','Revelation','Ap','new']
];

const response = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(60000) });
if (!response.ok) throw new Error('Não foi possível baixar a fonte JFAAL: HTTP ' + response.status);
const sourceText = await response.text();
const sourceHash = createHash('sha256').update(sourceText, 'utf8').digest('hex');
const source = JSON.parse(sourceText);
if (!Array.isArray(source.books) || source.books.length !== 66) {
  throw new Error('A fonte JFAAL não contém os 66 livros esperados.');
}

let chapterCount = 0;
let verseCount = 0;
const books = source.books.map((book, index) => {
  const canonical = BOOKS[index];
  if (!canonical || book.nr !== index + 1 || !Array.isArray(book.chapters)) {
    throw new Error('Estrutura inesperada no livro JFAAL de posição ' + (index + 1) + '.');
  }
  const chapters = book.chapters.map((chapter, chapterIndex) => {
    if (chapter.chapter !== chapterIndex + 1 || !Array.isArray(chapter.verses) || chapter.verses.length === 0) {
      throw new Error('Capítulo inválido em ' + book.name + ' ' + (chapterIndex + 1) + '.');
    }
    const texts = chapter.verses.map((verse, verseIndex) => {
      if (verse.chapter !== chapterIndex + 1 || verse.verse !== verseIndex + 1 || typeof verse.text !== 'string' || !verse.text.trim()) {
        throw new Error('Versículo inválido em ' + book.name + ' ' + (chapterIndex + 1) + ':' + (verseIndex + 1) + '.');
      }
      return verse.text.trim();
    });
    verseCount += texts.length;
    return texts;
  });
  chapterCount += chapters.length;
  return {
    code: canonical[0],
    slug: canonical[1],
    name: book.name,
    nameEn: canonical[2],
    short: canonical[3],
    testament: canonical[4],
    chapters
  };
});

if (chapterCount !== 1189 || verseCount !== 31102) {
  throw new Error('Validação JFAAL incompleta: ' + books.length + ' livros, ' + chapterCount + ' capítulos e ' + verseCount + ' versículos.');
}

const data = {
  version: 'jfaal',
  title: 'João Ferreira de Almeida Atualizada Livre',
  shortName: 'JFAAL',
  copyright: COPYRIGHT,
  license: 'Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR)',
  licenseUrl: LICENSE_URL,
  sourceUrl: SOURCE_PAGE,
  sourceCommit: SOURCE_COMMIT,
  sourceSha256: sourceHash,
  note: 'Edição atualizada a partir do texto de 1911. A atualização do texto foi realizada principalmente com auxílio de inteligência artificial, conforme a documentação do projeto.',
  books
};

const outputDirectory = path.resolve(process.cwd(), 'public', 'data');
await mkdir(outputDirectory, { recursive: true });
await writeFile(path.join(outputDirectory, 'jfaal.json'), JSON.stringify(data), 'utf8');
console.log('JFAAL preparada: ' + books.length + ' livros, ' + chapterCount + ' capítulos e ' + verseCount + ' versículos. SHA-256: ' + sourceHash);
