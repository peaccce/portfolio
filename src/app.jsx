import React,{useEffect,useRef,useState}from'react';import{createRoot}from'react-dom/client';import{AnimatePresence,motion}from'framer-motion';import gsap from'gsap';import Hls from'hls.js';import'./style.css';import'./hero.css';
const STREAM='https://motionsites.org/assets/prompt-video/investor-deck-881239de39/index.m3u8',media='/vendor/sakura-fantasy/docs/media/';
function Video({flip=false}){const r=useRef();useEffect(()=>{let h;if(Hls.isSupported()){h=new Hls();h.loadSource(STREAM);h.attachMedia(r.current)}else if(r.current.canPlayType('application/vnd.apple.mpegurl'))r.current.src=STREAM;return()=>h?.destroy()},[]);return <video ref={r} className={'video '+(flip?'flip':'')} autoPlay muted loop playsInline/>}
function Loading({done}){const[n,setN]=useState(0),w=['Design','Create','Inspire'];useEffect(()=>{let s,f;const tick=t=>{s??=t;let v=Math.min(100,Math.floor((t-s)/27));setN(v);v<100?f=requestAnimationFrame(tick):setTimeout(done,400)};f=requestAnimationFrame(tick);return()=>cancelAnimationFrame(f)},[done]);let i=Math.min(2,Math.floor(n/34));return <motion.div className="loading" exit={{opacity:0}}><span className="load-label">Portfolio</span><AnimatePresence mode="wait"><motion.em className="load-word" key={i} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}}>{w[i]}</motion.em></AnimatePresence><span className="load-count">{String(n).padStart(3,'0')}</span><i style={{transform:`scaleX(${n/100})`}}/></motion.div>}
function Nav(){const[s,setS]=useState(false),[active,setActive]=useState('home');useEffect(()=>{const f=()=>{setS(scrollY>100);const work=document.getElementById('work'),contact=document.getElementById('contact');if(contact&&scrollY>=contact.offsetTop-innerHeight*.4)setActive('contact');else if(work&&scrollY>=work.offsetTop-innerHeight*.3)setActive('work');else setActive('home')};f();addEventListener('scroll',f,{passive:true});addEventListener('resize',f);return()=>{removeEventListener('scroll',f);removeEventListener('resize',f)}},[]);return <nav className={s?'scrolled':''}><a className="logo" href="#home"><i>YX</i></a><b/><a className={active==='home'?'active':''} href="#home">首页 Home</a><a className={active==='work'?'active':''} href="#work">作品 Work</a><b/><a className={'hi '+(active==='contact'?'active':'')} href="#contact">联系 Contact ↗</a></nav>}
const Reveal=({children,className=''})=><motion.div className={className} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:'-80px'}} transition={{duration:.8}}>{children}</motion.div>;
function PhotonHeading({title,italic,ready}){
  const heading=useRef(null)
  useEffect(()=>{
    if(!ready)return
    const node=heading.current
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const letters=Array.from(node.querySelectorAll('[data-photon]'))
      const canvas=node.querySelector('canvas')
      const ctx=canvas.getContext('2d')
      if(!ctx)return
      const texture=document.createElement('canvas')
      texture.width=texture.height=256
      const noise=texture.getContext('2d')
      const grain=noise.createImageData(256,256)
      for(let i=0;i<grain.data.length;i+=4){
        grain.data[i]=grain.data[i+1]=grain.data[i+2]=240
        grain.data[i+3]=255*Math.random()**4
      }
      noise.putImageData(grain,0,0)
      let masks
      let maskSize
      let animation
      const reset=()=>{
        animation?.kill()
        gsap.killTweensOf(letters)
        canvas.hidden=true
        gsap.set(letters,{clearProps:'opacity'})
      }
      const play=()=>{
        reset()
        const size=parseFloat(getComputedStyle(node).fontSize)
        const pad=Math.ceil(size*.6)
        canvas.width=node.clientWidth+2*pad
        canvas.height=node.clientHeight+2*pad
        canvas.style.left=canvas.style.top=-pad+'px'
        if(maskSize!==size){
          maskSize=size
          masks=letters.map(letter=>{
          const style=getComputedStyle(letter)
          const mask=document.createElement('canvas')
          mask.width=mask.height=Math.ceil(size)+2*pad
          const pen=mask.getContext('2d')
          pen.font=style.font
          pen.fillStyle=style.color
          pen.textBaseline='middle'
          pen.fillText(letter.textContent,pad,pad+size/2)
          const source=mask.cloneNode()
          const blur=source.getContext('2d')
          blur.filter='blur('+size*.22+'px)'
          blur.drawImage(mask,0,0)
          return {mask,source}
          })
        }
        const positions=letters.map(letter=>[letter.offsetLeft,letter.offsetTop])
        canvas.hidden=false
        gsap.set(letters,{opacity:0})
        const clock={time:0}
        let frame=-1
        animation=gsap.to(clock,{
          time:1.4+(letters.length-1)*.09,
          duration:1.4+(letters.length-1)*.09,
          ease:'none',
          onUpdate:()=>{
            const tick=Math.floor(clock.time*30)
            if(tick===frame)return
            frame=tick
            ctx.clearRect(0,0,canvas.width,canvas.height)
            masks.forEach(({mask,source},index)=>{
              const t=clock.time-index*.09
              if(t<=0 || t>=1.4)return
              const strength=Math.min(1,t/.3,(1.4-t)/.65)
              const [x,y]=positions[index]
              ctx.globalAlpha=strength*.6
              ctx.drawImage(source,x,y)
              ctx.globalAlpha=strength*.32*Math.min(1,t/.6)
              ctx.drawImage(mask,x,y)
            })
            ctx.globalAlpha=1
            ctx.globalCompositeOperation='source-in'
            const pattern=ctx.createPattern(texture,'repeat')
            ctx.fillStyle=pattern
            ctx.translate(tick*13,tick*7)
            ctx.fillRect(-tick*13,-tick*7,canvas.width,canvas.height)
            ctx.resetTransform()
            ctx.globalCompositeOperation='source-over'
          },
          onComplete:reset
        })
        letters.forEach((letter,index)=>gsap.to(letter,{
          opacity:1,delay:.2+index*.09,duration:1.1,ease:'sine.inOut',overwrite:true
        }))
      }
      let played=false
      const observer=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting){
          played=false
          reset()
        }else if(!played && entry.intersectionRatio>=.8){
          played=true
          play()
        }
      },{threshold:[0,.8]})
      observer.observe(node)
      node.addEventListener('click',play)
      return ()=>{
        observer.disconnect()
        node.removeEventListener('click',play)
        reset()
      }
    })
    return ()=>media.revert()
  },[ready])
  const split=text=>Array.from(text,(char,index)=><span key={index} data-photon>{char}</span>)
  return <h2 ref={heading} style={{position:'relative'}} aria-label={title+' '+italic}>
    {split(title)} <em>{split(italic)}</em>
    <canvas hidden aria-hidden="true" style={{position:'absolute',pointerEvents:'none'}}/>
  </h2>
}
function Head({ready,eye,title,italic,sub}){return <div className="head"><div><small><i/> {eye}</small><PhotonHeading ready={ready} title={title} italic={italic}/><p>{sub}</p></div></div>}
function Characters({text,ready=true}){
  const ref=useRef()
  useEffect(()=>{
    if(!ready)return
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const node=ref.current
      const replay=()=>gsap.fromTo(node.children,
        {clipPath:'inset(-0.5em 100% -0.5em 0)',opacity:0},
        {clipPath:'inset(-0.5em -0.5em -0.5em -0.5em)',opacity:1,duration:.48,stagger:.09,overwrite:true,
          onComplete:()=>gsap.set(node.children,{clearProps:'clipPath'})})
      const observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting){
          replay()
          observer.disconnect()
        }
      })
      observer.observe(node)
      const target=node.closest('a,h1')
      target.addEventListener('pointerenter',replay)
      return ()=>{
        observer.disconnect()
        target.removeEventListener('pointerenter',replay)
        gsap.killTweensOf(node.children)
        gsap.set(node.children,{clearProps:'opacity,clipPath'})
      }
    })
    return ()=>media.revert()
  },[ready,text])
  return <span ref={ref} aria-label={text}>{Array.from(text,(char,index)=>
    <span key={index} aria-hidden="true" style={{display:'inline-block',whiteSpace:'pre'}}>{char}</span>
  )}</span>
}
function Hero({ready}){useEffect(()=>{gsap.fromTo('.hero-in',{opacity:0,y:45},{opacity:1,y:0,duration:1.2,stagger:.1,ease:'power3.out',delay:.15})},[]);return <section className="hero" id="home"><div className="wash"/><div className="hero-copy"><span className="eyebrow hero-in">Portfolio · 2026</span><h1 className="hero-in"><Characters text="杨欣欣" ready={ready}/></h1><p className="role hero-in"><em>Yang Xinxin</em> · 杭州 Hangzhou</p><p className="intro hero-in">浙江科技大学工业设计专业·信息体验设计方向<br/>Industrial Design · Information Experience Design<br/>关注数字界面、服务流程与实体产品之间的体验连接。</p><div className="actions hero-in"><a className="button primary" href="#work">查看作品 View work</a><a className="button" href="#contact">联系我 Contact</a></div></div><div className="scroll">Scroll<i><b/></i></div></section>}
const projects=[
{title:'沿途邮局',en:'Along the Way',type:'数字产品 · Web App',desc:'把纸质明信片的温度与仪式感，转化为无需注册的数字寄送体验。',image:'./projects/along-the-way/cover.png'},
  {title:'NEXT REEL',en:'Movie Discovery Experience',type:'交互设计 · Mobile App',desc:'降低电影发现与观看决策成本，连接影院和在线观影场景。',image:'./projects/next-reel/cover.png'},
  {title:'社区咖啡 O2O',en:'Community Coffee Experience',type:'服务体验 · Mobile App',desc:'通过口味探索与个性化推荐，改善社区咖啡的点单与复购体验。',image:'./projects/coffee-o2o/cover.png'},
  {title:'NEXUS 图标系统',en:'Future AI Workspace Icon System',type:'视觉系统 · Icon Design',desc:'为未来 AI 工作空间建立清晰、一致且可扩展的功能图标语言。',image:'./projects/nexus/cover.png'}
];
import {useCardRipples} from './cardRipples'
function Works({ready}){const grid=useCardRipples();return <section className="section" id="work"><Head ready={ready} eye="精选作品 · Selected Work" title="四个" italic="课程项目" sub="Four projects exploring digital products, interaction, services, and visual systems."/><div className="projects" ref={grid}>{projects.map((p,i)=><motion.a href={`#/project/${['along-the-way','next-reel','coffee-o2o','nexus'][i]}`} className={'project p'+i} key={p.title} initial={{opacity:0,y:35}} whileInView={{opacity:1,y:0}} viewport={{once:true}}><img src={p.image} alt={`${p.title} ${p.en}`}/><div className="dots"/><div className="project-shade"/><div className="hover"><span>查看项目 View — <em>{p.title}</em></span></div><b>0{i+1}</b><div className="project-title"><h3><Characters text={p.title}/></h3><p>{p.desc}</p></div></motion.a>)}</div></section>}

