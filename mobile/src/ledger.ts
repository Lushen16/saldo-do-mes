// TypeScript, ledger.ts, navegador e Android, orçamento mensal
export type Kind = 'fixed' | 'once' | 'income'
export type Entry = { id:string; name:string; amount:number; start:string; end?:string; kind:Kind|'card'|'purchase'|'goal'; card?:string; parts?:number; saved?:number; due?:number }
export function offset(month:string,n:number){
  const [y,m]=month.split('-').map(Number)
  const index=y*12+m-1+n
  return Math.floor(index/12)+'-'+String(index%12+1).padStart(2,'0')
}
export function installment(row:Entry,month:string){
  const [y,m]=month.split('-').map(Number),[year,start]=row.start.split('-').map(Number)
  const index=(y-year)*12+m-start, count=row.parts??1
  if(row.kind!=='purchase'||index<0||index>=count)return {index,amount:0,remaining:0}
  const base=Math.floor(row.amount/count), extra=row.amount%count
  return {index,amount:base+Number(index<extra),remaining:base*(count-index)+Math.max(0,extra-index)}
}
export function bill(all:Entry[],card:string,month:string){
  const items=all.filter(r=>r.kind==='purchase'&&r.card===card).map(row=>({row,...installment(row,month)})).filter(i=>i.amount>0)
  return {items,total:items.reduce((s,i)=>s+i.amount,0),used:items.reduce((s,i)=>s+i.remaining,0)}
}
export function cents(input:string) {
  const match = /^(\d{1,9}|\d{1,3}(?:\.\d{3}){1,2})(?:,(\d{1,2}))?$/.exec(input.trim())
    ?? /^(\d{1,9})\.(\d{1,2})$/.exec(input.trim())
  return match ? Number(match[1].replaceAll('.',''))*100 + Number((match[2] || '').padEnd(2,'0')) : null
}
export function active(row:Entry, month:string) {
  return row.kind==='fixed' ? row.start<=month && (!row.end || month<row.end) : row.start===month
}
export function summary(all:Entry[], month:string) {
  const rows=all.filter(r=>active(r,month))
  const sum=(kind:Kind)=>rows.reduce((n,r)=>r.kind===kind?n+r.amount:n,0)
  const income=sum('income'), fixed=sum('fixed'), once=sum('once')
  const credit=all.reduce((s,r)=>s+(r.kind==='purchase'?installment(r,month).amount:0),0)
  return {rows,income,fixed,once,credit,balance:income-fixed-once-credit}
}
// Cada versão vale até o início da próxima. Edição retroativa preserva mudanças futuras.
export function change(all:Entry[], month:string, prev:Entry|undefined, next:Entry|null) {
  if (!prev) return next ? [...all,next] : all
  const result=all.filter(r=>r.id!==prev.id)
  if (prev.kind==='fixed' && prev.start<month) {
    result.push({...prev,end:month})
  }
  if (next) result.push({...next,end:prev.end})
  return result
}
