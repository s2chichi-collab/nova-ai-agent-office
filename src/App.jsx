
import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, Bot, Building2, CheckCircle2, CircleDot, Command,
  Gauge, LayoutDashboard, MessageSquare, Search, Send,
  ShieldCheck, Users, Video
} from 'lucide-react';
import Office3D from './Office3D';
import { agents as initialAgents } from './agents';

const STORAGE_KEY = 'nova-office-v11-tasks';

const nav = [
  ['Tổng quan', LayoutDashboard],
  ['Văn phòng 3D', Building2],
  ['Đội ngũ AI', Users],
  ['Công việc', CheckCircle2],
  ['Phòng họp', MessageSquare],
  ['Studio video', Video],
  ['Phân tích', Gauge]
];

const starterTasks = [
  {
    id: 'welcome-1',
    title: 'Khởi tạo văn phòng NOVA',
    owner: 'CEO Agent',
    status: 'Hoàn thành',
    createdAt: new Date().toISOString()
  }
];

function loadTasks() {
  try {
    if (typeof window === 'undefined') return starterTasks;
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterTasks;
  } catch {
    return starterTasks;
  }
}

function normalize(value) {
  return value.toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function routeTask(title) {
  const text = normalize(title);

  const rules = [
    ['VID-05', ['video', 'dung phim', 'clip', 'kling', 'quay', 'chinh sua video']],
    ['CON-04', ['viet', 'bai viet', 'content', 'kich ban', 'caption', 'truyen', 'noi dung']],
    ['MKT-06', ['marketing', 'quang cao', 'facebook', 'tiktok', 'tang truong', 'thuong hieu']],
    ['SAL-07', ['ban hang', 'khach hang', 'doanh so', 'lead', 'tu van']],
    ['FIN-08', ['tai chinh', 'chi phi', 'ngan sach', 'doanh thu', 'loi nhuan']],
    ['DEV-09', ['code', 'lap trinh', 'website', 'ung dung', 'app', 'phan mem', 'loi ky thuat']],
    ['QA-10', ['kiem tra', 'kiem duyet', 'chat luong', 'nghiem thu', 'danh gia']],
    ['SEC-02', ['lich', 'ghi chu', 'nhac nho', 'sap xep cong viec']],
    ['RES-03', ['nghien cuu', 'phan tich', 'tim hieu', 'doi thu', 'xu huong']]
  ];

  for (const [agentId, keywords] of rules) {
    if (keywords.some(word => text.includes(normalize(word)))) {
      return initialAgents.find(a => a.id === agentId) || initialAgents[2];
    }
  }

  return initialAgents.find(a => a.id === 'RES-03') || initialAgents[2];
}

function makeId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now());
}

