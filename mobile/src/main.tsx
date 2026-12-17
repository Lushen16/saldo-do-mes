// TypeScript React, main.tsx, Android e navegador, Saldo do Mês
import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {invoke,isTauri} from '@tauri-apps/api/core'
import {Wallet,ChevronLeft,ChevronRight,Plus,Repeat2,ReceiptText,Pencil,Trash2,X,ArrowDownLeft,ArrowUpRight} from 'lucide-react'
import '@fontsource-variable/manrope'
import './style.css'
import {Panel,Navigation,type Page} from './panels'
import {change,cents,summary,type Entry,type Kind} from './ledger'

const key='saldo-do-mes-v1'
const money=(n:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100)
const monthKey=(d:Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')
const titles={fixed:'Despesa fixa',once:'Gasto avulso',income:'Renda mensal'}
const presets=['Aluguel','Transporte','Compra do mês','Internet','Energia','Água']
type Editor={kind:Kind,prev?:Entry,remove?:boolean}
async function read(){
 const data=JSON.parse(isTauri()?await invoke<string>('load_ledger'):localStorage.getItem(key)??'[]')
 if(!Array.isArray(data)||data.some(r=>!Number.isSafeInteger(r.amount)||typeof r.name!=='string'||!r.start))throw Error()
 return data as Entry[]
}
function App({initial}:{initial:Entry[]}){
 const [all,setAll]=useState(initial)
 const [page,setPage]=useState<Page>('Planilha')
 async function persist(updated:Entry[]){
   const data=JSON.stringify(updated)
   if(isTauri())await invoke('save_ledger',{data})
   else localStorage.setItem(key,data)
   setAll(updated)
 }
 const [date,setDate]=useState(()=>new Date())
 const [tab,setTab]=useState<'fixed'|'once'>('once')
 const [edit,setEdit]=useState<Editor|null>(null)
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)
 const dialog=useRef<HTMLDialogElement>(null)
 const month=monthKey(date)
 const label=date.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())
 const {rows,income,fixed,once,balance,credit}=summary(all,month)
 const visible=rows.filter(r=>r.kind===tab)
 const shift=(n:number)=>setDate(new Date(date.getFullYear(),date.getMonth()+n,1))
 useEffect(()=>{setError(''); if(edit)dialog.current?.showModal();else dialog.current?.close()},[edit])
 async function submit(event:React.FormEvent<HTMLFormElement>){
   event.preventDefault()
   if(!edit||busy)return
   const {prev,kind,remove}=edit
   const form=new FormData(event.currentTarget)
   const amount=cents(String(form.get('amount')))
   const name=kind==='income'?'Renda':String(form.get('name')??'').trim()
   if(!remove&&(!name||amount===null||(kind!=='income'&&!amount)))return setError('Informe um nome e um valor válido em reais. Exemplo: 35,90.')
   const next=remove?null:{id:crypto.randomUUID(),kind,start:month,amount:amount!,name}
   const updated=change(all,month,prev,next)
   setBusy(true)
   try{
     await persist(updated);setEdit(null)
   }catch{setError('Não foi possível salvar neste dispositivo. Tente novamente.')}
   finally{setBusy(false)}
 }
 const pct=income?Math.min(100,100*(fixed+once+credit)/income):0
 return <main>
 <header><div className="brand"><span><Wallet size={21}/></span>Saldo do Mês</div>
 <div className="month"><button aria-label="Mês anterior" onClick={()=>shift(-1)}><ChevronLeft/></button>
 <button onClick={()=>setDate(new Date())} title="Voltar ao mês atual">{label}</button>
 <button aria-label="Próximo mês" onClick={()=>shift(1)}><ChevronRight/></button></div></header>
 <Navigation page={page} select={setPage}/>
 {page==='Planilha'?<>
 <section className="hero" aria-live="polite">
 <div className="top"><span>Saldo previsto</span><button onClick={()=>setEdit({kind:'income',prev:rows.find(r=>r.kind==='income')})}><Pencil size={14}/>{income?'Editar renda':'Definir renda'}</button></div>
 <h1>{money(balance)}</h1>
 <div className="track"><div style={{width:pct+'%',background:balance<0?'#ffba95':undefined}}/></div>
 <div className="stats"><div><span><ArrowDownLeft/>Renda</span><b>{money(income)}</b></div><div><span><ArrowUpRight/>Despesas</span><b>{money(fixed+once+credit)}</b></div></div>
 {credit>0&&<button className="bill-link" onClick={()=>setPage('Cartões')}>Cartões incluídos nas despesas · {money(credit)} <ChevronRight/></button>}
 </section>
 <section className="sheet">
 <div className="tabs">{(['once','fixed'] as const).map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t==='once'?<ReceiptText/>:<Repeat2/>}<span>{t==='once'?'Gastos avulsos':'Despesas fixas'}<b>{money(t==='once'?once:fixed)}</b></span></button>)}</div>
 <p>{tab==='fixed'?'Repetem-se todo mês até você encerrar.':'Entram apenas no mês selecionado.'}</p>
 {visible.length?<table><thead><tr><th>Descrição</th><th>Valor</th><th aria-label="Ações"/></tr></thead>
 <tbody>{visible.map(row=><tr key={row.id}><td>{row.name}</td><td>{money(row.amount)}</td><td><div>
 <button aria-label={'Editar '+row.name} onClick={()=>setEdit({kind:tab,prev:row})}><Pencil/></button>
 <button aria-label={'Excluir '+row.name} onClick={()=>setEdit({kind:tab,prev:row,remove:true})}><Trash2/></button></div></td></tr>)}</tbody></table>
 :<div className="empty">{tab==='fixed'?<Repeat2/>:<ReceiptText/>}<b>{tab==='fixed'?'Nenhuma despesa fixa':'Nenhum gasto avulso'}</b><span>{tab==='fixed'?'Comece pelo aluguel ou pelo transporte.':'Registre uma compra, um café ou outro gasto.'}</span></div>}
 <button className="primary" onClick={()=>setEdit({kind:tab})}><Plus/>{tab==='fixed'?'Adicionar despesa fixa':'Adicionar gasto'}</button>
 </section>
 </>:<Panel page={page} all={all} month={month} persist={persist} money={money}/>}
 <footer>Dados salvos apenas {isTauri()?'neste aparelho':'neste navegador'}.
 <details><summary>Privacidade e dados</summary>
 <p>Saldo do Mês é um organizador pessoal de Yago Luis Ferreira Moreira. A renda, os gastos, as metas e os apelidos dos cartões ficam armazenados localmente. O app não envia esses registros a servidores, não exibe anúncios e não se conecta ao banco. Não digite dados bancários, senhas nem números de cartão.</p>
 <p>Os dados não são protegidos por uma senha própria do app. Use o bloqueio do aparelho. Para apagar todos os registros, limpe os dados do app nas configurações do Android ou o armazenamento do navegador. Essa ação é permanente.</p>
 <p>Contato sobre privacidade via GitHub em github.com/Lushen16/saldo-do-mes/issues. O canal é público. Não inclua informações pessoais ou financeiras.</p>
 </details></footer>
 <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!busy)setEdit(null)}} aria-labelledby="editor-title">
 {edit&&<form onSubmit={submit}>
 <div className="top"><h2 id="editor-title">{edit.remove?(edit.kind==='fixed'?'Encerrar despesa?':'Excluir gasto?'):titles[edit.kind]}</h2><button type="button" disabled={busy} aria-label="Fechar" onClick={()=>setEdit(null)}><X/></button></div>
 <p>{label}{edit.kind==='fixed'?(edit.prev?.end?' até a próxima alteração programada.':' e meses seguintes.'):''}</p>
 {edit.remove?<p className="detail">{edit.prev?.name} — {money(edit.prev!.amount)}. {edit.kind==='fixed'?'Os meses anteriores serão mantidos.':'O gasto será removido deste mês.'}</p>:<>
 {edit.kind!=='income'&&<><label>Nome da despesa<input name="name" maxLength={70} required defaultValue={edit.prev?.name} placeholder={edit.kind==='fixed'?'Ex.: Aluguel':'Ex.: Café'}/></label>
 {edit.kind==='fixed'&&<div className="chips">{presets.map(s=><button key={s} type="button" onClick={e=>{const f=e.currentTarget.form!;(f.elements.namedItem('name') as HTMLInputElement).value=s;(f.elements.namedItem('amount') as HTMLInputElement).focus()}}>{s}</button>)}</div>}</>}
 <label>Valor (R$)<input name="amount" required inputMode="decimal" maxLength={16} placeholder="0,00" defaultValue={edit.prev?(edit.prev.amount/100).toFixed(2).replace('.',','):''}/></label></>}
 {error&&<p role="alert">{error}</p>}
 <button className={'primary'+(edit.remove?' red':'')} disabled={busy}>{edit.remove?(edit.kind==='fixed'?'Encerrar despesa':'Excluir gasto'):'Salvar'}</button>
 </form>}
 </dialog>
 </main>
}
const root=createRoot(document.getElementById('root')!)
read().then(initial=>root.render(<App initial={initial}/>)).catch(()=>root.render(<main>Não foi possível abrir os dados salvos. Verifique o armazenamento e reabra o aplicativo.</main>))
