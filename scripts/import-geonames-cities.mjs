import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { unzipSync } from 'fflate';
import moment from 'moment-timezone';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceDir = path.join(root, 'data/astral/source');
const sourceMetadataPath = path.join(sourceDir, 'source-metadata.json');
const outputDir = path.join(root, 'data/astral/cities');
const countryDir = path.join(outputDir, 'countries');
const baseUrl = 'https://download.geonames.org/export/dump/';
const execFileAsync = promisify(execFile);
const curlCommand = process.platform === 'win32' ? 'curl.exe' : 'curl';
const sourceFiles = ['BR.zip', 'cities5000.zip', 'countryInfo.txt', 'admin1CodesASCII.txt', 'readme.txt'];
const offline = process.argv.includes('--offline');

await mkdir(sourceDir, { recursive: true });

async function download(file) {
  const target = path.join(sourceDir, file);
  if (offline) return new Uint8Array(await readFile(target));
  const temporary = `${target}.download`;
  const headersPath = `${temporary}.headers`;
  try {
    await execFileAsync(curlCommand, [
      '--fail', '--location', '--silent', '--show-error', '--dump-header', headersPath, '--output', temporary,
      '--write-out', '%{http_code}', new URL(file, baseUrl).href,
    ], { maxBuffer: 1024 * 1024 });
    const bytes = new Uint8Array(await readFile(temporary));
    if (!bytes.length) throw new Error(`GeoNames download was empty: ${file}`);
    const headers = await readFile(headersPath, 'utf8');
    const lastModified = [...headers.matchAll(/^last-modified:\s*(.+)$/gim)].at(-1)?.[1]?.trim() ?? null;
    await rename(temporary, target);
    await rm(headersPath, { force: true });
    return { bytes, lastModified };
  } catch (error) {
    await rm(temporary, { force: true });
    await rm(headersPath, { force: true });
    throw new Error(`GeoNames download failed for ${file}: ${error.message}`, { cause: error });
  }
}

let downloadedAt;
let sourceRecords;
let sourceBytes;
if (offline) {
  const cachedMetadata = JSON.parse(await readFile(sourceMetadataPath, 'utf8'));
  downloadedAt = cachedMetadata.downloadedAt;
  sourceRecords = cachedMetadata.sources;
  sourceBytes = new Map(await Promise.all(sourceFiles.map(async (file) => [file, new Uint8Array(await readFile(path.join(sourceDir, file)))])));
} else {
  const downloads = await Promise.all(sourceFiles.map(async (file) => [file, await download(file)]));
  downloadedAt = new Date().toISOString();
  sourceBytes = new Map(downloads.map(([file, record]) => [file, record.bytes]));
  sourceRecords = Object.fromEntries(downloads.map(([file, record]) => [file, {
    url: new URL(file, baseUrl).href,
    bytes: record.bytes.byteLength,
    lastModified: record.lastModified,
    sha256: createHash('sha256').update(record.bytes).digest('hex'),
  }]));
  await writeFile(sourceMetadataPath, `${JSON.stringify({ downloadedAt, sources: sourceRecords }, null, 2)}\n`);
}

function archiveText(file) {
  const entries = unzipSync(sourceBytes.get(file));
  const name = Object.keys(entries).find((entry) => entry.toLowerCase().endsWith('.txt'));
  if (!name) throw new Error(`No text data found inside ${file}`);
  return new TextDecoder('utf-8').decode(entries[name]);
}

function rows(text) {
  return text.split(/\r?\n/).filter(Boolean).map((line) => line.split('\t'));
}

const countryNames = new Map();
for (const columns of rows(new TextDecoder().decode(sourceBytes.get('countryInfo.txt')))) {
  if (columns[0] && !columns[0].startsWith('#') && /^[A-Z]{2}$/.test(columns[0])) countryNames.set(columns[0], columns[4]);
}
countryNames.set('XK', 'Kosovo');

const adminNames = new Map();
for (const columns of rows(new TextDecoder().decode(sourceBytes.get('admin1CodesASCII.txt')))) {
  if (columns[0] && columns[1]) adminNames.set(columns[0], columns[1]);
}

const brazilRows = rows(archiveText('BR.zip'));
for (const columns of brazilRows) {
  if (columns[6] === 'A' && columns[7] === 'ADM1' && columns[10]) {
    adminNames.set(`BR.${columns[10]}`, columns[1]);
  }
}

const cityById = new Map();
let rejectedNoTimezone = 0;
let rejectedInvalid = 0;

function addCity(columns, forceBrazil = false) {
  if (columns.length < 19 || columns[6] !== 'P' || !columns[7].startsWith('PPL')) return;
  const countryCode = columns[8];
  if (!/^[A-Z]{2}$/.test(countryCode)) return;
  const id = Number(columns[0]);
  const latitude = Number(columns[4]);
  const longitude = Number(columns[5]);
  const timeZone = columns[17];
  if (!timeZone || !moment.tz.zone(timeZone)) {
    rejectedNoTimezone += 1;
    return;
  }
  if (!Number.isSafeInteger(id) || !columns[1] || !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    rejectedInvalid += 1;
    return;
  }
  const adminCode = columns[10] ? `${countryCode}.${columns[10]}` : '';
  const alternateNames = [...new Set([
    ...columns[3].split(',').map((name) => name.trim()).filter(Boolean),
    ...(columns[2] && columns[2] !== columns[1] ? [columns[2]] : []),
  ])].filter((name) => name !== columns[1]);
  const city = {
    id,
    name: columns[1],
    alternateNames,
    admin1: adminNames.get(adminCode) ?? columns[10] ?? '',
    country: countryNames.get(countryCode) ?? countryCode,
    countryCode,
    latitude,
    longitude,
    timeZone,
  };
  const prior = cityById.get(id);
  if (!prior || forceBrazil) cityById.set(id, city);
}