export default function App() {
  const [selectedId, setSelectedId] = useState(initialAgents[0].id);
  const [active, setActive] = useState('Văn phòng 3D');
  const [task, setTask] = useState('');
  const [query, setQuery] = useState('');
  const [tasks, setTasks] = useState(loadTasks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Không thể lưu nhiệm vụ:', error);
    }
  }, [tasks]);

  const selected = initialAgents.find(a => a.id === selectedId) || initialAgents[0];

  const filtered = useMemo(
    () => initialAgents.filter(a =>
      (a.name + ' ' + a.role + ' ' + a.dept)
        .toLowerCase().includes(query.toLowerCase())
    ),
    [query]
  );

  const agentTasks = tasks.filter(
    t => t.ownerId === selected.id &&
    t.status !== 'Hoàn thành'
  );

  const currentTask = agentTasks[0];

  const activeCount = tasks.filter(t =>
    ['Chờ nhận', 'Đang làm', 'Chờ duyệt', 'Cần làm lại'].includes(t.status)
  ).length;

  const waitingCount = tasks.filter(t => t.status === 'Chờ duyệt').length;

  function assign() {
    const title = task.trim();
    if (!title) return;

    const agent = routeTask(title);

    const newTask = {
      id: makeId(),
      title,
      owner: agent.name,
      ownerId: agent.id,
      status: 'Chờ nhận',
      createdAt: new Date().toISOString()
    };

    setTasks(previous => [newTask, ...previous]);
    setSelectedId(agent.id);
    setTask('');
  }

  function changeStatus(id, status) {
    setTasks(previous =>
      previous.map(item =>
        item.id === id ? { ...item, status } : item
      )
    );
  }

  function deleteTask(id) {
    setTasks(previous => previous.filter(item => item.id !== id));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Command size={23}/></div>
          <div><b>NOVA</b><small>AI AGENT OFFICE</small></div>
        </div>

        <div className="workspace">
          <span className="live-dot"/> WORKSPACE ONLINE
        </div>

        <nav>
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              className={active === label ? 'nav-item active' : 'nav-item'}
              onClick={() => setActive(label)}
            >
              <Icon size={17}/>
              <span>{label}</span>
              {label === 'Công việc' && <em>{tasks.length}</em>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-chip">
            <div className="avatar">CEO</div>
            <div><b>Giám đốc</b><small>Quản trị viên</small></div>
            <span className="online-dot"/>
          </div>
          <small className="version">NOVA OFFICE · V1.1.0</small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">NOVATECH / WORKSPACE</div>
            <h1>{active}</h1>
          </div>
          <div className="top-actions">
            <span className="status-pill">
              <span className="live-dot"/> Hệ thống sẵn sàng
            </span>
            <button className="icon-btn" title="Thông báo">
              <Activity size={18}/>
            </button>
          </div>
        </header>

        <section className="stats">
          <Stat icon={Bot} label="AI Agent" value="10" sub="Đã khởi tạo"/>
          <Stat icon={CircleDot} label="Nhiệm vụ đang xử lý" value={activeCount} sub="Chưa hoàn thành"/>
          <Stat icon={CheckCircle2} label="Tổng nhiệm vụ" value={tasks.length} sub="Đã lưu trên trình duyệt"/>
          <Stat icon={ShieldCheck} label="Chờ duyệt" value={waitingCount} sub="Cần CEO phê duyệt"/>
        </section>

        <div className="content-grid">
          <section className="panel office-panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">LIVE ENVIRONMENT</div>
                <h2><span className="live-dot"/> Không gian văn phòng 3D</h2>
              </div>
              <span className="tag">FUTURISTIC</span>
            </div>

            <Office3D
              onSelect={agent => setSelectedId(agent.id)}
              selected={selected}
            />

            <div className="office-footer">
              <span><i className="legend-dot cyan"/> Nhân viên AI</span>
              <span><i className="legend-dot green"/> Workspace cục bộ</span>
              <span>10 vị trí làm việc</span>
            </div>
          </section>

          <section className="panel agent-panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">PERSONNEL</div>
                <h2>Đội ngũ AI</h2>
              </div>
              <span className="count">{filtered.length} / 10</span>
            </div>

            <div className="search">
              <Search size={15}/>
              <input
                placeholder="Tìm Agent..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>

            <div className="agent-list">
              {filtered.map(agent => {
                const busy = tasks.some(t =>
                  t.ownerId === agent.id && t.status !== 'Hoàn thành'
                );

                return (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedId(agent.id)}
                    className={'agent-row ' + (selected.id === agent.id ? 'chosen' : '')}
                  >
                    <span className="agent-orb" style={{ '--agent': agent.color }}/>
                    <span className="agent-info">
                      <b>{agent.name}</b>
                      <small>{agent.role}</small>
                    </span>
                    <span className="mini-status">
                      {busy ? 'BUSY' : 'READY'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="bottom-grid">
          <section className="panel detail-panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">AGENT PROFILE</div>
                <h2>Hồ sơ nhân viên</h2>
              </div>
              <span className="tag">SELECTED</span>
            </div>

            <div className="profile">
              <div className="profile-orb" style={{ '--agent': selected.color }}>
                <Bot size={30}/>
              </div>
              <div>
                <h3>{selected.name}</h3>
                <p>{selected.role}</p>
                <small>{selected.id} · {selected.dept}</small>
              </div>
            </div>

            <div className="current-task">
              <span>NHIỆM VỤ HIỆN TẠI</span>
              <b>{currentTask ? currentTask.title : 'Chưa có nhiệm vụ đang xử lý'}</b>
              <small>
                Trạng thái: {currentTask ? currentTask.status : 'Sẵn sàng'}
              </small>
            </div>

            <div className="assign">
              <input
                value={task}
                onChange={e => setTask(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && assign()}
                placeholder="Nhập nhiệm vụ để CEO tự phân công..."
              />
              <button onClick={assign}>
                <Send size={15}/> Giao việc
              </button>
            </div>

            <p className="notice">
              CEO phân công theo từ khóa. Đây chưa phải mô hình AI tự suy luận.
              Nhiệm vụ được lưu trong trình duyệt này.
            </p>
          </section>

          <section className="panel tasks-panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">WORKFLOW</div>
                <h2>Nhiệm vụ gần đây</h2>
              </div>
              <span className="count">{tasks.length} mục</span>
            </div>

            <div className="task-list">
              {tasks.length === 0 && <p>Chưa có nhiệm vụ nào.</p>}

              {tasks.slice(0, 10).map(item => (
                <div className="task-row" key={item.id}>
                  <div className="task-check">
                    <CheckCircle2 size={17}/>
                  </div>

                  <div className="task-text">
                    <b>{item.title}</b>
                    <small>{item.owner}</small>
                    <small>Trạng thái: {item.status}</small>

                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '6px',
                      marginTop: '8px'
                    }}>
                      {item.status === 'Chờ nhận' && (
                        <button onClick={() => changeStatus(item.id, 'Đang làm')}>
                          Bắt đầu
                        </button>
                      )}

                      {item.status === 'Đang làm' && (
                        <button onClick={() => changeStatus(item.id, 'Chờ duyệt')}>
                          Gửi duyệt
                        </button>
                      )}

                      {item.status === 'Chờ duyệt' && (
                        <>
                          <button onClick={() => changeStatus(item.id, 'Hoàn thành')}>
                            Duyệt hoàn thành
                          </button>
                          <button onClick={() => changeStatus(item.id, 'Cần làm lại')}>
                            Yêu cầu làm lại
                          </button>
                        </>
                      )}

                      {item.status === 'Cần làm lại' && (
                        <button onClick={() => changeStatus(item.id, 'Đang làm')}>
                          Làm lại
                        </button>
                      )}

                      <button onClick={() => deleteTask(item.id)}>
                        Xóa
                      </button>
                    </div>
                  </div>

                  <span className="task-status">{item.status}</span>
                </div>
              ))}
            </div>

            <div className="approval">
              <ShieldCheck size={17}/>
              <span>Hành động bên ngoài cần Giám đốc phê duyệt.</span>
            </div>
          </section>
        </div>

        <footer>
          © 2026 NOVA AI AGENT OFFICE
          <span>V1.1 · LOCAL WORKFLOW PROTOTYPE</span>
        </footer>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-icon"><Icon size={17}/></div>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
        <em>{sub}</em>
      </div>
    </div>
  );
}
