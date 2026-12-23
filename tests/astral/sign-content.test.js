import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import moment from 'moment-timezone';
import * as Astronomy from 'astronomy-engine';
import { createAstralContentService } from '../../src/js/astral/services/sign-content.js';
import { createNatalCalculationService } from '../../src/js/astral/core/natal-calculation.js';
import { CityDataService } from '../../src/js/astral/services/city-data.js';
import { createTimeZoneConverter } from '../../src/js/astral/services/timezone-conversion.js';
import { createCelestialPositionService } from '../../src/js/astral/services/celestial-positions.js';
import { createAscendantService } from '../../src/js/astral/services/ascendant.js';

const repositoryRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const signsData = JSON.parse(await readFile(resolve(repositoryRoot, 'src/data/astral/signs/signs.json'), 'utf8'));
const assetsData = JSON.parse(await readFile(resolve(repositoryRoot, 'src/data/astral/assets/manifest.json'), 'utf8'));
const approvedPhrases = new Map([
  ['Áries', 'Carrego o fogo dos começos e a coragem de abrir meus próprios caminhos.'],
  ['Touro', 'Tenho raízes na terra e encontro magia na beleza das coisas simples.'],
  ['Gêmeos', 'Minha mente é uma constelação de ideias, perguntas e possibilidades.'],
  ['Câncer', 'Assim como a Lua, tenho fases, profundidades e um universo de sentimentos.'],
  ['Leão', 'Carrego o Sol dentro de mim e floresço quando permito que minha luz brilhe.'],
  ['Virgem', 'Encontro o extraordinário nos detalhes que o mundo costuma esquecer.'],
  ['Libra', 'Entre a razão e o coração, busco a beleza de existir em equilíbrio.'],
  ['Escorpião', 'Sou feita de mistérios, transformações e da coragem de renascer.'],
  ['Sagitário', 'Minha alma aponta para o infinito e meu coração pertence à liberdade.'],
  ['Capricórnio', 'Com os pés na terra e os olhos nas estrelas, construo meu próprio destino.'],
  ['Aquário', 'Minha essência é liberdade. Nasci para imaginar universos que ainda não existem.'],
  ['Peixes', 'Entre sonhos e marés, encontro universos que os olhos não conseguem enxergar.'],
]);

