import { useState } from 'react'
import { geoMercator, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import japan from '../data/japan.topojson.json'
import './JapanMap.css'

// ===== 地圖幾何：模組載入時算一次即可，不隨畫面重算 =====
const VIEW_W = 1000
const VIEW_H = 900
// 相片在 viewBox 座標中的位置與大小（HTML 相片與 SVG 虛線共用，兩者才會對齊）
const PHOTO = { x: 30, y: 30, w: 380, h: 250 }

const prefectures = feature(japan, japan.objects.japan).features
const projection = geoMercator().fitExtent(
  [[20, 20], [VIEW_W - 20, VIEW_H - 20]],
  { type: 'FeatureCollection', features: prefectures },
)
const toPath = geoPath(projection)

// 京都府與其他縣分開處理：其他縣畫在底層，京都畫在最上層才不會被鄰縣邊線蓋住
const kyoto = prefectures.find((p) => p.properties.nam_ja === '京都府')
const others = prefectures.filter((p) => p !== kyoto)
const [kx, ky] = toPath.centroid(kyoto)

// 虛線：從京都中心拉一條微彎的線到相片下緣
const anchorX = PHOTO.x + PHOTO.w * 0.8
const anchorY = PHOTO.y + PHOTO.h
const ROUTE = `M ${kx} ${ky} Q ${(kx + anchorX) / 2 + 40} ${(ky + anchorY) / 2 + 20} ${anchorX} ${anchorY}`

// 以百分比定位相片，容器縮放時仍與 SVG 座標一致
const photoStyle = {
  left: `${(PHOTO.x / VIEW_W) * 100}%`,
  top: `${(PHOTO.y / VIEW_H) * 100}%`,
  width: `${(PHOTO.w / VIEW_W) * 100}%`,
  height: `${(PHOTO.h / VIEW_H) * 100}%`,
}

// 日本 2D 地圖：hover（或鍵盤 focus）京都時，虛線連到老照片風格的相片
export default function JapanMap() {
  const [active, setActive] = useState(false)
  const on = () => setActive(true)
  const off = () => setActive(false)

  return (
    <section className="map-section">
      <h2 className="map-title">旅遊地圖手冊</h2>
      <p className="map-hint">將滑鼠移到「京都」看看</p>

      <div className={active ? 'map-stage is-active' : 'map-stage'}>
        <svg className="map-svg" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} role="img" aria-label="日本地圖">
          <defs>
            {/* 虛線由京都往相片「畫」出來：遮罩的實線用 dashoffset 做出描繪動畫 */}
            <mask id="route-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width={VIEW_W} height={VIEW_H}>
              <path className="route-mask" d={ROUTE} pathLength="1" fill="none" stroke="#fff" strokeWidth="8" />
            </mask>
          </defs>

          <g className="land">
            {others.map((p) => (
              <path key={p.properties.id} d={toPath(p)} />
            ))}
          </g>

          <path className="route" d={ROUTE} mask="url(#route-reveal)" fill="none" />

          <g
            className="kyoto"
            tabIndex={0}
            role="button"
            aria-label="京都府"
            onMouseEnter={on}
            onMouseLeave={off}
            onFocus={on}
            onBlur={off}
          >
            <path className="kyoto-shape" d={toPath(kyoto)} />
            {/* 京都面積小，用透明粗線擴大可 hover 的範圍 */}
            <path className="kyoto-hit" d={toPath(kyoto)} />
            <circle className="kyoto-pulse" cx={kx} cy={ky} r="6" />
            <circle className="kyoto-dot" cx={kx} cy={ky} r="5" />
          </g>
        </svg>

        <figure className="photo" style={photoStyle} aria-hidden={!active}>
          <div className="photo-paper" />
          <div className="photo-image">
            <img src="/assets/伏見稻荷/kyoto-photo.webp" alt="京都伏見稻荷的千本鳥居水彩畫" />
          </div>
        </figure>

        {/* 相片邊緣不規則（波浪）用的 SVG 濾鏡：大波浪給紙框，小波浪給相片本身 */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id="wavy-edge" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="wavy-edge-sm" x="-3%" y="-3%" width="106%" height="106%">
            <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      </div>

      <p className="map-credit">地圖資料：地球地図日本（國土地理院），經 dataofjapan/land 轉為 TopoJSON</p>
    </section>
  )
}
