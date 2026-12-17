// JavaScript, browser.cjs, Node e Playwright, teste do pacote offline no Edge
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge'})
 try{
 for(const width of [375,768,1440]){
 const p=await b.newPage({viewport:{width,height:840}})
 p.setDefaultTimeout(3500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href)
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const value=async n=>{await p.locator('[name=amount]').fill(n);await click('Salvar')}
 const check=async n=>assert.equal((await p.innerText('h1')).replace(/\s/g,''),n)
 await click('Definir renda');await value('3.000,00')
 await click('Adicionar gasto');await p.fill('[name=name]','Café');await value('-9')
 await p.waitForSelector('[role=alert]');await value('9,90')
 await p.getByText('Despesas fixas').click()
 for(const [label,amount] of [['Aluguel','900'],['Transporte','250'],['Compra do mês','500']]){
 await click('Adicionar despesa fixa');await click(label);await value(amount)
 }
 await check('R$1.340,10')
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 if(width===375)await p.screenshot({path:'dist/exemplo.png',fullPage:true})
 await p.reload();await check('R$1.340,10')
 await click('Próximo mês');await check('-R$1.650,00')
 await p.getByText('Despesas fixas').click()
 await click('Editar Aluguel');await value('1000')
 await click('Excluir Transporte');await click('Encerrar despesa');await check('-R$1.500,00')
 await click('Mês anterior');await check('R$1.340,10')
 await p.getByText('Gastos avulsos').click();await click('Excluir Café');await click('Excluir gasto');await check('R$1.350,00')
 assert.deepEqual(errors,[]);console.log(width,'OK')
 }
 }finally{await b.close()}
})()
