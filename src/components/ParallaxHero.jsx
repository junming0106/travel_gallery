import { useEffect, useRef, useState } from 'react'
import './ParallaxHero.css'

// 觸發點：位於場景高度的百分比，滾過畫面中線就讓對應物件彈出
const MARKERS = [
  { target: 'trees-l', top: '15%' },
  { target: 'trees-r', top: '15%' },
  { target: 'torii', top: '32%' },
  { target: 'fox', top: '50%' },
  { target: 'title', top: '66%' },
]

// 千本鳥居視差封面（由原 index.html 改寫為 React 元件）
export default function ParallaxHero() {
  const markerRefs = useRef({})
  const [active, setActive] = useState({}) // { [target]: boolean }

  // 滾動觸發：用 scroll + rAF 判斷位置，往回滾則移除，快速滾動也不會漏掉
  useEffect(() => {
    let ticking = false
    const update = () => {
      ticking = false
      const mid = window.innerHeight / 2
      const next = {}
      for (const { target } of MARKERS) {
        const el = markerRefs.current[target]
        next[target] = !!el && el.getBoundingClientRect().top < mid
      }
      setActive((prev) =>
        MARKERS.every(({ target }) => prev[target] === next[target]) ? prev : next,
      )
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', update)
    }
  }, [])

  const cls = (base, key) => (active[key] ? `${base} is-in` : base)

  return (
    <section className="scene">
      {MARKERS.map(({ target, top }, i) => (
        <i
          key={`${target}-${i}`}
          className="marker"
          style={{ top }}
          ref={(el) => {
            markerRefs.current[target] = el
          }}
        />
      ))}

      <div className="stage">
        <div className="layer bg">
          <img src="/assets/伏見稻荷/forest.webp" alt="陽光灑落的森林小徑" />
        </div>
        <div className={cls('layer torii', 'torii')}>
          <div className="pop"><img src="/assets/伏見稻荷/torii.webp" alt="綿延的朱紅鳥居" /></div>
        </div>
        <div className={cls('layer trees-l', 'trees-l')}>
          <div className="pop"><img src="/assets/伏見稻荷/trees.webp" alt="" /></div>
        </div>
        <div className={cls('layer trees-r', 'trees-r')}>
          <div className="pop"><img src="/assets/伏見稻荷/trees.webp" alt="繡球花與大樹" /></div>
        </div>
        <div className={cls('layer fox', 'fox')}>
          <div className="pop"><img src="/assets/伏見稻荷/fox.webp" alt="石造狐狸像" /></div>
        </div>

        <h1 className={cls('title', 'title')} lang="ja">
          伏見稲荷大社
          <svg className="brush-line" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
            <path
              filter="url(#dry-brush)"
              fill="#fff"
              d="M14,22 C30,4 70,6 130,10 C320,14 540,14 740,17 C870,19 950,18 996,12 C1000,20 990,32 960,38 C880,46 760,46 600,48 C400,50 220,54 100,56 C50,57 20,56 10,46 C2,38 4,28 14,22 Z"
            />
          </svg>
        </h1>

        {/* 手繪毛筆用的 SVG 濾鏡：ink-edge 讓字緣粗糙；dry-brush 做出飛白與毛邊 */}
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          <filter id="ink-edge" x="-5%" y="-10%" width="110%" height="130%">
            <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="dry-brush" x="-2%" y="-40%" width="104%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.35" numOctaves="2" seed="8" result="streak" />
            <feColorMatrix in="streak" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.9" result="mask" />
            <feComposite in="SourceGraphic" in2="mask" operator="in" result="dry" />
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="2" result="edge" />
            <feDisplacementMap in="dry" in2="edge" scale="6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      </div>
    </section>
  )
}
