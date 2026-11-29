import React, { useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import {
  ArrowUpRight, Award, CheckCircle2, Clock3, Flame, Lightbulb, TrendingUp
} from 'lucide-react';

const performance = [
  { week: 'W1', score: 52, minutes: 80 },
  { week: 'W2', score: 61, minutes: 115 },
  { week: 'W3', score: 58, minutes: 95 },
  { week: 'W4', score: 73, minutes: 145 },
  { week: 'W5', score: 79, minutes: 165 },
  { week: 'W6', score: 86, minutes: 190 }
];

function SectionTitle({ eyebrow, title, sub, action }) {
  return (
    <div className="section-title">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Stat({ icon: Icon, label, value, change, tone = 'violet' }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-change"><ArrowUpRight size={13} />{change}</div>
    </div>
  );
}

export default function Analytics() {
  const [range, setRange] = useState('6 weeks');
  const activity = [
    { day: 'Mon', mins: 35 },
    { day: 'Tue', mins: 52 },
    { day: 'Wed', mins: 25 },
    { day: 'Thu', mins: 68 },
    { day: 'Fri', mins: 43 },
    { day: 'Sat', mins: 75 },
    { day: 'Sun', mins: 30 }
  ];
  const completion = [
    { name: 'Completed', value: 24, color: '#8b7cff' },
    { name: 'In progress', value: 8, color: '#83e0c2' },
    { name: 'Saved', value: 5, color: '#f8c779' }
  ];

  return (
    <>
      <SectionTitle
        eyebrow="YOUR PROGRESS, IN PERSPECTIVE"
        title="Look how far you've come."
        sub="Small wins add up. Here's your learning story so far."
        action={
          <select className="range-select" value={range} onChange={(e) => setRange(e.target.value)}>
            <option>6 weeks</option>
            <option>30 days</option>
            <option>7 days</option>
          </select>
        }
      />
      <div className="stats-grid analytics-stats">
        <Stat icon={Clock3} label="Time invested" value="12h 40m" change="+18% vs last period" tone="violet" />
        <Stat icon={Award} label="Quiz average" value="78%" change="+12% vs last period" tone="mint" />
        <Stat icon={CheckCircle2} label="Completed" value="24" change="3 this week" tone="blue" />
        <Stat icon={Flame} label="Best streak" value="9 days" change="Keep it going" tone="amber" />
      </div>
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Quiz performance</h2>
              <p className="muted">Your scores are trending up.</p>
            </div>
            <span className="chart-legend"><i></i> Score</span>
          </div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performance}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8c7cff" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#8c7cff" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 5" stroke="#ecebf4" vertical={false} />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#9998ac', fontSize: 11 }} />
                <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#9998ac', fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="score" stroke="#8b7cff" strokeWidth={3} fill="url(#scoreFill)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-insight">
            <TrendingUp size={16} />
            <span>Your latest score is <b>34 points higher</b> than your first recorded quiz.</span>
          </div>
        </section>
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Time spent learning</h2>
              <p className="muted">Minutes per day this week.</p>
            </div>
            <span className="chart-legend mint-legend"><i></i> Minutes</span>
          </div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activity}>
                <CartesianGrid strokeDasharray="3 5" stroke="#ecebf4" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#9998ac', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9998ac', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="mins" fill="#8edfc5" radius={[7, 7, 2, 2]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-insight mint-insight">
            <Clock3 size={16} />
            <span>Saturday is your most active learning day.</span>
          </div>
        </section>
        <section className="panel chart-panel completion-panel">
          <div className="panel-heading">
            <div>
              <h2>Resource progress</h2>
              <p className="muted">Your learning library at a glance.</p>
            </div>
          </div>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={completion} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={5} stroke="none">
                  {completion.map((x, i) => <Cell key={i} fill={x.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <b>37</b>
              <small>resources</small>
            </div>
          </div>
          <div className="completion-legend">
            {completion.map((x) => (
              <div key={x.name}>
                <span><i style={{ background: x.color }} />{x.name}</span>
                <b>{x.value}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="analytics-note">
        <Lightbulb size={17} />
        <div>
          <b>Keep the momentum going</b>
          <p>Short, consistent sessions can be more effective than occasional long study blocks. Your recent activity suggests you're building a helpful rhythm.</p>
        </div>
      </div>
    </>
  );
}
