// Validates the JSON content and indexes it by type and id.
export const sideTypes = Object.freeze(['artwork', 'poem', 'blank']);

export function createCatalog({artworks, poems, pages}, {maxLeaves = Infinity} = {}) {
  const catalog = {artwork: indexById(artworks, 'artwork'), poem: indexById(poems, 'poem')};
  if (!Array.isArray(pages)) throw new Error('pages must be an array');
  if (pages.length > maxLeaves) throw new Error('Page count exceeds reference stack');
  const pageIds = new Set();
  for (const page of pages) {
    if (!page?.id || pageIds.has(page.id)) throw new Error('Missing or duplicate page id: ' + page?.id);
    pageIds.add(page.id);
    for (const side of [page.front, page.back]) {
      if (!side || !sideTypes.includes(side.type)) throw new Error('Invalid page side: ' + page.id);
      if (side.type !== 'blank' && !catalog[side.type].has(side.contentId)) {
        throw new Error('Invalid page reference: ' + page.id);
      }
    }
  }
  return {
    pages,
    resolve(side) {
      return side.type === 'blank' ? undefined : catalog[side.type].get(side.contentId);
    }
  };
}

function indexById(items, label) {
  if (!Array.isArray(items)) throw new Error(label + ' list must be an array');
  const map = new Map();
  for (const item of items) {
    if (!item?.id || map.has(item.id)) throw new Error('Missing or duplicate ' + label + ' id: ' + item?.id);
    map.set(item.id, item);
  }
  return map;
}
