export interface Mall {
  id: string;
  name: string;
  engname: string;
  region: string;
  url: string;
  logo_url?: string;
  description?: string;
  product_count: number;
  last_updated: string;
  status: 'active' | 'inactive' | 'error';
  featured_products?: number;
  categories?: string[];
  opening_year?: number;
}

export interface MallsData {
  metadata: {
    last_updated: string;
    total_malls: number;
    active_malls: number;
  };
  malls: Mall[];
}

export const REGION_NAMES = {
  seoul: '서울특별시',
  busan: '부산광역시',
  daegu: '대구광역시',
  incheon: '인천광역시',
  gwangju: '광주광역시',
  daejeon: '대전광역시',
  ulsan: '울산광역시',
  sejong: '세종특별자치시',
  gyeonggi: '경기도',
  gangwon: '강원도',
  chungbuk: '충청북도',
  chungnam: '충청남도',
  jeonbuk: '전라북도',
  jeonnam: '전라남도',
  gyeongbuk: '경상북도',
  gyeongnam: '경상남도',
  jeju: '제주특별자치도'
};

export type Region = keyof typeof REGION_NAMES;

export const REGION_LABELS: Record<Region, string> = {
  seoul: '서울', busan: '부산', daegu: '대구', incheon: '인천',
  gwangju: '광주', daejeon: '대전', ulsan: '울산', sejong: '세종',
  gyeonggi: '경기', gangwon: '강원', chungbuk: '충북', chungnam: '충남',
  jeonbuk: '전북', jeonnam: '전남', gyeongbuk: '경북', gyeongnam: '경남', jeju: '제주',
};
