import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCatalog } from '../src/data/portfolio.js';

const load = name => JSON.parse(readFileSync(new URL('../src/data/' + name, import.meta.url)));
const data = {artworks: load('artworks.json'), poems: load('poems.json'), pages: load('pages.json')};

test('shipped content is valid', () => {
  const content = createCatalog(data, {maxLeaves: 30});
  assert.equal(content.pages.length, data.pages.length);
  assert.equal(content.resolve(data.pages[0].front).id, data.pages[0].front.contentId);
  assert.equal(content.resolve({type: 'blank'}), undefined);
});

test('rejects broken references, unknown types, duplicates and overflow', () => {
  const page = (front, id = 'p') => ({id, front, back: {type: 'blank', contentId: null}});
  assert.throws(() => createCatalog({...data, pages: [page({type: 'poem', contentId: 'missing'})]}), /Invalid page reference/);
  assert.throws(() => createCatalog({...data, pages: [page({type: 'video', contentId: 'x'})]}), /Invalid page side/);
  assert.throws(() => createCatalog({...data, pages: [page({type: 'blank'}), page({type: 'blank'})]}), /duplicate page id/);
  assert.throws(() => createCatalog({...data, poems: [...data.poems, ...data.poems]}), /duplicate poem id/);
  assert.throws(() => createCatalog(data, {maxLeaves: 1}), /exceeds/);
});
