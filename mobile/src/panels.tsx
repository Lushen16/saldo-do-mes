// TypeScript React, panels.tsx, navegador e Android, cartões, metas e gráficos
import React,{useRef,useState,useEffect} from 'react'
import {ChartColumn,Wallet,CreditCard,Target,Pencil,Plus,Trash2,X} from 'lucide-react'
import {summary,offset,bill,cents,type Entry} from './ledger'
const pages={'Planilha':Wallet,'Cartões':CreditCard,'Metas':Target,'Gráficos':ChartColumn}
export type Page=keyof typeof pages
export function Navigation({page,select}:{page:Page,select:(p:Page)=>void}){
 return <nav>{(Object.keys(pages) as Page[]).map(p=>{
  const Icon=pages[p]
  return <button key={p} aria-pressed={page===p} onClick={()=>select(p)}><Icon/>{p}</button>
 })}</nav>
}
type Props={page:Page;all:Entry[];month:string;money:(n:number)=>string;persist:(rows:Entry[])=>Promise<void>}
type FormState={kind:'card'|'purchase'|'goal';prev?:Entry;card?:string;remove?:boolean;deposit?:boolean}
const num=(n?:number)=>n==null?'':(n/100).toFixed(2).replace('.',',')
const date=(m:string)=>m.slice(5)+'/'+m.slice(0,4)
const percent=(n:number,d:number)=>d?Math.min(100,n/d*100):0
const titles={card:'Cartão',purchase:'Compra no cartão',goal:'Meta de economia'}
export function Panel({page,all,month,money,persist}:Props){
 const [edit,set]=useState<FormState|null>(null)
 const [error,warn]=useState('')
 const [busy,lock]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{warn('');if(edit)dialog.current?.showModal();else dialog.current?.close()},[edit])
 const cards=all.filter(r=>r.kind==='card')
 const goals=all.filter(r=>r.kind==='goal')
 const total=summary(all,month)
 function actions(info:FormState){
  return <div className="actions"><button aria-label={'Editar '+info.prev?.name} onClick={()=>set(info)}><Pencil/></button>
   <button aria-label={'Excluir '+info.prev?.name} onClick={()=>set({...info,remove:true})}><Trash2/></button></div>
 }
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(!edit||busy)return
  const {prev,kind,remove,deposit,card}=edit
  const form=new FormData(event.currentTarget)
  const get=(s:string)=>String(form.get(s)??'').trim()
  const amount=cents(get('amount'))
  const next=all.filter(r=>r.id!==prev?.id)
  if(remove){
   if(kind==='card'&&all.some(r=>r.card===prev?.id))return warn('O cartão tem compras registradas. Exclua as compras antes de remover o cartão.')
  }else{
   if(!amount||(!deposit&&!get('name')))return warn('Preencha os campos com um nome e valor positivo.')
   if(deposit&&prev){
    const saved=(prev.saved??0)+amount
    if(saved>prev.amount)return warn('O depósito ultrapassa a meta. Informe até '+money(prev.amount-(prev.saved??0))+'.')
    next.push({...prev,saved})
   }else{
    const row:Entry={id:prev?.id??crypto.randomUUID(),name:get('name'),kind,start:prev?.start??month,amount}
    if(kind==='purchase'){
     row.parts=Number(get('parts'));row.card=card
     row.start=get('start')
     if(!/^\d{4}-\d{2}$/.test(row.start)||!Number.isInteger(row.parts)||row.parts<1||row.parts>120||amount<row.parts)return warn('Use de 1 a 120 parcelas de pelo menos um centavo.')
    }
    if(kind==='card')row.due=Number(get('due'))
    if(kind==='goal'){
     const saved=cents(get('saved')||'0')
     if(saved===null||saved>amount)return warn('O valor guardado deve estar entre zero e a meta.')
     row.saved=saved
    }
    next.push(row)
   }
  }
  lock(true)
  try{await persist(next);set(null)}catch{warn('Não foi possível salvar. Tente novamente.')}finally{lock(false)}
 }
 if(page==='Gráficos'){
  const data=[total.fixed,total.once,total.credit],sum=data.reduce((s,n)=>s+n,0)
  const a=percent(data[0],sum),b=percent(data[0]+data[1],sum)
  const months=Array.from({length:6},(_,i)=>offset(month,i-5)).map(m=>{
   const v=summary(all,m);return {m,n:v.once+v.fixed+v.credit}
  })
  const peak=Math.max(...months.map(i=>i.n))
  return <section className="sheet panel"><h2>Despesas do mês</h2><strong>{money(sum)}</strong>
   <div className="chart"><div className="ring" aria-hidden="true" style={{background:sum?'conic-gradient(#116858 '+a+'%,#de9951 '+a+'% '+b+'%,#7761b8 '+b+'%)':'#e4ebe9'}}/>
   <div>{['Fixas','Avulsas','Cartões'].map((s,i)=><p key={s}><i style={{background:['#116858','#de9951','#7761b8'][i]}}/>{s} · {percent(data[i],sum).toFixed(1).replace('.',',')}%<b>{money(data[i])}</b></p>)}</div></div>
   <h3>Últimos seis meses</h3>{months.map(({m,n})=><div className="bar" key={m}><span>{date(m)}</span><div className="meter"><div style={{width:percent(n,peak)+'%'}}/></div><b>{money(n)}</b></div>)}
   <p>As faturas incluem somente as parcelas de cada mês. As metas não entram nas despesas.</p></section>
 }
 return <section className="sheet panel">
 {page==='Cartões'?<>
  <h2>Faturas de {date(month)}</h2><strong>{money(total.credit)}</strong>
  <p>A fatura entra automaticamente nas despesas. Não registre a mesma compra na planilha.</p>
  <button className="primary" onClick={()=>set({kind:'card'})}><Plus/>Adicionar cartão</button>
  {cards.map(c=>{
   const {items,total:invoice,used}=bill(all,c.id,month)
   const due=Math.min(c.due!,new Date(+month.slice(0,4),+month.slice(5),0).getDate())
   return <article key={c.id}><div className="top"><h3>{c.name}</h3>{actions({kind:'card',prev:c})}</div>
    <div className="top"><b>{money(invoice)}</b><small>Vence dia {due}</small></div>
    <div className="meter"><div style={{width:percent(used,c.amount)+'%'}}/></div>
    <p>{used>c.amount?'Acima do limite em ':'Limite livre estimado de '}{money(Math.abs(c.amount-used))}. Limite total de {money(c.amount)}.</p>
    {items.map(i=><div className="line" key={i.row.id}><div>{i.row.name}<small>Parcela {i.index+1} de {i.row.parts}</small></div><b>{money(i.amount)}</b>{actions({kind:'purchase',prev:i.row,card:c.id})}</div>)}
    <button className="soft" onClick={()=>set({kind:'purchase',card:c.id})}><Plus/>Nova compra</button></article>
  })}
  <p>O limite considera esta fatura e as parcelas restantes das compras iniciadas até aqui. Pressupõe que as faturas anteriores foram pagas.</p>
 </>:<>
  <h2>Metas de economia</h2><strong>{money(goals.reduce((n,g)=>n+(g.saved??0),0))}</strong>
  <p>Total guardado em todas as metas. O acompanhamento é independente do mês e não altera o saldo.</p>
  <button className="primary" onClick={()=>set({kind:'goal'})}><Plus/>Criar meta</button>
  {goals.map(g=>{
   const saved=g.saved??0
   return <article key={g.id}><div className="top"><h3>{g.name}</h3>{actions({kind:'goal',prev:g})}</div>
   <b>{money(saved)} de {money(g.amount)}</b><div className="meter"><div style={{width:percent(saved,g.amount)+'%'}}/></div>
   {saved===g.amount?<p>Meta alcançada!</p>:<><p>Faltam {money(g.amount-saved)}</p><button className="soft" onClick={()=>set({kind:'goal',prev:g,deposit:true})}><Plus/>Registrar economia</button></>}</article>
  })}</>}
 <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!busy)set(null)}} aria-labelledby="panel-title">
 {edit&&<form onSubmit={submit}>
  <div className="top"><h2 id="panel-title">{edit.remove?'Confirmar exclusão':edit.deposit?'Registrar economia':titles[edit.kind]}</h2><button type="button" aria-label="Fechar" disabled={busy} onClick={()=>set(null)}><X/></button></div>
  {edit.remove?<p>Excluir {edit.prev?.name}? {edit.kind==='purchase'?'Todas as parcelas serão removidas, inclusive as anteriores.':edit.kind==='goal'?'O valor registrado nessa meta será apagado.':''}</p>:<>
   {edit.kind==='card'&&<p>Use um apelido. Não informe número, senha ou código de segurança.</p>}
   {!edit.deposit&&<label>{edit.kind==='card'?'Apelido':'Nome'}<input name="name" required maxLength={45} defaultValue={edit.prev?.name} placeholder={edit.kind==='card'?'Ex.: Principal':edit.kind==='goal'?'Ex.: Viagem':'Ex.: Notebook'}/></label>}
   <label>{edit.deposit?'Valor guardado agora':edit.kind==='card'?'Limite':edit.kind==='goal'?'Objetivo':'Valor total da compra'} (R$)<input required inputMode="decimal" name="amount" placeholder="0,00" defaultValue={edit.deposit?'':num(edit.prev?.amount)}/></label>
   {edit.kind==='card'&&<label>Dia de vencimento<input name="due" type="number" min="1" max="31" required defaultValue={edit.prev?.due??10}/></label>}
   {edit.kind==='goal'&&!edit.deposit&&<label>Já guardado (R$)<input name="saved" inputMode="decimal" defaultValue={num(edit.prev?.saved??0)}/></label>}
   {edit.kind==='purchase'&&<><label>Parcelas<input name="parts" type="number" min="1" max="120" required defaultValue={edit.prev?.parts??1}/></label>
   <label>Primeira fatura<input type="month" name="start" required min="1900-01" max="9998-12" defaultValue={edit.prev?.start??month}/></label>
   <p>O total será dividido sem juros. {edit.prev?'Editar recalcula todas as parcelas.':''}</p></>}
  </>}
  {error&&<p role="alert">{error}</p>}<button className={'primary'+(edit.remove?' red':'')} disabled={busy}>{edit.remove?'Excluir':'Salvar'}</button>
 </form>}
 </dialog></section>
}