const features=[['轻量创建','无需注册即可创建并自动保存云端草稿。'],['自由表达','组合照片、文字或手写内容，自定义邮票与邮戳。'],['专属分享','生成不可猜测的阅读链接，把明信片寄给特定的人。'],['状态反馈','查看对方是否打开，并可撤回链接或重新发布。'],['数字留存','收件人可以把收到的明信片保存为数字纪念品。'],['响应式体验','适配不同屏幕，让创作与阅读在多端保持连贯。']];
function CaseTitle({title,second,accent=false}){
  const heading=useRef(null)
  useEffect(()=>{
    const node=heading.current
    const page=node.closest('main')
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const letters=node.querySelectorAll('[data-character]')
      const intro=node.parentElement
      const entrance=gsap.timeline()
      entrance.from(intro.querySelector('small'),{opacity:0,y:12,duration:.45},0)
      entrance.fromTo(letters,{
        yPercent:105,clipPath:'inset(-25% -15% 125% -15%)'
      },{
        yPercent:0,clipPath:'inset(-25% -15% -25% -15%)',
        stagger:.055,duration:.85,ease:'power3.out',clearProps:'clipPath,transform'
      },.08)
      entrance.from(intro.querySelectorAll('h2,p'),{
        opacity:0,y:22,duration:.65,stagger:.09,ease:'power2.out'
      },.45)
      const wave=()=>{
        if(entrance.isActive())return
        gsap.fromTo(letters,{yPercent:0},{
          yPercent:-9,duration:.22,stagger:.045,yoyo:true,repeat:1,
          ease:'sine.inOut',overwrite:true,clearProps:'transform'
        })
      }
      node.addEventListener('pointerenter',wave)
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(({target,isIntersecting})=>{
          if(!isIntersecting)return
          observer.unobserve(target)
          const image=target.matches('img')
          target.animate(image ? [
            {clipPath:'inset(0 0 100% 0)',opacity:0},
            {clipPath:'inset(0 0 0% 0)',opacity:1}
          ] : [
            {transform:'translateY(18px)',opacity:0},
            {transform:'translateY(0)',opacity:1}
          ],{duration:image?850:550,easing:'cubic-bezier(.22,1,.36,1)'})
        })
      },{rootMargin:'0px 0px -8% 0px'})
      page.querySelectorAll('section img, section h2').forEach(element=>{
        if(!intro.contains(element))observer.observe(element)
      })
      return ()=>{
        observer.disconnect()
        node.removeEventListener('pointerenter',wave)
        gsap.killTweensOf(letters)
        gsap.set(letters,{clearProps:'transform,clipPath'})
      }
    })
    return ()=>media.revert()
  },[])
  const split=text=>Array.from(text,(character,index)=>
    <span key={index} data-character style={{display:'inline-block'}}>{character}</span>
  )
  return <h1 ref={heading} aria-label={[title,second].filter(Boolean).join(' ')}>
    {split(title)}
    {second && <><br/>{accent ? <em>{split(second)}</em> : split(second)}</>}
  </h1>
}
function PaperCover(){
  const surface=useRef(null)
  useEffect(()=>{
    const node=surface.current
    const canvas=node.querySelector('canvas')
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const media=gsap.matchMedia()
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',()=>{
      const folds=[]
      let frame=0
      let last
      const makeCrease=()=>{
        const tile=document.createElement('canvas')
        tile.width=tile.height=320
        const pen=tile.getContext('2d')
        pen.translate(160,160)
        const ridge=(x,y,cx,cy,dx,dy,width)=>{
          const path=new Path2D()
          path.moveTo(x,y)
          path.quadraticCurveTo(cx,cy,dx,dy)
          path.quadraticCurveTo(cx,cy+width,x,y)
          pen.fillStyle='rgba(255,255,255,.65)'
          pen.shadowColor='rgba(55,43,30,.28)'
          pen.shadowBlur=13
          pen.shadowOffsetY=7
          pen.fill(path)
          pen.shadowColor='transparent'
          pen.strokeStyle='rgba(255,255,255,.4)'
          pen.lineWidth=1.5
          pen.stroke(path)
        }
        ridge(-117,-28,-34,88,54,14,9)
        ridge(54,14,94,-56,110,-78,6)
        ridge(54,14,24,36,43,100,5)
        ridge(-117,-28,-88,-46,-54,-89,4)
        const fade=pen.createRadialGradient(0,0,30,0,0,150)
        fade.addColorStop(0,'white')
        fade.addColorStop(1,'transparent')
        pen.globalCompositeOperation='destination-in'
        pen.fillStyle=fade
        pen.fillRect(-160,-160,320,320)
        return tile
      }
      const crease=makeCrease()
      const draw=now=>{
        ctx.clearRect(0,0,canvas.width,canvas.height)
        for(let i=folds.length-1;i>=0;i--){
          const fold=folds[i]
          const age=Math.max(0,(now-fold.time-2000)/1050)
          if(age>=1){
            folds.splice(i,1)
            continue
          }
          ctx.save()
          ctx.translate(fold.x,fold.y)
          ctx.rotate(fold.angle)
          ctx.scale(fold.scale,fold.scale*(1-age*.18))
          ctx.globalAlpha=(1-age)**2*.85
          ctx.drawImage(crease,-160,-160)
          ctx.restore()
        }
        frame=folds.length?requestAnimationFrame(draw):0
        if(!frame)canvas.hidden=true
      }
      const move=event=>{
        if(event.pointerType!=='mouse')return
        const rect=node.getBoundingClientRect()
        const x=event.clientX-rect.left
        const y=event.clientY-rect.top
        if(last && Math.hypot(x-last.x,y-last.y)<105)return
        const angle=Math.random()*Math.PI*2
        last={x,y}
        if(!frame){
          canvas.width=Math.round(rect.width)
          canvas.height=Math.round(rect.height)
          canvas.hidden=false
          frame=requestAnimationFrame(draw)
        }
        folds.push({x,y,angle,scale:.65+Math.random()*.45,time:performance.now()})
        if(folds.length>24)folds.shift()
      }
      const leave=()=>{last=null}
      node.addEventListener('pointermove',move)
      node.addEventListener('pointerleave',leave)
      return ()=>{
        node.removeEventListener('pointermove',move)
        node.removeEventListener('pointerleave',leave)
        cancelAnimationFrame(frame)
        canvas.hidden=true
      }
    })
    return ()=>media.revert()
  },[])
  return <div ref={surface} style={{position:'relative',pointerEvents:'auto',overflow:'hidden',borderRadius:10}}>
    <img src="./projects/along-the-way/cover.png" alt="沿途邮局电子明信片 Web App 首页静态设计稿"/>
    <canvas hidden aria-hidden="true" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
  </div>
}
function AlongDetail(){return <main className="case"><header className="case-nav"><a href="#home">← 返回作品集 Back</a><span>01 / 04</span></header><section className="case-hero"><div className="case-intro"><small>数字产品 · 情感化社交服务 · Web App</small><CaseTitle title="沿途邮局"/><h2>Along the Way</h2><p>把传统明信片的创作与寄送体验转化为轻量数字服务，在即时通讯之外，重新保留表达的温度、个性与仪式感。</p></div><figure className="case-preview"><div className="preview-bar"><span>首页视觉方案 · Homepage Design</span><b>静态界面展示 · Non-interactive preview</b></div><div className="preview-canvas"><PaperCover/></div><figcaption>图 01 · 最终首页视觉设计。画面中的按钮仅为界面方案展示，不提供点击交互。</figcaption></figure></section><section className="case-overview"><div><small>背景 · Context</small><h3>方便的线上问候，为什么仍显得轻飘？</h3></div><p>即时通讯让问候触手可及，却也削弱了纸质明信片具有的创作过程、专属感和纪念价值。项目尝试保留“挑选、书写、寄出、等待阅读”的情感节奏，同时降低实体寄送的时间与操作门槛。</p></section><section className="case-focus"><small>设计目标 · Design Goal</small><h2>低门槛，不等于低情感浓度。</h2><div className="case-principles"><article><b>01</b><h3>无需注册</h3><p>减少开始表达前的阻碍。</p></article><article><b>02</b><h3>保留创作感</h3><p>让照片、文字、手写和邮票共同形成个人表达。</p></article><article><b>03</b><h3>建立寄送感</h3><p>用专属链接、打开状态与撤回机制构成完整寄送关系。</p></article></div></section><section className="case-flow"><div><small>核心体验 · Core Journey</small><h2>创作 → 发布 → 阅读 → 留存</h2></div><ol><li><b>01</b><span>选择横版或竖版明信片</span></li><li><b>02</b><span>上传照片并编辑寄语</span></li><li><b>03</b><span>定制邮票与邮戳</span></li><li><b>04</b><span>发布并分享专属链接</span></li><li><b>05</b><span>查看阅读状态或撤回</span></li><li><b>06</b><span>由收件人保存为纪念品</span></li></ol></section><section className="case-features"><small>功能系统 · Feature System</small><h2>围绕一次完整寄送建立功能，而不是堆叠编辑工具。</h2><div>{features.map((f,i)=><article key={f[0]}><b>0{i+1}</b><h3>{f[0]}</h3><p>{f[1]}</p></article>)}</div></section><section className="case-tech"><div><small>最终产出 · Outcome</small><h2>响应式电子明信片 Web App</h2></div><div><span>Next.js</span><span>React</span><span>TypeScript</span><span>Tailwind CSS</span><span>Supabase</span></div></section><footer className="case-end"><small>Next Project</small><a href="#/project/next-reel">NEXT REEL →</a></footer></main>}
function ReportFigure({src,title,caption}){return <figure className="report-figure"><div><img src={src} alt={title}/></div><figcaption><b>{title}</b><p>{caption}</p></figcaption></figure>}
function NextReelDetail(){return <main className="case next-case"><header className="case-nav"><a href="#home">← 返回作品集 Back</a><span>02 / 04</span></header><section className="next-hero"><small>交互设计 · 电影发现体验 · Mobile App</small><CaseTitle title="NEXT" second="REEL"/><p>让每一次电影发现，都更接近一次真正的观看。</p></section><section className="case-overview"><div><small>设计挑战 · Challenge</small><h3>找到一部想看的电影，不应该消耗掉观看本身的耐心。</h3></div><p>电影信息分散在内容平台、影院与流媒体服务中。用户既要判断“值不值得看”，还要比较票价、排片与播放渠道。项目聚焦电影发现和观看决策之间的断层，尝试把推荐、判断与观看路径连接起来。</p></section><section className="next-goals"><div><small>设计目标 · Design Objectives</small><h2>从发现到观看，减少搜索、比较与重复跳转。</h2><div className="next-goal-list"><article><b>01</b><h3>降低发现成本</h3><p>通过个性化推荐、主题片单与分类筛选，帮助用户更快发现感兴趣的电影。</p></article><article><b>02</b><h3>提升决策效率</h3><p>集中呈现评分、影评、票价、排片及播放渠道，让信息更容易比较。</p></article><article><b>03</b><h3>连接观看场景</h3><p>将影院观影与在线观影纳入同一决策路径，减少不必要的跳转。</p></article></div></div><ReportFigure src="./projects/next-reel/process/design-goals.png" title="设计目标" caption="从研究洞察提炼出的三项体验目标。"/></section><section className="next-process"><header><small>推演与验证 · Process</small><h2>不是直接画最终界面，而是先比较不同的决策路径。</h2></header><div className="report-grid"><ReportFigure src="./projects/next-reel/process/concept-evaluation.png" title="方案评估" caption="通过任务对比识别不同方案的优势与路径问题。"/><ReportFigure src="./projects/next-reel/process/key-user-flow.png" title="主要任务流程" caption="连接电影发现、平台选择、观看与观后反馈。"/></div></section><section className="next-prototype"><div><small>交互原型 · Interactive Prototype</small><h2>用状态引导发现，用路径完成观看。</h2><p>首页从用户当下的观影状态切入，将“去影院”与“在线看”作为清晰入口，再结合个性推荐和电影详情支持快速判断。</p></div><ReportFigure src="./projects/next-reel/process/interactive-prototype.png" title="交互原型" caption="最终原型中的首页界面。画面为静态展示，不提供点击交互。"/></section><section className="case-tech"><div><small>最终产出 · Outcome</small><h2>电影发现与观看决策移动端原型</h2></div><div><span>用户研究</span><span>信息架构</span><span>任务流程</span><span>纸原型</span><span>交互原型</span></div></section><footer className="case-end next-end"><small>Next Project</small><a href="#/project/coffee-o2o">社区咖啡 O2O →</a></footer></main>}
const coffeeScreens=[['taste-preference.png','口味偏好','把抽象偏好转化为可选择的口味维度。'],['recommendation.png','推荐结果','解释推荐理由，帮助用户建立选择信心。'],['pickup-guide.png','取餐指引','将线上订单衔接到社区门店取餐。'],['experience-log.png','体验记录','在饮用后记录真实口感与感受。'],['taste-profile.png','口味档案','沉淀长期偏好，支持后续推荐。'],['new-discovery.png','新品探索','基于既有档案继续发现新的风味。']];
function CoffeeScreen({item,index}){return <figure className="coffee-screen"><div><img src={`./projects/coffee-o2o/screens/${item[0]}`} alt={`${item[1]}静态界面设计稿`}/></div><figcaption><b>0{index+1} · {item[1]}</b><p>{item[2]}</p></figcaption></figure>}
function CoffeeDetail(){return <main className="case coffee-case"><header className="case-nav"><a href="#home">← 返回作品集 Back</a><span>03 / 04</span></header><section className="coffee-hero"><div><small>服务体验 · 个性化推荐 · Mobile App</small><CaseTitle title="社区咖啡" second="O2O" accent/><p>从“我要喝什么”开始，建立一套能够被理解、记录并持续进化的个人口味体验。</p></div><figure><img src="./projects/coffee-o2o/cover.png" alt="社区咖啡 O2O 首页静态界面设计稿"/><figcaption>首页视觉设计 · Static homepage preview</figcaption></figure></section><section className="case-overview"><div><small>设计挑战 · Challenge</small><h3>菜单越来越丰富，但用户并没有因此更容易选到适合自己的咖啡。</h3></div><p>传统点单通常依赖品名、图片或短暂促销，用户难以把“偏甜、果酸、奶感、浓度”等真实口味需求转换成具体选择。本项目将社区门店、线上点单和饮用后的口味记录连接起来，让推荐随体验积累逐步变得更准确。</p></section><section className="coffee-strategy"><small>体验策略 · Experience Strategy</small><h2>推荐不是终点，理解自己的口味才是。</h2><div><article><b>01</b><h3>表达口味</h3><p>用易理解的感官维度代替复杂咖啡术语。</p></article><article><b>02</b><h3>解释推荐</h3><p>展示匹配依据，而不是只给出一个结果。</p></article><article><b>03</b><h3>记录反馈</h3><p>把每次饮用体验转化为下一次推荐依据。</p></article><article><b>04</b><h3>持续探索</h3><p>在稳定偏好之外提供适度的新风味发现。</p></article></div></section><section className="coffee-journey"><header><small>核心旅程 · Core Journey</small><h2>探索 → 推荐 → 下单 → 取餐 → 记录 → 再发现</h2><p>六个关键界面组成从选择到复购的体验闭环。以下均为静态界面设计稿，不提供点击交互。</p></header><div className="coffee-gallery">{coffeeScreens.map((item,i)=><CoffeeScreen item={item} index={i} key={item[0]}/>)}</div></section><section className="case-tech"><div><small>最终产出 · Outcome</small><h2>社区咖啡个性化点单与口味管理原型</h2></div><div><span>口味探索</span><span>个性推荐</span><span>移动点单</span><span>取餐指引</span><span>口味档案</span></div></section><footer className="case-end coffee-end"><small>Next Project</small><a href="#/project/nexus">NEXUS 图标系统 →</a></footer></main>}
const nexusFunctions=[['01','意图解析','理解用户目标'],['02','任务编排','组织执行步骤'],['03','记忆追溯','调用过去信息'],['04','来源追溯','核查原始数据'],['05','工作流复用','再次调用已有流程'],['06','结果验证','检查输出质量'],['07','知识关联','建立知识联系'],['08','多智能体协作','分工协同执行']]
function NexusDetail(){return <main className="case nexus-case"><header className="case-nav"><a href="#home">← 返回作品集 Back</a><span>04 / 04</span></header><section className="nexus-hero"><div><small>视觉系统 · Icon Design · AI Workspace</small><CaseTitle title="NEXUS"/><h2>Future AI Workspace<br/>Icon System</h2><p>从功能语义出发，为未来 AI 工作空间建立清晰、一致且可扩展的图标语言。</p></div><figure><img src="./projects/nexus/cover.png" alt="NEXUS 未来 AI 工作空间图标系统完整设计板"/><figcaption>完整设计板 · Full design board</figcaption></figure></section><section className="case-overview"><div><small>设计语境 · Context</small><h3>AI 工具能力越来越复杂，功能入口却不能越来越难懂。</h3></div><p>NEXUS 面向知识工作者的未来 AI 工作空间，覆盖研究分析、内容创作、项目管理与知识管理。项目将抽象的智能功能转译为可识别的视觉符号，帮助用户理解目标、组织任务、连接知识并验证结果。</p></section><section className="nexus-system"><header><small>功能系统 · Function System</small><h2>用八个核心动作，建立统一的功能认知。</h2></header><div>{nexusFunctions.map(item=><article key={item[0]}><b>{item[0]}</b><h3>{item[1]}</h3><p>{item[2]}</p></article>)}</div></section><section className="nexus-process"><div><small>设计推演 · Design Process</small><h2>语义先行，再进入造型。</h2><p>从“提取、聚焦、回溯、调用、关联、连接、分工、协同”等语义关键词开始，为每项功能进行多方向草图发散，再筛选能够兼顾动作含义、识别速度和系统一致性的方案。</p></div><ol><li><b>01</b><span>研究 ChatGPT、Notion、Perplexity 与 n8n 的功能表达</span></li><li><b>02</b><span>拆解八项功能的动作与语义关键词</span></li><li><b>03</b><span>通过草图发散比较不同隐喻和构形</span></li><li><b>04</b><span>统一线宽、端点、连接与安全区域</span></li></ol></section><section className="nexus-board"><header><small>完整呈现 · Full Board</small><h2>从研究到应用，保留设计系统的完整证据链。</h2></header><figure><img src="./projects/nexus/cover.png" alt="NEXUS 图标系统从竞品研究、草图到界面应用的完整设计板"/><figcaption>设计板包含竞品研究、语义关键词、草图发散、图标规范、UI 应用与用户测试。</figcaption></figure></section><section className="nexus-result"><div><small>验证与迭代 · Validation</small><h2>平均正确识别率 92%</h2></div><p>通过 5 名目标用户的图标识别测试定位三处主要误解，并针对“记忆追溯”的视觉表达、“知识关联”的节点结构，以及整体线条和圆角风格完成迭代。</p></section><footer className="case-end nexus-end"><a href="#work"><span aria-hidden="true">←</span>返回作品列表</a></footer></main>}
function PendingDetail({project,index}){return <main className="case pending"><header className="case-nav"><a href="#home">← 返回作品集 Back</a><span>0{index+1} / 04</span></header><section><img src={project.image} alt={project.title}/><small>{project.type}</small><h1>{project.title}</h1><h2>{project.en}</h2><p>{project.desc}</p><b>项目详情正在整理中 · Case study coming next.</b></section></main>}
function ContactHeading(){
  const heading=useRef(null)
  useEffect(()=>{
    const node=heading.current
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      const lines=node.querySelectorAll('[data-line]')
      const cursor=node.querySelector('[data-cursor]')
      const wave=node.querySelector('feDisplacementMap')
      const design=lines[1]
      const noise=node.querySelector('feTurbulence')
      let animation
      const reset=()=>{
        wave.setAttribute('scale','0')
        noise.setAttribute('seed','1')
        design.style.filter=''
        animation?.kill()
        gsap.set(lines,{clearProps:'clipPath'})
        gsap.set(cursor,{opacity:0})
      }
      const play=()=>{
        reset()
        gsap.set(lines,{clipPath:'inset(-0.5em 100% -0.5em 0px)'})
        animation=gsap.timeline({onComplete:reset})
        lines.forEach((line,index)=>{
          const duration=index===0 ? .82 : .62
          const start=animation.duration()
          const left=line.offsetLeft
          animation.set(cursor,{
            opacity:1,x:left,y:line.offsetTop,height:line.offsetHeight
          },start)
          animation.to(line,{
            clipPath:'inset(-0.5em 0% -0.5em 0px)',duration,ease:'none'
          },start)
          animation.to(cursor,{x:left+line.offsetWidth,duration,ease:'none'},start)
        })
        animation.to(cursor,{opacity:0,duration:.22})
        const ripple={progress:0}
        animation.call(()=>{
          gsap.set(lines,{clearProps:'clipPath'})
          design.style.filter='url(#contact-wave)'
        })
        animation.to(ripple,{
          progress:1,duration:1.35,ease:'none',
          onUpdate:()=>{
            const t=ripple.progress
            wave.setAttribute('scale',String(design.offsetHeight*.24*Math.sin(t*Math.PI)))
            noise.setAttribute('baseFrequency',`${.006+.004*t} .012`)
          }
        })
      }
      let played=false
      const observer=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting){
          played=false
          reset()
        }else if(!played && entry.intersectionRatio>=.7){
          played=true
          play()
        }
      },{threshold:[0,.7]})
      observer.observe(node)
      node.addEventListener('click',play)
      return ()=>{
        observer.disconnect()
        node.removeEventListener('click',play)
        reset()
      }
    })
    return ()=>media.revert()
  },[])
  return <h2 ref={heading} style={{position:'relative'}} aria-label="Let's talk design.">
    <svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
      <filter id="contact-wave" x="-20%" y="-60%" width="140%" height="220%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="1" result="waves"/>
        <feDisplacementMap in="SourceGraphic" in2="waves" scale="0" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </svg>
    <span data-line style={{display:'inline-block'}}>Let's talk</span><br/><em data-line style={{display:'inline-block'}}>design.</em>
    <span data-cursor aria-hidden="true" style={{position:'absolute',left:0,top:0,width:'.035em',background:'currentColor',opacity:0,pointerEvents:'none'}}/>
  </h2>
}
function Footer(){return <><section className="stats"><Reveal><b>03</b><span>大三学生 · Junior Student</span></Reveal><Reveal><b>04</b><span>课程项目 · Course Projects</span></Reveal><Reveal><b>HZ</b><span>杭州 · Hangzhou</span></Reveal></section><footer id="contact"><div className="footer-wash"/><div className="footer-copy"><span className="eyebrow">保持联系 · Get in touch</span><ContactHeading/><a className="button primary" href="mailto:166116047@qq.com">166116047@qq.com ↗</a></div><div className="footer-bar"><div><a href="mailto:166116047@qq.com">Email</a><a href="tel:19057251219">Tel · 19057251219</a></div><p><i/> 浙江科技大学 · Zhejiang University of Science and Technology</p><span>杨欣欣 · © 2026</span></div></footer></>}
function Home({showIntro}){
  const[l,setL]=useState(showIntro)
  const[ready,setReady]=useState(!showIntro)
  React.useLayoutEffect(()=>{
    if(location.hash==='#work')document.getElementById('work')?.scrollIntoView({behavior:'instant'})
  },[])
  return <><AnimatePresence onExitComplete={()=>setReady(true)}>{l&&<Loading done={()=>setL(false)}/>}</AnimatePresence><Nav/><Hero ready={!l}/><Works ready={ready}/><Footer/></>}
function App(){
  const[hash,setHash]=useState(location.hash);const[showIntro,setShowIntro]=useState(!hash.startsWith("#/project/"));useEffect(()=>{const onHash=()=>{setHash(location.hash);if(location.hash.startsWith('#/project/')){setShowIntro(false)}};addEventListener('hashchange',onHash);return()=>removeEventListener('hashchange',onHash)},[]);const slug=hash.match(/^#\/project\/(.+)$/)?.[1];
  React.useLayoutEffect(()=>{
    if(slug)window.scrollTo({top:0,left:0,behavior:"instant"})
  },[slug])
  if(!slug)return <Home showIntro={showIntro}/>;if(slug==='along-the-way')return <AlongDetail/>;if(slug==='next-reel')return <NextReelDetail/>;if(slug==='coffee-o2o')return <CoffeeDetail/>;if(slug==='nexus')return <NexusDetail/>;const slugs=['along-the-way','next-reel','coffee-o2o','nexus'],index=slugs.indexOf(slug);return index>0?<PendingDetail project={projects[index]} index={index}/>:<Home showIntro={showIntro}/>}createRoot(document.getElementById('root')).render(<App/>);
