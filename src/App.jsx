import JapanMap from './components/JapanMap.jsx'
import ParallaxHero from './components/ParallaxHero.jsx'

// 旅遊地圖手冊首頁：先是日本地圖（hover 京都顯示相片），其後接千本鳥居視差封面
export default function App() {
  return (
    <>
      <JapanMap />
      <ParallaxHero />
    </>
  )
}