test('contains the twelve tropical signs with unique slugs, expected metadata and 36 original interpretations', () => {
  const signs = signsData.signs;
  assert.equal(signs.length, 12);
  assert.equal(new Set(signs.map((sign) => sign.slug)).size, 12);
  assert.equal(new Set(signs.map((sign) => sign.name)).size, 12);
  for (const sign of signs) {
    assert.match(sign.slug, /^[a-z]+$/);
    assert.match(sign.symbol, /^\p{Extended_Pictographic}$/u);
    assert.ok(['Fogo', 'Terra', 'Ar', 'Água'].includes(sign.element));
    assert.ok(['Cardinal', 'Fixa', 'Mutável'].includes(sign.modality));
    assert.ok(sign.traditionalRuler);
    assert.ok(sign.archetype && sign.essence && sign.relationships && sign.curiosities);
    assert.ok(Array.isArray(sign.symbolicCharacteristics) && sign.symbolicCharacteristics.length >= 3);
    assert.ok(Array.isArray(sign.potentialities) && sign.potentialities.length >= 3);
    assert.ok(Array.isArray(sign.challenges) && sign.challenges.length >= 3);
    assert.match(sign.illustrationPath, /^assets\/astral\/zodiac\/[a-z]+\.webp$/);
    assert.deepEqual(Object.keys(sign.visualSettings).sort(), [
      'background', 'elementIcon', 'graphicElements', 'modalityIcon',
      'palette', 'principalIllustration', 'rulerIcon', 'shareArt',
    ]);
    assert.match(sign.visualSettings.palette.primary, /^#[\da-f]{6}$/i);
    assert.match(sign.visualSettings.palette.secondary, /^#[\da-f]{6}$/i);
    assert.equal(sign.visualSettings.palette.background, '#21162F');
    assert.equal(sign.visualSettings.principalIllustration, sign.illustrationPath);
    assert.equal(sign.visualSettings.background, null);
    assert.deepEqual(sign.visualSettings.graphicElements, [
      `assets/astral/constellations/${sign.slug}.webp`,
      `assets/astral/symbols/${sign.slug}.webp`,
    ]);
    assert.equal(sign.visualSettings.shareArt, null);
    for (const assetPath of [
      sign.visualSettings.principalIllustration,
      ...sign.visualSettings.graphicElements,
      sign.visualSettings.elementIcon,
      sign.visualSettings.modalityIcon,
      sign.visualSettings.rulerIcon,
    ]) {
      assert.ok(assetsData.assets.some((asset) => asset.path.slice(1) === assetPath), `${sign.slug} visual metadata references a published local asset`);
    }
    assert.equal(sign.phrase, approvedPhrases.get(sign.name));
    assert.deepEqual(Object.keys(sign.interpretations).sort(), ['ascendant', 'moon', 'sun']);
  }
  const interpretations = signs.flatMap((sign) => Object.values(sign.interpretations));
  assert.equal(interpretations.length, 36);
  assert.equal(new Set(interpretations).size, 36);
  assert.ok(interpretations.every((text) => text.length > 80 && /pode|convida|sugere|possibilidade/i.test(text)));
  assert.match(signsData.contentNotice, /simbólica/i);
});

test('each generated sign page and the zodiac library use the official illustration assets', async () => {
  const listPage = await readFile(resolve(repositoryRoot, 'src/tools/mimo-astral/signos/index.html'), 'utf8');
  assert.match(listPage, /canonical" href="https:\/\/mimo-shop\.pages\.dev\/mimo-astral\/signos\//);
  assert.equal((listPage.match(/class="astral-sign-list-item"/g) ?? []).length, 12);
  for (const sign of signsData.signs) {
    const html = await readFile(resolve(repositoryRoot, `src/tools/mimo-astral/signos/${sign.slug}/index.html`), 'utf8');
    assert.ok(html.includes(`https://mimo-shop.pages.dev/mimo-astral/signos/${sign.slug}/`));
    const heading = html.match(/<h1 id="sign-title">([\s\S]*?)<\/h1>/)?.[1];
    assert.ok(heading, `${sign.slug} page has its primary heading`);
    assert.ok(heading.includes(`<img class="astral-sign-symbol" src="/assets/astral/symbols/${sign.slug}.webp"`), `${sign.slug} heading uses the official symbol asset`);
    assert.ok(heading.includes('alt="">'), `${sign.slug} symbol is decorative because the sign name is visible in the same heading`);
    assert.ok(heading.endsWith(` ${sign.name}`), `${sign.slug} heading ends with the correct sign name`);
    assert.ok(html.includes(sign.interpretations.sun));
    assert.ok(html.includes(sign.interpretations.moon));
    assert.ok(html.includes(sign.interpretations.ascendant));
    assert.ok(html.includes(sign.phrase));
    assert.ok(html.includes('/mimo-astral/signos/'));
    assert.ok(html.includes(`/assets/astral/zodiac/${sign.slug}.webp`));
    assert.match(html, new RegExp(`<link rel="canonical" href="https://mimo-shop\\.pages\\.dev/mimo-astral/signos/${sign.slug}/">`));
    assert.ok(html.includes('property="og:title"') && html.includes('name="description"'));
    assert.ok(html.includes('/produtos/mimo-astral-livro-de-colorir/'));
    assert.ok(!html.includes('/produtos/calendario-poster-2027-universo-mistico/'));
    assert.ok(html.includes('O Mimo Astral é uma ferramenta de entretenimento e exploração simbólica.'));
    const internalSignLinks = [...html.matchAll(/href="\/mimo-astral\/signos\/([a-z]+)\/"/g)].map(([, slug]) => slug);
    assert.ok(internalSignLinks.length >= 2);
    assert.ok(internalSignLinks.every((slug) => signsData.signs.some((candidate) => candidate.slug === slug)));
    assert.match(listPage, new RegExp(`/assets/astral/zodiac/${sign.slug}\\.webp`));
  }
});

test('loads sign content and only the published Universo Místico products from local catalog paths', async () => {
  const products = JSON.parse(await readFile(resolve(repositoryRoot, 'src/data/products.json'), 'utf8'));
  const requests = [];
  const service = createAstralContentService({
    async fetchImpl(url) {
      requests.push(url);
      const file = url === '/data/astral/signs/signs.json'
        ? signsData
        : url === '/data/astral/assets/manifest.json'
          ? assetsData
        : url === '/data/products.json'
          ? products
          : null;
      return { ok: Boolean(file), status: file ? 200 : 404, async json() { return file; } };
    },
  });
  const [signs, collection, positions] = await Promise.all([
    service.loadSigns(), service.loadCollectionProducts(), service.loadPositionAssets(),
  ]);
  assert.equal(signs.length, 12);
  assert.ok(signs.every((sign) => sign.illustrationAsset?.sign === sign.slug));
  assert.deepEqual(collection.map((product) => product.id), ['calendario-poster-2027-universo-mistico']);
  assert.equal(collection[0].status, 'published');
  assert.equal(collection[0].purchaseEnabled, true);
  assert.equal(positions.sun.id, 'sun-ornamental');
  assert.equal(positions.moon.id, 'moon-ornamental');
  assert.equal(positions.ascendant.id, 'ascendant-ornamental');
  assert.ok([positions.sun, positions.moon, positions.ascendant].every((asset) => asset.category === 'position-illustration'));
  assert.deepEqual(requests.sort(), ['/data/astral/assets/manifest.json', '/data/astral/signs/signs.json', '/data/products.json']);
  assert.ok(requests.every((url) => url.startsWith('/data/')));
});

test('joins real natal calculation results to the correct positional interpretation and keeps unknown time unconfirmed', async () => {
  const cityIndex = JSON.parse(await readFile(resolve(repositoryRoot, 'src/data/astral/cities/index.json'), 'utf8'));
  const brazilFile = cityIndex.countries.find((country) => country.code === 'BR').file;
  const brazil = JSON.parse(await readFile(resolve(repositoryRoot, `src/data/astral/cities/${brazilFile}`), 'utf8'));
  const cityFetch = async (url) => {
    if (url.endsWith('/index.json')) return { ok: true, json: async () => cityIndex };
    if (url.endsWith('/BR.json')) return { ok: true, json: async () => brazil };
    return { ok: false, status: 404 };
  };
  const natal = createNatalCalculationService({
    cityDataService: new CityDataService({ fetchImpl: cityFetch }),
    timeZoneConverter: createTimeZoneConverter(moment),
    celestialPositionService: createCelestialPositionService(Astronomy),
    ascendantService: createAscendantService(Astronomy),
  });
  const content = createAstralContentService({
    async fetchImpl(url) {
      const data = url === '/data/astral/signs/signs.json' ? signsData
        : url === '/data/astral/assets/manifest.json' ? assetsData : [];
      return { ok: true, json: async () => data };
    },
  });
  const signsByName = new Map((await content.loadSigns()).map((sign) => [sign.name, sign]));
  const location = { source: 'catalog', countryCode: 'BR', cityId: 3449433 };
  const result = await natal.calculateNatalChart({ date: '2024-05-15', time: '10:30', location });
  assert.equal(result.status, 'valid');
  for (const [body, position] of [[result.sun, 'sun'], [result.moon, 'moon'], [result.ascendant, 'ascendant']]) {
    const sign = signsByName.get(body.sign);
    assert.equal(body.status, 'valid');
    assert.ok(sign, `missing content for ${body.sign}`);
    assert.ok(sign.interpretations[position].length > 80);
  }

  const unknown = await natal.calculateNatalChart({ date: '2024-03-20', timeUnknown: true, location });
  assert.equal(unknown.status, 'uncertain');
  for (const body of [unknown.sun, unknown.moon]) {
    assert.equal(body.status, 'uncertain');
    assert.equal(body.degreesInSign, null);
    assert.ok(body.possibleSigns.length > 0);
  }
  assert.equal(unknown.ascendant.status, 'unavailable');
});
