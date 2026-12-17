// JavaScript, store.cjs, Node e Playwright, imagens da ficha
const {chromium}=require('playwright')
const {readFileSync}=require('fs')
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage({viewport:{width:1024,height:500}})
const svg=readFileSync('icon.svg','utf8')
const font=readFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2').toString('base64')
await p.setContent(`<style>@font-face{font-family:M;src:url(data:font/woff2;base64,${font})}body{background:#103e36;margin:0;display:flex;align-items:center;height:500px;color:#fff;font:800 66px M;letter-spacing:-3px}svg{width:400px;margin-left:12px}small{display:block;font:500 29px/1.5 M;color:#bdeec9;letter-spacing:0;margin-top:18px}</style>${svg}<div>Saldo do Mês<small>Seus gastos, suas parcelas<br>e seus planos em um só lugar.</small></div>`)
await p.evaluate(()=>document.fonts.ready)
await p.screenshot({path:'dist/Banner.png'})
await p.setViewportSize({width:512,height:512})
await p.setContent('<body style="margin:0">'+svg+'</body>')
await p.screenshot({path:'dist/Icone.png'})
}finally{await b.close()}
})()
