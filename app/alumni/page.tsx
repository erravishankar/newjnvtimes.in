'use client';

import { useEffect, useMemo, useState } from 'react';
import { fetchAlumni, submitEntry, type AlumniDoc } from '../../lib/firestore';
import { useLanguage } from '../components/LanguageProvider';
import { AdUnit } from '../../components/AdUnit';

export default function AlumniPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [rows, setRows] = useState<AlumniDoc[]>([]);
  const [field, setField] = useState('All');
  const [region, setRegion] = useState('All');
  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetchAlumni().then(setRows);
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter(
        (a) => (field === 'All' || a.field === field) && (region === 'All' || a.region === region)
      ),
    [rows, field, region]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await submitEntry({ name, role: 'Alumni', schoolName, title, message, type: 'alumni' });
      setName('');
      setSchoolName('');
      setTitle('');
      setMessage('');
      setStatus(
        isHi
          ? 'पूर्व छात्र प्रोफ़ाइल समीक्षा हेतु सबमिट हो गया!'
          : 'Alumni profile submitted for moderation review!'
      );
    } catch {
      setStatus(isHi ? 'सबमिशन असफल रहा। कृपया पुनः प्रयास करें।' : 'Submission failed. Please try again.');
    }
  };

  return (
    <main className="page-shell">
      <div className="container flex flex-col gap-6">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">{isHi ? 'पूर्व छात्र नेटवर्क' : 'Alumni Network'}</span>
          <h1 className="page-title">
            {isHi ? (
              <>
                नवोदय <span className="text-gradient">पूर्व छात्र डायरेक्टरी</span>
              </>
            ) : (
              <>
                Navodaya <span className="text-gradient">Alumni Directory</span>
              </>
            )}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'सिविल सेवा, तकनीक, चिकित्सा, शिक्षा और उद्यमिता में कार्यरत पूर्व नवोदयन साथियों से जुड़ें।'
              : 'Connect with inspiring JNV alumni across Civil Services, Tech, Medicine, Academia, and Entrepreneurship.'}
          </p>
        </header>

        <div className="glass grid gap-3 p-4 sm:grid-cols-2">
          <select className="control-select" value={field} onChange={(e) => setField(e.target.value)}>
            {['All', 'Civil Services', 'Tech', 'Medicine', 'Academia', 'Entrepreneurship'].map((f) => (
              <option key={f} value={f}>
                {f === 'All' ? (isHi ? 'सभी क्षेत्र' : 'All Fields') : f}
              </option>
            ))}
          </select>
          <select className="control-select" value={region} onChange={(e) => setRegion(e.target.value)}>
            {['All', 'Patna', 'Lucknow', 'Bhopal', 'Chandigarh', 'Hyderabad', 'Jaipur', 'Pune', 'Shillong'].map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? (isHi ? 'सभी 8 रीजन' : 'All 8 Regions') : `${r} RO`}
              </option>
            ))}
          </select>
        </div>

        <div className="schools-grid">
          {filtered.map((a) => (
            <article key={a.id} className="school-card glass glass-interactive">
              <div className="flex items-center justify-between gap-2">
                <h2 className="school-name">{a.name}</h2>
                <span className="badge badge-new">{a.field}</span>
              </div>
              <p className="school-loc">
                {a.role} · {a.homeJnv} ({a.region})
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {a.bio}
              </p>
              <span className="badge badge-amber w-fit">Batch {a.batchYear}</span>
            </article>
          ))}
        </div>

        <AdUnit slot="alumni-mid-banner" variant="banner" />

        <section className="panel-card glass mx-auto w-full max-w-2xl">
          <h2 className="panel-title">
            {isHi ? 'अपना पूर्व छात्र प्रोफ़ाइल भेजें' : 'Submit Your Alumni Profile'}
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              className="control-input"
              required
              placeholder={isHi ? 'पूरा नाम' : 'Full Name'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="control-input"
              required
              placeholder={isHi ? 'होम JNV और बैच वर्ष' : 'Home JNV & Batch Year'}
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
            />
            <input
              className="control-input"
              required
              placeholder={isHi ? 'वर्तमान पद और क्षेत्र' : 'Current Role & Field'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              className="control-textarea"
              required
              placeholder={isHi ? 'संक्षिप्त परिचय व मार्गदर्शन संदेश…' : 'Short bio / mentorship note…'}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              {isHi ? 'प्रोफ़ाइल समीक्षा हेतु भेजें' : 'Submit Alumni Profile'}
            </button>
            {status ? <p className="form-status ok">{status}</p> : null}
          </form>
        </section>
      </div>
    </main>
  );
}
