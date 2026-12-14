'use client';

import mapData from 'react-simple-south-korea-map-chart/dist/mapData';
import { REGION_LABELS, REGION_NAMES, type Region } from '@/types/mall';

const regionsByName = new Map(
  (Object.keys(REGION_NAMES) as Region[]).map(code => [REGION_NAMES[code], code])
);

// Label positions in the source map's viewBox. Small cities use a leader line.
const labels: Record<Region, [number, number, number?, number?]> = {
  seoul: [74, 69, 152, 126], incheon: [20, 139, 116, 135],
  gyeonggi: [174, 168], gangwon: [275, 105],
  chungnam: [116, 252], chungbuk: [235, 226],
  sejong: [9, 203, 177, 243], daejeon: [12, 300, 192, 274],
  jeonbuk: [161, 345], jeonnam: [153, 453], gwangju: [13, 392, 141, 408],
  gyeongbuk: [327, 262], daegu: [433, 309, 301, 333],
  gyeongnam: [255, 388], ulsan: [446, 365, 365, 364],
  busan: [412, 441, 348, 403], jeju: [208, 603, 115, 611],
};

interface KoreaMapProps {
  onRegionClick: (region: Region) => void;
  mallCounts: Record<string, number>;
  selectedRegion?: string;
}

export default function KoreaMap({ onRegionClick, mallCounts, selectedRegion }: KoreaMapProps) {
  const regions = mapData.locations.flatMap(location => {
    const code = regionsByName.get(location.name);
    return code ? [{ ...location, code }] : [];
  });

  return (
    <figure className="map-panel">
      <svg viewBox="-56 -15 594 661" role="group" aria-label="대한민국 지도에서 지역 선택" className="korea-map">
        {regions.map(({ code, name, path }) => (
          <path
            key={code}
            d={path}
            role="button"
            tabIndex={0}
            aria-label={`${name}, 쇼핑몰 ${mallCounts[code] || 0}개`}
            aria-pressed={selectedRegion === code}
            data-empty={!mallCounts[code]}
            onClick={() => onRegionClick(code)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onRegionClick(code);
              }
            }}
          >
            <title>{name} · 쇼핑몰 {mallCounts[code] || 0}개</title>
          </path>
        ))}
        {regions.map(({ code, name }) => {
          const [x, y, cityX, cityY] = labels[code];
          return (
            <g key={code} aria-hidden="true" className="map-label" data-selected={selectedRegion === code} data-inline={!cityX}
              onClick={() => onRegionClick(code)}>
              <title>{name} · 쇼핑몰 {mallCounts[code] || 0}개</title>
              {cityX && <>
                <line x1={x + (cityX > x ? 35 : -35)} y1={y} x2={cityX} y2={cityY} />
                <circle cx={cityX} cy={cityY} r="5" />
              </>}
              <text x={x} y={y} dy=".35em" textAnchor="middle">{REGION_LABELS[code]}</text>
            </g>
          );
        })}
      </svg>
      <figcaption>
        지도 경계 <a href="https://github.com/VictorCazanave/svg-maps/tree/master/packages/south-korea"
          target="_blank" rel="noopener noreferrer" className="underline">svg-maps</a> · CC BY 4.0 · 색상 및 상호작용 수정
      </figcaption>
    </figure>
  );
}
