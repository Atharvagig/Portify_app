/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import React, { useState, useCallback, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

const API_KEY = process.env.API_KEY;

// --- DUMMY DATA ---
const initialData = {
  personal: {
    name: 'Jane Doe',
    title: 'Full-Stack Developer',
    email: 'jane.doe@example.com',
    phone: '123-456-7890',
    website: 'janedoe.dev',
  },
  summary: 'Innovative and deadline-driven Full-Stack Developer with 3+ years of experience designing and developing user-centered digital products from initial concept to final, polished deliverable.',
  experience: [
    {
      id: 1,
      title: 'Senior Software Engineer',
      company: 'Tech Corp',
      startDate: 'Jan 2022',
      endDate: 'Present',
      description: '• Led a team of 5 developers in the creation of a new client-facing dashboard using React and Node.js.\n• Improved application performance by 25% through code refactoring and optimization.\n• Mentored junior developers and conducted code reviews.',
    },
  ],
  education: [
    {
      id: 1,
      degree: 'B.S. in Computer Science',
      school: 'University of Technology',
      startDate: 'Sep 2018',
      endDate: 'May 2021',
    },
  ],
  skills: ['React', 'Node.js', 'TypeScript', 'Firebase', 'GraphQL', 'UI/UX Design'],
  projects: [
    {
      id: 1,
      name: 'E-commerce Platform',
      description: 'A full-featured e-commerce platform with a custom CMS, payment gateway integration, and a responsive design.',
      link: 'github.com/janedoe/ecommerce',
    },
  ],
  premium: {
    customDomain: '',
  },
};

// --- ICONS ---
const MagicIcon = ({ isLoading }) => (
  isLoading ? (
    <svg className="spinner" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 5.8-5.8 1.9 5.8 1.9 1.9 5.8 1.9-5.8 5.8-1.9-5.8-1.9z"/></svg>
  )
);

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
);


