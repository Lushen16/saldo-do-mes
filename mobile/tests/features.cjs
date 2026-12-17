// JavaScript, features.cjs, Node e Playwright, fluxos da versão 0.3
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 const p=await b.newPage({viewport:{width:405,height:900},deviceScaleFactor: 8/3})
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(process.env.TEST_NATIVE_VIEW)await p.addInitScript(()=>{
  window.isTauri=true
  window.__TAURI_INTERNALS__={invoke:async(cmd,args)=>{
   if(cmd==='load_ledger')return localStorage.getItem('test-ledger')??'[]'
   if(cmd==='save_ledger')return localStorage.setItem('test-ledger',args.data)
   throw Error(cmd)
  }}
 })
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href)
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const fill=(key,v)=>p.fill('[name='+key+']',v)
 const save=async amount=>{await fill('amount',amount);await click('Salvar')}
 const check=async s=>assert((await p.innerText('main')).replace(/\s/g,'').includes(s))
 const snap=async id=>{
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.evaluate(()=>scrollTo(0,0))
  await p.mouse.move(0,0)
  await p.screenshot({path:'dist/'+id+'.png'})
 }
 await click('Definir renda');await save('4200')
 await click('Adicionar gasto');await fill('name','Mercado');await save('325,90')
 await p.getByText('Despesas fixas').click()
 for(const [name,value] of [['Aluguel','1250'],['Transporte','220']]){
  await click('Adicionar despesa fixa');await click(name);await save(value)
 }
 await click('Cartões');await click('Adicionar cartão');await fill('name','Principal');await save('3000')
 await click('Nova compra');await fill('name','Bicicleta');await fill('parts','3');await save('1000')
 await check('R$333,34');await check('R$2.000,00')
 await click('Próximo mês');await check('R$333,33');await check('R$2.333,34')
 await click('Mês anterior');await snap('02-cartoes')
 await click('Planilha');await check('R$2.070,76');await snap('01-planilha')
 await click('Metas');await click('Criar meta');await fill('name','Viagem');await fill('saved','600');await save('2000')
 await click('Registrar economia');await save('1500');await p.waitForSelector('[role=alert]');await save('200')
 await check('R$800,00');await snap('03-metas')
 await click('Gráficos');await check('R$2.129,24');await snap('04-graficos')
 await p.reload();await check('R$2.070,76');await click('Cartões')
 await click('Excluir Principal');await click('Excluir');await p.waitForSelector('[role=alert]');await click('Fechar')
 await click('Editar Bicicleta');await save('900');await check('R$300,00')
 await click('Excluir Bicicleta');await click('Excluir');await check('R$0,00')
 await click('Metas');await click('Registrar economia');await save('1200');await check('Metaalcançada!')
 assert.deepEqual(errors,[]);console.log('Cartões, parcelas, saldo, metas e gráficos OK')
 }finally{await b.close()}
})()
