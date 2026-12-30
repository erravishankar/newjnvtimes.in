'use client';

import { useState } from 'react';
import { submitEntry, type SubmissionDoc } from '../../lib/firestore';
import { useLanguage } from '../components/LanguageProvider';
import { AdUnit } from '../../components/AdUnit';

export default function ContributePage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [name, setName] = useState('');
  const [role, setRole] = useState<SubmissionDoc['role']>('Student');
  const [schoolName, setSchoolName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('');
    if (name.trim().length < 2 || title.trim().length < 5 || message.trim().length < 15) {
      setError(
        isHi
          ? 'कृपया सभी फ़ील्ड सही से भरें (विवरण न्यूनतम 15 अक्षर)।'
          : 'Please complete all fields (message min 15 chars).'
      );
      return;
    }
    try {
      const created = await submitEntry({ name, role, schoolName, title, message, type: 'campus' });
      setName('');
      setSchoolName('');
      setTitle('');
      setMessage('');
      setStatus(
        isHi
          ? `सफलतापूर्वक भेजा गया! संदर्भ आईडी: ${created.id} (स्थिति: समीक्षाधीन)`
          : `Submitted! Reference ID: ${created.id} (status: "${created.status}")`
      );
    } catch {
      setError(
        isHi
          ? 'अभी सबमिट नहीं हो सका। कृपया पुनः प्रयास करें।'
          : 'Unable to submit right now. Please try again.'
      );
    }
  };

  return (
    <main className="page-shell">
      <div className="container flex max-w-2xl flex-col gap-6">
        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">
            {isHi ? 'मॉडरेटेड समुदाय योगदान' : 'Moderated Community Queue'}
          </span>
          <h1 className="page-title">
            {isHi ? (
              <>
                कैंपस समाचार व <span className="text-gradient">सुझाव भेजें</span>
              </>
            ) : (
              <>
                Submit <span className="text-gradient">Campus News &amp; Tips</span>
              </>
            )}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'अपने विद्यालय की उपलब्धियाँ, खेल समाचार या जूनियर्स हेतु तैयारी टिप्स साझा करें। प्रकाशन से पहले संपादकीय समीक्षा की जाती है।'
              : 'Share school highlights, sports achievements, or senior tips for incoming Navodayans. Every entry is reviewed before going live.'}
          </p>
        </header>
        <form onSubmit={handleSubmit} className="panel-card glass">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className="control-input"
              required
              placeholder={isHi ? 'आपका नाम' : 'Your Name'}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <select
              className="control-select"
              value={role}
              onChange={(e) => setRole(e.target.value as SubmissionDoc['role'])}
            >
              {['Student', 'Alumni', 'Teacher', 'Parent / Aspirant'].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <input
            className="control-input"
            required
            placeholder={isHi ? 'JNV विद्यालय का नाम और राज्य' : 'JNV School Name & State'}
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
          />
          <input
            className="control-input"
            required
            placeholder={isHi ? 'शीर्षक / नोटिस नाम' : 'Headline / Notice Title'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="control-textarea"
            required
            placeholder={isHi ? 'विस्तृत जानकारी या सुझाव लिखें…' : 'Details or helpful tips…'}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            {isHi ? 'समीक्षा के लिए भेजें' : 'Submit for Review'}
          </button>
          {error ? <p className="form-status err">{error}</p> : null}
          {status ? <p className="form-status ok">{status}</p> : null}
        </form>
        <AdUnit slot="contribute-bottom-banner" variant="banner" />
      </div>
    </main>
  );
}
