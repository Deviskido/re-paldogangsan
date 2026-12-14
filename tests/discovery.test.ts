import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { discover, toInitials } from '../src/lib/discovery';
import { validateCatalog } from '../src/lib/catalog-validation';
import { BRAND, BRAND_ASSETS, BRAND_ICONS, BRAND_META_TITLE, withSubject, withTopic } from '../src/config/brand';
import { BRAND_MARK_VERSION, renderBrandMarkSvg } from '../src/config/brand-mark';

// Search examples stay local to this test, independent of the published inventory.
const updated_at = '2026-01-01T00:00:00Z';
const shops = ['seoul', 'busan'].map(region => ({
  id: region, name: region, engname: region, region, url: `https://${region}.test/`,
  last_updated: updated_at, status: 'active', product_count: region === 'seoul' ? 2 : 1,
}));
function item(id: string, shop: typeof shops[number], name: string, price: number, categories: string[]) {
  return {
    id, name, price, categories, mall_id: shop.id, mall_name: shop.name,
    mall_engname: shop.engname, mall_region: shop.region, created_at: updated_at,
    product_url: shop.url + id, image_url: '/product.svg', search_text: `${name} ${id}`,
  };
}
const data = { mode: 'sample', updated_at, malls: shops, products: [
  item('jeju', shops[0], '제주 감귤', 15000, ['농산물', '과일']),
  item('fish', shops[1], '어묵', 25000, ['수산물']),
  item('beef', shops[0], '한우', 45000, ['정육']),
] };

const { products } = validateCatalog(data);
assert.equal(discover(products).length, products.length);
assert.equal(discover(products, { q: 'ㅎㅇ' })[0]?.name, '한우');
assert.equal(discover(products, { q: '제주감귤' })[0]?.name, '제주 감귤');
assert.equal(discover(products, { q: ' JEJU ' })[0]?.name, '제주 감귤');
assert.equal(discover(products, { q: '[' }).length, 0);
assert.equal(discover(products, { q: '한우', region: 'busan' }).length, 0);
assert.equal(discover(products, { region: 'seoul', categories: ['농산물', '과일'], mode: 'AND' }).length, 1);
assert.equal(discover(products, { categories: ['과일', '정육'], mode: 'OR' }).length, 2);
assert.equal(discover(products, { categories: ['과일', '정육'], mode: 'AND' }).length, 0);
assert.deepEqual(discover(products, { sort: 'price-desc' }).map(p => p.price), [45000, 25000, 15000]);
assert.equal(toInitials('까 따 빠 싸 짜'), 'ㄲㄸㅃㅆㅉ');
for (const change of [
  (c: any) => { c.products[0].price = NaN; },
  (c: any) => { c.products[0].product_url = 'javascript:alert(1)'; },
  (c: any) => { c.products[0].mall_id = 'missing'; },
  (c: any) => { c.products.push(c.products[0]); },
  (c: any) => { c.malls[0].region = 'invalid'; },
  (c: any) => { c.products[0].categories = [1]; },
]) { const copy = structuredClone(data); change(copy); assert.throws(() => validateCatalog(copy)); }
assert.equal(BRAND.name.trim().length > 0, true);
assert.equal(BRAND_META_TITLE, `${BRAND.name} - ${BRAND.metaSubtitle}`);
assert.equal(withTopic('팔도마트'), '팔도마트는');
assert.equal(withTopic('팔도몰'), '팔도몰은');
assert.equal(withSubject('팔도마트'), '팔도마트가');
assert.equal(withSubject('팔도시장'), '팔도시장이');

const root = resolve(__dirname, '..');
const iconSvg = readFileSync(resolve(root, 'public/icon.svg'), 'utf8');
assert.equal(iconSvg, renderBrandMarkSvg());

const faviconIco = readFileSync(resolve(root, 'public/favicon.ico'));
assert.equal(faviconIco.readUInt16LE(0), 0);
assert.equal(faviconIco.readUInt16LE(2), 1);
assert.equal(faviconIco.readUInt16LE(4), 2);
assert.equal(faviconIco[6], 16);
assert.equal(faviconIco[22], 32);

const appleIcon = readFileSync(resolve(root, 'public/apple-touch-icon.png'));
assert.equal(appleIcon.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
assert.equal(appleIcon.readUInt32BE(16), 180);
assert.equal(appleIcon.readUInt32BE(20), 180);

assert.equal(BRAND_ASSETS.iconSvg, `/icon.svg?v=${BRAND_MARK_VERSION}`);
assert.equal(BRAND_ICONS.icon.some(entry => entry.url === BRAND_ASSETS.iconSvg), true);
assert.equal(BRAND_ICONS.icon.some(entry => entry.url === BRAND_ASSETS.faviconIco), true);
assert.equal(BRAND_ICONS.apple[0]?.url, BRAND_ASSETS.appleTouchIcon);

console.log('검색·복합 필터·정렬·초성·데이터·브랜드·파비콘 검증 회귀 테스트 통과');
