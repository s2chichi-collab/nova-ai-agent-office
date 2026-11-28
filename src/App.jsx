import React,{useMemo,useState} from 'react';
import { Activity, Bot, Building2, CheckCircle2, CircleDot, Command, Gauge, LayoutDashboard, MessageSquare, Plus, Search, Send, ShieldCheck, Users, Video, Wallet } from 'lucide-react';
import Office3D from './Office3D';
import {agents as initialAgents} from './agents';

const nav=[['Tổng quan',LayoutDashboard],['Văn phòng 3D',Building2],['Đội ngũ AI',Users],['Công việc',CheckCircle2],['Phòng họp',MessageSquare],['Studio video',Video],['Phân tích',Gauge]];
export default function App(){
 const [agents,setAgents]=useState(initialAgents);
 const [selected,setSelected]=useState(initialAgents[0]);
 const [active,setActive]=useState('Văn phòng 3D');
 const [task,setTask]=useState('');
 const [tasks,setTasks]=useState([{id:1,title:'Khởi tạo văn phòng NOVA',owner:'CEO Agent',status:'Hoàn thành'},{id:2,title:'Chờ giao nhiệm vụ đầu tiên',owner:'Chưa phân công',status:'Đang chờ'}]);
 const [query,setQuery]=useState('');
 const filtered=useMemo(()=>agents.filter(a=>(a.name+' '+a.role+' '+a.dept).toLowerCase().includes(query.toLowerCase())),[agents,query]);
 function assign(){if(!task.trim())return;setTasks(t=>[{id:Date.now(),title:task.trim(),owner:selected.name,status:'Đang chờ duyệt' },...t]);setAgents(as=>as.map(a=>a.id===selected.id?{...a,status:'Đã nhận việc',task:task.trim()}:a));setTask('');}
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><div className="brand-mark"><Command size={23}/></div><div><b>NOVA</b><small>AI AGENT OFFICE</small></div></div>
   <div className="workspace"><span className="live-dot"/> WORKSPACE ONLINE</div>
   <nav>{nav.map(([label,Icon])=><button key={label} className={active===label?'nav-item active':'nav-item'} onClick={()=>setActive(label)}><Icon size={17}/><span>{label}</span>{label==='Công việc'&&<em>{tasks.length}</em>}</button>)}</nav>
   <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">CEO</div><div><b>Giám đốc</b><small>Quản trị viên</small></div><span className="online-dot"/></div><small className="version">NOVA OFFICE · V1.0.0</small></div>
  </aside>
  <main className="main">
   <header className="topbar"><div><div className="eyebrow">NOVATECH / WORKSPACE</div><h1>{active}</h1></div><div className="top-actions"><span className="status-pill"><span className="live-dot"/> Hệ thống sẵn sàng</span><button className="icon-btn" title="Thông báo"><Activity size={18}/></button></div></header>
   <section className="stats"><Stat icon={Bot} label="AI Agent" value="10" sub="Đã khởi tạo"/><Stat icon={CircleDot} label="Đang hoạt động" value={agents.filter(a=>a.status!=='Sẵn sàng').length} sub="Trạng thái mô phỏng"/><Stat icon={CheckCircle2} label="Nhiệm vụ" value={tasks.length} sub="Trong workspace"/><Stat icon={ShieldCheck} label="Kiểm soát" value="Bật" sub="Cần duyệt hành động ngoài"/> </section>
   <div className="content-grid"><section className="panel office-panel"><div className="panel-head"><div><div className="eyebrow">LIVE ENVIRONMENT</div><h2><span className="live-dot"/> Không gian văn phòng 3D</h2></div><span className="tag">FUTURISTIC</span></div><Office3D onSelect={setSelected} selected={selected}/><div className="office-footer"><span><i className="legend-dot cyan"/> Nhân viên AI</span><span><i className="legend-dot green"/> Workspace cục bộ</span><span>10 vị trí làm việc</span></div></section>
   <section className="panel agent-panel"><div className="panel-head"><div><div className="eyebrow">PERSONNEL</div><h2>Đội ngũ AI</h2></div><span className="count">{filtered.length} / 10</span></div><div className="search"><Search size={15}/><input placeholder="Tìm Agent..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="agent-list">{filtered.map(a=><button key={a.id} onClick={()=>setSelected(a)} className={'agent-row '+(selected.id===a.id?'chosen':'')}><span className="agent-orb" style={{'--agent':a.color}}/><span className="agent-info"><b>{a.name}</b><small>{a.role}</small></span><span className="mini-status">{a.status==='Sẵn sàng'?'READY':'BUSY'}</span></button>)}</div></section></div>
   <div className="bottom-grid"><section className="panel detail-panel"><div className="panel-head"><div><div className="eyebrow">AGENT PROFILE</div><h2>Hồ sơ nhân viên</h2></div><span className="tag">SELECTED</span></div><div className="profile"><div className="profile-orb" style={{'--agent':selected.color}}><Bot size={30}/></div><div><h3>{selected.name}</h3><p>{selected.role}</p><small>{selected.id} · {selected.dept}</small></div></div><div className="current-task"><span>NHIỆM VỤ HIỆN TẠI</span><b>{selected.task}</b><small>Trạng thái: {selected.status}</small></div><div className="assign"><input value={task} onChange={e=>setTask(e.target.value)} onKeyDown={e=>e.key==='Enter'&&assign()} placeholder={'Giao việc cho '+selected.name+'...'} /><button onClick={assign}><Send size={15}/> Giao việc</button></div><p className="notice">Bản V1 hiện lưu nhiệm vụ trong phiên trình duyệt. Agent chưa gọi mô hình AI thật.</p></section>
   <section className="panel tasks-panel"><div className="panel-head"><div><div className="eyebrow">WORKFLOW</div><h2>Nhiệm vụ gần đây</h2></div><span className="count">{tasks.length} mục</span></div><div className="task-list">{tasks.slice(0,5).map(t=><div className="task-row" key={t.id}><div className="task-check"><CheckCircle2 size={17}/></div><div className="task-text"><b>{t.title}</b><small>{t.owner}</small></div><span className="task-status">{t.status}</span></div>)}</div><div className="approval"><ShieldCheck size={17}/><span>Hành động bên ngoài cần Giám đốc phê duyệt.</span></div></section></div>
   <footer>© 2026 NOVA AI AGENT OFFICE <span>DEMO V1 · FRONTEND PROTOTYPE</span></footer>
  </main>
 </div>;
}
function Stat({icon:Icon,label,value,sub}){return <div className="stat-card"><div className="stat-icon"><Icon size={17}/></div><div><small>{label}</small><strong>{value}</strong><em>{sub}</em></div></div>}