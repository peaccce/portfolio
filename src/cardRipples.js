import {useEffect,useRef} from 'react'
import * as THREE from 'three'

const vertexShader=`
  varying vec2 point;
  void main(){
    point=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`

const fragmentShader=`
  varying vec2 point;
  uniform sampler2D cover;
  uniform sampler2D waves;
  uniform vec2 crop;
  uniform vec2 anchor;
  void main(){
    float height=texture2D(waves,point).r;
    float angle=height*1.63;
    vec2 offset=vec2(sin(angle),cos(angle))*height*.1;
    vec2 sampleAt=(point-anchor)*crop+anchor+offset;
    gl_FragColor=texture2D(cover,sampleAt);
  }
`

function createRippleLayer(){
  const canvas=document.createElement('canvas')
  const context=canvas.getContext('webgl2',{alpha:false,antialias:false})
  if(!context)return null
  const renderer=new THREE.WebGLRenderer({canvas,context})
  const field=document.createElement('canvas')
  const paint=field.getContext('2d')
  const waves=new THREE.CanvasTexture(field)
  waves.generateMipmaps=false
  waves.minFilter=THREE.LinearFilter
  const brush=document.createElement('canvas')
  brush.width=brush.height=80
  const pen=brush.getContext('2d')
  const ring=pen.createRadialGradient(40,40,0,40,40,40)
  ring.addColorStop(0,'#fff0')
  ring.addColorStop(.58,'#fff0')
  ring.addColorStop(.78,'#fff9')
  ring.addColorStop(.88,'#fff4')
  ring.addColorStop(1,'#fff0')
  pen.fillStyle=ring
  pen.fillRect(0,0,80,80)
  const uniforms={
    cover:{value:null},waves:{value:waves},
    crop:{value:new THREE.Vector2()},anchor:{value:new THREE.Vector2()}
  }
  const material=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms})
  const geometry=new THREE.PlaneGeometry(2,2)
  const scene=new THREE.Scene()
  const camera=new THREE.Camera()
  scene.add(new THREE.Mesh(geometry,material))
  canvas.className='card-ripple'
  canvas.setAttribute('aria-hidden','true')
  const textures=new Map()
  let active,frame=0,last
  const drops=[]
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    drops.length=0
    last=null
    active=null
    canvas.remove()
  }
  function draw(now){
    paint.clearRect(0,0,field.width,field.height)
    while(drops.length && now-drops[0].time>1900)drops.shift()
    if(!drops.length){
      stop()
      return
    }
    for(const drop of drops){
      const age=Math.max(0,now-drop.time)/1000
      const size=40+175*(1-Math.exp(-age*1.1))
      paint.globalAlpha=Math.exp(-age*2.45)
      paint.drawImage(brush,drop.x/2-size/2,drop.y/2-size/2,size,size)
    }
    waves.needsUpdate=true
    renderer.render(scene,camera)
    frame=requestAnimationFrame(draw)
  }
  function move(event){
    if(event.pointerType!=='mouse'||context.isContextLost())return
    const card=event.target.closest('.project')
    if(!card)return
    const image=card.querySelector('img')
    if(!image.naturalWidth)return
    const rect=image.getBoundingClientRect()
    if(active!==card||field.width!==Math.ceil(rect.width/2)||field.height!==Math.ceil(rect.height/2)){
      stop()
      active=card
      field.width=Math.ceil(rect.width/2)
      field.height=Math.ceil(rect.height/2)
      paint.globalCompositeOperation='lighter'
      renderer.setSize(Math.round(rect.width),Math.round(rect.height),false)
      if(!textures.has(image)){
        const texture=new THREE.Texture(image)
        texture.needsUpdate=true
        textures.set(image,texture)
      }
      uniforms.cover.value=textures.get(image)
      const aspect=rect.width*image.naturalHeight/(rect.height*image.naturalWidth)
      uniforms.crop.value.set(Math.min(1,aspect),Math.min(1,1/aspect))
      uniforms.anchor.value.set(.5,card.classList.contains('p2') ? .7 : .5)
      image.after(canvas)
    }
    const x=event.clientX-rect.left
    const y=event.clientY-rect.top
    if(last&&Math.hypot(x-last.x,y-last.y)<8)return
    last={x,y}
    drops.push({x,y,time:performance.now()})
    if(drops.length>50)drops.shift()
    if(!frame)frame=requestAnimationFrame(draw)
  }
  canvas.addEventListener('webglcontextlost',stop)
  return {move,dispose(){
    stop()
    textures.forEach(texture=>texture.dispose())
    waves.dispose()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
  }}
}

export function useCardRipples(){
  const grid=useRef(null)
  useEffect(()=>{
    const node=grid.current
    const media=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    let layer
    const move=event=>{
      if(!media.matches)return
      if(layer===undefined)layer=createRippleLayer()
      layer?.move(event)
    }
    const clear=()=>{
      layer?.dispose()
      layer=undefined
    }
    node.addEventListener('pointermove',move)
    media.addEventListener('change',clear)
    return ()=>{
      node.removeEventListener('pointermove',move)
      media.removeEventListener('change',clear)
      clear()
    }
  },[])
  return grid
}
