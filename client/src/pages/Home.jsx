import Promo from '../components/Promo';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users } from 'lucide-react';
import api from '../services/api';
import Achievements from '../components/Achievements';
import TopNav from '../components/TopNav';

export default function Home() {
  const [trainers, setTrainers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadHomeData = async () => {
      try {
        setLoading(true);
        setError('');
        const [trainerResponse, courseResponse] = await Promise.all([
          api.get('/public/trainers'),
          api.get('/public/courses'),
        ]);

        if (!active) return;

        setTrainers(Array.isArray(trainerResponse.data?.trainers) ? trainerResponse.data.trainers : []);
        setCourses(Array.isArray(courseResponse.data?.courses) ? courseResponse.data.courses : []);
      } catch (err) {
        if (!active) return;
        console.error('Home data loading failed:', err);
        setTrainers([]);
        setCourses([]);
        setError(err.response?.data?.message || 'Unable to load training data. Please refresh the page.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => { active = false; };
  }, []);

  return (
    <>
      <TopNav />
      <main>
        <Achievements />

        {error && <div className="alert home-alert">{error}</div>}

        <section className="section">
          <div className="section-title">
            <div><span className="eyebrow">OUR EXPERTS</span><h2>Meet the trainers</h2></div>
            <span>{loading ? 'Loading…' : `${trainers.length} mentors`}</span>
          </div>

          {loading ? (
            <div className="empty-state">Loading trainers…</div>
          ) : trainers.length ? (
            <div className="trainer-grid">
              {trainers.map((trainer) => {
                const name = trainer?.name || 'Trainer';
                return (
                  <article className="trainer-card" key={trainer._id}>
                    {trainer.profileImage ? (
                      <img src={trainer.profileImage} alt={name} onError={(event) => { event.currentTarget.style.display = 'none'; }} />
                    ) : (
                      <div className="avatar">{name.slice(0, 2).toUpperCase()}</div>
                    )}
                    <h3>{name}</h3>
                    <p>{trainer.designation || 'Professional Trainer'}</p>
                    {trainer.experience && <div className="trainer-exp"><b>{trainer.experience}</b><span>Experience</span></div>}
                    <div className="trainer-skills">
                      {(trainer.specialization || 'Software Development').split(/[,•|]+/).map((skill) => skill.trim()).filter(Boolean).map((skill, index) => <span key={index}>{skill}</span>)}
                    </div>
                    {(trainer.email || trainer.phoneNumber) && <div className="trainer-contact">{trainer.email && <a href={`mailto:${trainer.email}`}>✉ {trainer.email}</a>}{trainer.phoneNumber && <a href={`tel:${trainer.phoneNumber}`}>☎ {trainer.phoneNumber}</a>}</div>}
                    {trainer.description && <small className="trainer-description">{trainer.description}</small>}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">No trainers available yet.</div>
          )}
        </section>

        <section className="section soft">
          <div className="section-title">
            <div><span className="eyebrow">LEARNING PATHS</span><h2>Choose your course</h2></div>
            <Link to="/tasks">View all <ArrowRight size={15} /></Link>
          </div>

          {loading ? (
            <div className="empty-state">Loading courses…</div>
          ) : courses.length ? (
            <div className="course-grid">
              {courses.map((course) => {
                const topicCount = Array.isArray(course?.topics) ? course.topics.length : 0;
                return (
                  <Link to="/tasks" className="course-card" key={course._id}>
                    <div className="course-icon">{course.icon || '📚'}</div>
                    <h3>{course.name || 'Course'}</h3>
                    <p>{course.description || 'Practical developer training.'}</p>
                    <div>
                      <span><BookOpen size={14} /> {topicCount} topics</span>
                      <span><Users size={14} /> 5 tasks/topic</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">No courses available yet.</div>
          )}
        </section>
        {/* <Promo /> */}
      </main>
    </>
  );
}
