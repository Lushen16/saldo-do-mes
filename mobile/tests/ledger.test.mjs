// JavaScript, ledger.test.mjs, Node 22, testes de orçamento
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summary,change,cents} from '../src/ledger.ts'
test('centavos e validação em português',()=>{
 for(const [input,n] of [['1.200,03',120003],['5.90',590],['0,1',10],['1.000',100000],['',null],['-2',null],['1,002',null],['1.23,50',null]])assert.equal(cents(input),n)
})
const rent={id:'a',start:'2026-12',kind:'fixed',amount:70000,name:'Aluguel'}
test('gastos e renda não se repetem na virada do ano',()=>{
 const rows=[rent,{...rent,id:'b',kind:'once',amount:90},{...rent,id:'c',kind:'income',amount:80000}]
 assert.equal(summary(rows,'2026-11').balance,0)
 assert.equal(summary(rows,'2026-12').balance,9910)
 assert.equal(summary(rows,'2027-01').balance,-70000)
})
test('reajuste, edição retroativa e encerramento preservam histórico',()=>{
 const newRent={...rent,id:'b',amount:90000,start:'2027-02'}
 let rows=change([rent],'2027-02',rent,newRent)
 rows=change(rows,'2027-01',rows[0],{...rent,start:'2027-01',id:'c',amount:80000})
 rows=change(rows,'2027-03',newRent,null)
 assert.deepEqual(['2026-12','2027-01','2027-02','2027-03','2027-04'].map(m=>summary(rows,m).fixed),[70000,80000,90000,0,0])
})

import {bill,offset} from '../src/ledger.ts'
test('centavos, limite e parcelas entre anos',()=>{
 const purchase={id:'p',card:'cartao',kind:'purchase',name:'Compra',start:'2026-12',amount:10000,parts:3}
 const months=[-1,0,1,2,3].map(n=>offset(purchase.start,n))
 assert.deepEqual(months,['2026-11','2026-12','2027-01','2027-02','2027-03'])
 assert.deepEqual(months.map(m=>summary([purchase],m).credit),[0,3334,3333,3333,0])
 assert.deepEqual(months.map(m=>bill([purchase],'cartao',m).used),[0,10000,6666,3333,0])
 assert.equal(bill([purchase],'outro',months[1]).total,0)
})
test('metas e limites não alteram o saldo; parcelas somam o valor original',()=>{
 const entries=['goal','card'].map(kind=>({...rent,kind}))
 assert.equal(summary(entries,rent.start).balance,0)
 for(let parts=1;parts<=120;parts++){
  const row={...rent,kind:'purchase',amount:98765,parts}
  const sum=Array.from({length:parts},(_,i)=>summary([row],offset(row.start,i)).credit).reduce((a,b)=>a+b,0)
  assert.equal(sum,row.amount)
 }
})
