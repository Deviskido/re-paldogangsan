import data from '../../data/catalog.json';
import directory from '../../data/local-government-malls/malls.json';
import { validateCatalog } from './catalog-validation';
import { parseMallDirectory } from './mall-directory';

const catalog = validateCatalog(data);
export const products = catalog.products;
export const isSample = catalog.mode === 'sample';
export const updatedAt = catalog.updated_at;
export const malls = parseMallDirectory(directory);

if (!isSample && products.length) {
  const byId = new Map(malls.map(mall => [mall.id, mall]));
  const byName = new Map(malls.map(mall => [mall.engname, mall]));
  const linked = new Map(catalog.malls.map(({ id, engname }) => [
    id, byId.get(id) ?? byName.get(engname),
  ]));
  for (const product of products) {
    const mall = linked.get(product.mall_id);
    if (mall) mall.product_count++;
  }
}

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