function App() {
  const [data, setData] = useState(initialData);
  const [aiLoading, setAiLoading] = useState<{ [key: string]: boolean }>({});
  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  const ai = useMemo(() => new GoogleGenAI({ apiKey: API_KEY }), []);

  const handleChange = useCallback((section, field, value, id = null) => {
    if (id !== null) {
      setData(prev => ({
        ...prev,
        [section]: prev[section].map(item =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      }));
    } else if (section === 'skills') {
       setData(prev => ({ ...prev, skills: value.split(',').map(s => s.trim()) }));
    } else if (field) {
      setData(prev => ({
        ...prev,
        [section]: { ...prev[section], [field]: value },
      }));
    } else {
       setData(prev => ({ ...prev, [section]: value }));
    }
  }, []);

  const handleAddItem = (section) => {
    let newItem;
    switch (section) {
        case 'experience':
            newItem = { id: Date.now(), title: '', company: '', startDate: '', endDate: '', description: '' };
            break;
        case 'education':
            newItem = { id: Date.now(), degree: '', school: '', startDate: '', endDate: '' };
            break;
        case 'projects':
            newItem = { id: Date.now(), name: '', description: '', link: '' };
            break;
        default:
            return;
    }
    setData(prev => ({ ...prev, [section]: [...prev[section], newItem] }));
  };

  const handleRemoveItem = (section, id) => {
    setData(prev => ({
      ...prev,
      [section]: prev[section].filter(item => item.id !== id),
    }));
  };
  
  const getAISuggestion = useCallback(async (prompt, section, field, id) => {
    const loadingKey = id ? `${section}-${id}` : section;
    setAiLoading(prev => ({ ...prev, [loadingKey]: true }));
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const text = response.text.trim();
      handleChange(section, field, text, id);
    } catch (error) {
      console.error("AI suggestion failed:", error);
      alert("Failed to get AI suggestion. Please check the console for details.");
    } finally {
      setAiLoading(prev => ({ ...prev, [loadingKey]: false }));
    }
  }, [ai, handleChange]);

  const handleSummarySuggestion = () => {
    const prompt = `Write a professional summary for a ${data.personal.title} with skills in ${data.skills.join(', ')}. Keep it under 50 words.`;
    getAISuggestion(prompt, 'summary', null, null);
  };

  const handleExperienceSuggestion = (exp) => {
    const prompt = `Write a concise, bulleted list of 3 achievements for a ${exp.title} at ${exp.company}. Focus on quantifiable results. Start each line with '• '.`;
    getAISuggestion(prompt, 'experience', 'description', exp.id);
  };

  const handleSaveDomain = () => {
    if (data.premium.customDomain) {
      alert(`Mock Save: Custom domain "${data.premium.customDomain}" saved. You would typically need to update your DNS records to point to Portify's servers.`);
    } else {
      alert("Please enter a custom domain name.");
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Portify</h1>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => window.print()} data-tooltip="Save as PDF">Export as PDF</button>
          <button className="btn btn-primary" onClick={() => alert('Your shareable link: https://portify.app/jane-doe')} data-tooltip="Get shareable link">Share Link</button>
        </div>
      </header>
      <main className="main-content">
        <div className="form-panel">
          {/* Template Selector */}
          <div className="form-section">
            <h2>Template</h2>
            <div className="template-selector">
              {['modern', 'classic', 'creative'].map(t => (
                <div 
                  key={t}
                  className={`template-thumbnail ${selectedTemplate === t ? 'selected' : ''}`}
                  onClick={() => setSelectedTemplate(t)}
                  aria-label={`Select ${t} template`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedTemplate(t)}
                  data-tooltip={`Apply ${t.charAt(0).toUpperCase() + t.slice(1)} theme`}
                >
                  <div className={`thumbnail-preview thumbnail-preview-${t}`}></div>
                  <div className="thumbnail-name">{t.charAt(0).toUpperCase() + t.slice(1)}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Details */}
          <div className="form-section">
            <h2>Personal Details</h2>
            <div className="form-group"><label>Full Name</label><input className="input" value={data.personal.name} onChange={e => handleChange('personal', 'name', e.target.value)} /></div>
            <div className="form-group"><label>Title / Role</label><input className="input" value={data.personal.title} onChange={e => handleChange('personal', 'title', e.target.value)} /></div>
            <div className="form-group"><label>Email</label><input className="input" type="email" value={data.personal.email} onChange={e => handleChange('personal', 'email', e.target.value)} /></div>
            <div className="form-group"><label>Phone</label><input className="input" value={data.personal.phone} onChange={e => handleChange('personal', 'phone', e.target.value)} /></div>
            <div className="form-group"><label>Website</label><input className="input" value={data.personal.website} onChange={e => handleChange('personal', 'website', e.target.value)} /></div>
          </div>

          {/* Summary */}
          <div className="form-section">
            <h2>Professional Summary</h2>
            <div className="form-group input-with-icon">
              <textarea value={data.summary} onChange={e => handleChange('summary', null, e.target.value)} />
              <button className="ai-button" onClick={handleSummarySuggestion} aria-label="Generate AI Summary" data-tooltip="Generate with AI">
                 <MagicIcon isLoading={aiLoading.summary} />
              </button>
            </div>
          </div>
          
          {/* Experience */}
          <div className="form-section">
            <h2>Work Experience</h2>
            {data.experience.map(exp => (
              <div key={exp.id} className="dynamic-list-item">
                <div className="item-header">
                  <h3>{exp.title || 'New Position'}</h3>
                  <button className="btn btn-danger" onClick={() => handleRemoveItem('experience', exp.id)} aria-label="Remove Experience" data-tooltip="Remove"><TrashIcon/></button>
                </div>
                <div className="form-group"><label>Job Title</label><input className="input" value={exp.title} onChange={e => handleChange('experience', 'title', e.target.value, exp.id)} /></div>
                <div className="form-group"><label>Company</label><input className="input" value={exp.company} onChange={e => handleChange('experience', 'company', e.target.value, exp.id)} /></div>
                <div className="form-group"><label>Start Date</label><input className="input" value={exp.startDate} onChange={e => handleChange('experience', 'startDate', e.target.value, exp.id)} /></div>
                <div className="form-group"><label>End Date</label><input className="input" value={exp.endDate} onChange={e => handleChange('experience', 'endDate', e.target.value, exp.id)} /></div>
                <div className="form-group input-with-icon">
                    <label>Description</label>
                    <textarea value={exp.description} onChange={e => handleChange('experience', 'description', e.target.value, exp.id)} />
                    <button className="ai-button" onClick={() => handleExperienceSuggestion(exp)} aria-label="Generate AI Description" data-tooltip="Generate with AI">
                        <MagicIcon isLoading={aiLoading[`experience-${exp.id}`]} />
                    </button>
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={() => handleAddItem('experience')}>Add Experience</button>
          </div>

          {/* Education */}
          <div className="form-section">
            <h2>Education</h2>
            {data.education.map(edu => (
              <div key={edu.id} className="dynamic-list-item">
                 <div className="item-header">
                  <h3>{edu.degree || 'New Degree'}</h3>
                  <button className="btn btn-danger" onClick={() => handleRemoveItem('education', edu.id)} aria-label="Remove Education" data-tooltip="Remove"><TrashIcon/></button>
                </div>
                <div className="form-group"><label>Degree / Certificate</label><input className="input" value={edu.degree} onChange={e => handleChange('education', 'degree', e.target.value, edu.id)} /></div>
                <div className="form-group"><label>School / Institution</label><input className="input" value={edu.school} onChange={e => handleChange('education', 'school', e.target.value, edu.id)} /></div>
                <div className="form-group"><label>Start Date</label><input className="input" value={edu.startDate} onChange={e => handleChange('education', 'startDate', e.target.value, edu.id)} /></div>
                <div className="form-group"><label>End Date</label><input className="input" value={edu.endDate} onChange={e => handleChange('education', 'endDate', e.target.value, edu.id)} /></div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={() => handleAddItem('education')}>Add Education</button>
          </div>

          {/* Skills */}
          <div className="form-section">
            <h2>Skills</h2>
            <div className="form-group">
                <label>Enter skills, separated by commas</label>
                <input className="input" value={data.skills.join(', ')} onChange={e => handleChange('skills', null, e.target.value)} />
            </div>
          </div>
          
           {/* Projects */}
           <div className="form-section">
            <h2>Projects</h2>
            {data.projects.map(proj => (
              <div key={proj.id} className="dynamic-list-item">
                 <div className="item-header">
                  <h3>{proj.name || 'New Project'}</h3>
                  <button className="btn btn-danger" onClick={() => handleRemoveItem('projects', proj.id)} aria-label="Remove Project" data-tooltip="Remove"><TrashIcon/></button>
                </div>
                <div className="form-group"><label>Project Name</label><input className="input" value={proj.name} onChange={e => handleChange('projects', 'name', e.target.value, proj.id)} /></div>
                <div className="form-group"><label>Description</label><textarea value={proj.description} onChange={e => handleChange('projects', 'description', e.target.value, proj.id)} /></div>
                <div className="form-group"><label>Link (e.g., github.com/user/repo)</label><input className="input" value={proj.link} onChange={e => handleChange('projects', 'link', e.target.value, proj.id)} /></div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={() => handleAddItem('projects')}>Add Project</button>
          </div>

          {/* Premium Settings */}
          <div className="form-section">
            <h2>Premium Settings</h2>
            <div className="form-group">
                <label>Custom Domain</label>
                 <p className="form-hint">Set a custom domain for your published portfolio page.</p>
                <input 
                  className="input" 
                  placeholder="yourdomain.com"
                  value={data.premium.customDomain} 
                  onChange={e => handleChange('premium', 'customDomain', e.target.value)} 
                />
            </div>
            <button className="btn btn-primary" onClick={handleSaveDomain}>Save Domain</button>
          </div>
        </div>
        <div className="preview-panel">
          <PortfolioPreview data={data} template={selectedTemplate} />
        </div>
      </main>
    </div>
  );
}

const PortfolioPreview = ({ data, template }) => {
    return (
        <div className={`portfolio-preview template-${template}`}>
            <header className="portfolio-header">
                <h1>{data.personal.name || 'Your Name'}</h1>
                <p>{data.personal.title || 'Your Title'}</p>
                <div className="portfolio-contact">
                    <span>{data.personal.email}</span>
                    {data.personal.phone && <span> • {data.personal.phone}</span>}
                    {data.personal.website && <span> • {data.personal.website}</span>}
                </div>
            </header>

            {data.summary && <section className="portfolio-section">
                <h2>Summary</h2>
                <p>{data.summary}</p>
            </section>}

            {data.experience.length > 0 && <section className="portfolio-section">
                <h2>Work Experience</h2>
                {data.experience.map(exp => (
                    <div key={exp.id} className="portfolio-item">
                        <h3>{exp.title}</h3>
                        <div className="item-subheader">
                            <span>{exp.company}</span>
                            <span>{exp.startDate} - {exp.endDate}</span>
                        </div>
                        <p style={{ whiteSpace: 'pre-wrap' }}>{exp.description}</p>
                    </div>
                ))}
            </section>}

            {data.education.length > 0 && <section className="portfolio-section">
                <h2>Education</h2>
                {data.education.map(edu => (
                    <div key={edu.id} className="portfolio-item">
                        <h3>{edu.degree}</h3>
                         <div className="item-subheader">
                            <span>{edu.school}</span>
                            <span>{edu.startDate} - {edu.endDate}</span>
                        </div>
                    </div>
                ))}
            </section>}

             {data.skills.length > 0 && <section className="portfolio-section">
                <h2>Skills</h2>
                <div className="skills-list">
                    {data.skills.filter(s => s).map(skill => <span key={skill} className="skill-tag">{skill}</span>)}
                </div>
            </section>}

            {data.projects.length > 0 && <section className="portfolio-section">
                <h2>Projects</h2>
                {data.projects.map(proj => (
                    <div key={proj.id} className="portfolio-item">
                        <h3>{proj.name}</h3>
                        <p>{proj.description}</p>
                        {proj.link && <a href={`https://${proj.link}`} target="_blank" rel="noopener noreferrer" className="project-link">{proj.link}</a>}
                    </div>
                ))}
            </section>}
        </div>
    );
};

const root = createRoot(document.getElementById('root'));
root.render(<App />);