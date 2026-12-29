import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const clean = (t) => t.trim().toLowerCase();

export default function Achievements() {
  const [student, setStudent] = useState(null);
  const [records, setRecords] = useState([]);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/student/me'), api.get('/student/attendance')])
      .then(([me, att]) => { setStudent(me.data.student); setRecords(att.data.attendance); })
      .catch(() => setError('Could not load your progress. Refresh the page to try again.'));
  }, []);

  if (error) return <div className="section"><div className="alert">{error}</div></div>;
  if (!student) return <div className="section">Loading your progress…</div>;

  const reviewed = records.filter((r) => r.status !== 'pending');
  const present = reviewed.filter((r) => r.status === 'present');
  const percent = reviewed.length ? Math.round((100 * present.length) / reviewed.length) : 0;
  let streak = 0;
  let best = 0;
  [...reviewed].sort((a, b) => a.attendanceDate.localeCompare(b.attendanceDate)).forEach((r) => {
    streak = r.status === 'present' ? streak + 1 : 0;
    best = Math.max(best, streak);
  });

  const topics = student.courseId?.topics || [];
  const covered = new Set(present.flatMap((r) => r.topicsCovered.split(/[,\n]/).map(clean)));
  const done = topics.filter((t) => covered.has(clean(t.title))).length;
  const complete = topics.length > 0 && done === topics.length;

  const badges = [
    ['🔥', '7-class streak', best >= 7, `Best so far: ${best}`],
    ['🏅', '90% attendance', reviewed.length >= 5 && percent >= 90, 'Needs 5 reviewed classes'],
    ['📘', 'Course half completed', topics.length > 0 && done * 2 >= topics.length, `${done} of ${topics.length} topics`],
  ];

  const y = month.getFullYear();
  const m = month.getMonth();
  const status = (day) => {
    const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const found = records.filter((r) => r.attendanceDate.startsWith(key)).map((r) => r.status);
    return ['present', 'pending', 'absent'].find((s) => found.includes(s)) || '';
  };

  return (
    <div className="section achieve">
      <header className="welcome">
        <div>
          <h1>Welcome back, {student.name.split(' ')[0]}</h1>
          <p>{student.courseId?.name || 'No course'} with {student.trainerId?.name || 'a trainer to be assigned'}</p>
          <Link className="primary inline" to="/attendance">Mark attendance</Link>
        </div>
        <div className="ring big" style={{ '--p': percent }}><b>{reviewed.length ? `${percent}%` : '–'}</b><small>attendance</small></div>
      </header>

      <div className="achieve-grid">
        <section className="panel">
          <div className="cal-head">
            <button aria-label="Previous month" onClick={() => setMonth(new Date(y, m - 1, 1))}>‹</button>
            <h3>{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
            <button aria-label="Next month" onClick={() => setMonth(new Date(y, m + 1, 1))}>›</button>
          </div>
          <div className="cal">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <small key={d}>{d}</small>)}
            {Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={`e${i}`} />)}
            {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => (
              <span key={i} className={`day ${status(i + 1)}`} title={status(i + 1)}>{i + 1}</span>
            ))}
          </div>
          <p className="legend"><i className="present" />Present <i className="absent" />Absent <i className="pending" />Waiting</p>
        </section>

        <section className="badges">
          {badges.map(([icon, name, earned, hint]) => (
            <div className={`panel badge ${earned ? 'earned' : ''}`} key={name}>
              <span>{icon}</span><div><b>{name}</b><small>{earned ? 'Earned' : hint}</small></div>
            </div>
          ))}
        </section>
      </div>

      <section className="panel">
        <h3>Your course journey: {done} of {topics.length} topics</h3>
        <ol className="path">
          {topics.map((t, i) => <li key={t._id || i} className={covered.has(clean(t.title)) ? 'done' : ''}><b>{i + 1}</b>{t.title}</li>)}
        </ol>
      </section>

      <section className={`panel certificate ${complete ? 'earned' : ''}`}>
        <h2>Certificate of completion</h2>
        {complete ? (
          <>
            <p>Awarded to <strong>{student.name}</strong> for completing {student.courseId.name} at TechLearn.</p>
            <button className="primary" onClick={() => window.print()}>Print certificate</button>
          </>
        ) : <p>🔒 Unlocks when all course topics are covered in approved classes.</p>}
      </section>
    </div>
  );
}
