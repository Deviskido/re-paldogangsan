import type { DirectoryMall } from './mall-directory';

export interface Availability {
  id: number;
  name: string;
  state: 'pending' | 'hidden' | 'recovering';
  reason: string;
  since: string;
}

export function readAvailability(rows: unknown, directory: DirectoryMall[]): Availability[] {
  if (!Array.isArray(rows)) throw new Error('접속 상태 목록은 배열이어야 합니다');
  const ids = new Set(directory.map(mall => mall.source_id));
  for (const row of rows) {
    if (!row || !ids.delete(row.id) || !['pending', 'hidden', 'recovering'].includes(row.state)
      || typeof row.name !== 'string' || typeof row.reason !== 'string'
      || !/^\d{4}-\d{2}-\d{2}$/.test(row.since)) {
      throw new Error(`잘못되었거나 중복된 쇼핑몰 접속 상태: ${row?.id}`);
    }
  }
  return rows;
}

export function hiddenIds(rows: Availability[]) {
  return new Set(rows.filter(row => row.state !== 'pending').map(row => row.id));
}
