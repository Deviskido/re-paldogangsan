import data from '../../data/catalog.json';
import directory from '../../data/local-government-malls/malls.json';
import availability from '../../data/local-government-malls/availability.json';
import { hiddenIds, readAvailability } from './mall-availability';
import { validateCatalog } from './catalog-validation';
import { parseMallDirectory } from './mall-directory';

const catalog = validateCatalog(data);
export const isSample = catalog.mode === 'sample';
export const updatedAt = catalog.updated_at;
const allMalls = parseMallDirectory(directory);
const hidden = hiddenIds(readAvailability(availability, allMalls));
export const malls = allMalls.filter(mall => !hidden.has(mall.source_id));

function visibleProducts() {
  if (isSample || !catalog.products.length) return catalog.products;
  // Match against the complete directory so a hidden ID cannot fall back to another store.
  const byId = new Map(allMalls.map(mall => [mall.id, mall]));
  const byName = new Map(allMalls.map(mall => [mall.engname, mall]));
  const linked = new Map(catalog.malls.map(({ id, engname }) => [
    id, byId.get(id) ?? byName.get(engname),
  ]));
  return catalog.products.filter(product => {
    const mall = linked.get(product.mall_id);
    if (!mall) return true;
    if (hidden.has(mall.source_id)) return false;
    mall.product_count++;
    return true;
  });
}

export const products = visibleProducts();
export const mallCountsByRegion = malls.reduce<Record<string, number>>((counts, mall) => {
  counts[mall.region] = (counts[mall.region] || 0) + 1;
  return counts;
}, {});
export const regionCount = Object.keys(mallCountsByRegion).length;

const counts = new Map<string, number>();
for (const product of products) {
  for (const category of new Set(product.categories)) {
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
}
export const categories = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b, 'ko'));
export const categoryCounts = Object.fromEntries(counts);