for (const columns of rows(archiveText('cities5000.zip'))) addCity(columns);
for (const columns of brazilRows) addCity(columns, true);

const byCountry = new Map();
for (const city of cityById.values()) {
  if (!byCountry.has(city.countryCode)) byCountry.set(city.countryCode, []);
  byCountry.get(city.countryCode).push(city);
}

const previousIndexPath = path.join(outputDir, 'index.json');
if (await readFile(previousIndexPath, 'utf8').then(() => true, () => false)) {
  const previousIndex = JSON.parse(await readFile(previousIndexPath, 'utf8'));
  for (const country of previousIndex.countries ?? []) {
    if (/^[A-Z]{2}$/.test(country.code)) await rm(path.join(countryDir, `${country.code}.json`), { force: true });
  }
}
await mkdir(countryDir, { recursive: true });

const countries = [];
for (const [code, cities] of [...byCountry.entries()].sort(([a], [b]) => a.localeCompare(b))) {
  cities.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR') || a.id - b.id);
  const document = `${JSON.stringify({ countryCode: code, country: countryNames.get(code) ?? code, cities })}\n`;
  const documentBytes = Buffer.from(document);
  await writeFile(path.join(countryDir, `${code}.json`), documentBytes);
  countries.push({
    code,
    name: countryNames.get(code) ?? code,
    cityCount: cities.length,
    file: `countries/${code}.json`,
    jsonBytes: documentBytes.byteLength,
    gzipBytes: gzipSync(documentBytes).byteLength,
  });
}

const downloadedDate = downloadedAt.slice(0, 10);
const cityCount = countries.reduce((total, country) => total + country.cityCount, 0);
const totalJsonBytes = countries.reduce((total, country) => total + country.jsonBytes, 0);
const totalGzipBytes = countries.reduce((total, country) => total + country.gzipBytes, 0);
const manifest = {
  source: 'GeoNames Gazetteer',
  license: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
  attribution: 'GeoNames (https://www.geonames.org/)',
  sourceUrl: baseUrl,
  dataVersion: `GeoNames daily dump snapshot ${downloadedAt.slice(0, 10)}`,
  obtainedAt: downloadedAt,
  sourceFiles: sourceRecords,
  selection: {
    international: 'GeoNames cities5000.zip: populated places (feature class P and feature code prefix PPL).',
    brazil: 'GeoNames BR.zip: all populated places (feature class P and feature code prefix PPL), overriding duplicate IDs from cities5000.',
    alternateNames: 'GeoNames alternatenames field plus asciiname when distinct; alternateNamesV2.zip not included.',
  },
  excluded: { missingOrUnknownTimeZone: rejectedNoTimezone, invalidOrIncompleteCoordinates: rejectedInvalid },
  countryCount: countries.length,
  cityCount: countries.reduce((total, country) => total + country.cityCount, 0),
  totalJsonBytes,
  totalGzipBytes,
  countries,
};
await writeFile(previousIndexPath, `${JSON.stringify(manifest)}\n`);

const countryTable = countries.map((country) => `| ${country.code} | ${country.name.replaceAll('|', '\\|')} | ${country.cityCount.toLocaleString('en-US')} |`).join('\n');
const inventory = `# Inventário da base local de cidades\n\n` +
  `- Snapshot GeoNames: **${downloadedDate}** (obtido em ${downloadedAt}).\n` +
  `- Licença: **CC BY 4.0**; atribuição: [GeoNames](https://www.geonames.org/).\n` +
  `- Total: **${cityCount.toLocaleString('en-US')} localidades em ${countries.length} países/códigos territoriais**.\n` +
  `- Brasil: **${(byCountry.get('BR')?.length ?? 0).toLocaleString('en-US')} localidades**.\n` +
  `- JSON total: ${(totalJsonBytes / 1024 / 1024).toFixed(2)} MiB; estimativa gzip independente por país: ${(totalGzipBytes / 1024 / 1024).toFixed(2)} MiB.\n\n` +
  `O conteúdo individual está em data/astral/cities/countries/<ISO>.json; index.json registra quantidade, tamanho e arquivo de cada país. O código especial XK do GeoNames para Kosovo não é um código ISO oficial.\n\n` +
  `Cobertura: BR.zip completo filtrado para feature class P e feature code iniciado por PPL; demais países vêm de cities5000.zip sob o mesmo filtro. A cobertura internacional, portanto, favorece lugares com população acima de 5.000 e capitais; não inclui toda aldeia/localidade internacional. Brasil inclui registros PPL de todos os portes disponíveis no dump. Esses registros são localidades povoadas do GeoNames, não uma lista legal de municípios.\n\n` +
  `Nomes alternativos vêm do campo alternatenames e do asciiname quando distintos. Não são todos os nomes multilíngues do arquivo separado alternateNamesV2.zip (196 MB compactado nesta data), e podem conter variantes automáticas/noisy sem rótulo de idioma. Registros sem fuso reconhecido e registros inválidos descartados: ${rejectedNoTimezone} e ${rejectedInvalid}.\n\n` +
  `## Países e quantidade de localidades\n\n| Código | País/território (GeoNames) | Localidades |\n|---|---|---:|\n${countryTable}\n`;
await writeFile(path.join(root, 'docs/mimo-astral/CIDADES.md'), inventory);

console.log(`Imported ${manifest.cityCount} cities across ${manifest.countryCount} countries; excluded ${rejectedNoTimezone} without a recognized IANA zone and ${rejectedInvalid} invalid rows.`);
console.log(`GeoNames source archives cached in ${path.relative(root, sourceDir)}; use --offline to reproduce from the cached snapshot.`);
