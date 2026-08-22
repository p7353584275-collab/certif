import { ChangeEvent, useMemo, useState } from 'react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { jsPDF } from 'jspdf';

type Template = {
  id: string;
  name: string;
  accent: string;
  background: string;
  description: string;
};

const templates: Template[] = [
  { id: 'classic', name: 'Classic Gold', accent: '#d7a84b', background: '#17130c', description: 'A formal, timeless award' },
  { id: 'neon', name: 'Modern Neon', accent: '#9cf04a', background: '#111b1b', description: 'A bold technology-forward look' },
  { id: 'ocean', name: 'Ocean Merit', accent: '#54c2db', background: '#0c1d29', description: 'Clean, calm and professional' },
  { id: 'rose', name: 'Rosewood Honor', accent: '#f18a83', background: '#251518', description: 'Warm recognition with character' },
  { id: 'ivory', name: 'Ivory Editorial', accent: '#b96d3c', background: '#f8f1e7', description: 'Light, refined and print-friendly' }
];

const defaultForm = { name: 'Samantha Vance', award: 'Full-Stack AI Architecture & Cloud Deployment', email: '', date: new Date().toISOString().slice(0, 10), id: `CT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` };

function App() {
  const [form, setForm] = useState(defaultForm);
  const [templateId, setTemplateId] = useState('classic');
  const [secondPdf, setSecondPdf] = useState<File | null>(null);
  const [status, setStatus] = useState('Ready to create a certificate');
  const template = useMemo(() => templates.find((item) => item.id === templateId) ?? templates[0], [templateId]);

  const update = (event: ChangeEvent<HTMLInputElement>) => setForm({ ...form, [event.target.name]: event.target.value });

  const createPdf = async () => {
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
    const width = pdf.internal.pageSize.getWidth();
    const height = pdf.internal.pageSize.getHeight();
    pdf.setFillColor(template.background);
    pdf.rect(0, 0, width, height, 'F');
    pdf.setDrawColor(template.accent);
    pdf.setLineWidth(3);
    pdf.rect(28, 28, width - 56, height - 56);
    pdf.setLineWidth(1);
    pdf.rect(40, 40, width - 80, height - 80);
    pdf.setTextColor(template.accent);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(34);
    pdf.text('CERTIFICATE OF ACHIEVEMENT', width / 2, 170, { align: 'center' });
    pdf.setTextColor(template.id === 'ivory' ? '#3c2f28' : '#ffffff');
    pdf.setFont('times', 'normal');
    pdf.setFontSize(13);
    pdf.text('THIS IS PROUDLY PRESENTED TO', width / 2, 215, { align: 'center' });
    pdf.setFontSize(31);
    pdf.text(form.name || 'Recipient Name', width / 2, 280, { align: 'center' });
    pdf.setFontSize(13);
    pdf.text('For successfully demonstrating outstanding dedication and mastery in', width / 2, 325, { align: 'center' });
    pdf.setFont('times', 'bold');
    pdf.setFontSize(19);
    pdf.text(form.award || 'Course or Award Title', width / 2, 365, { align: 'center', maxWidth: width - 180 });
    pdf.setFont('courier', 'normal');
    pdf.setFontSize(10);
    pdf.text(`ISSUED ${form.date}     CERTIFICATE ID ${form.id}`, width / 2, 455, { align: 'center' });
    pdf.setTextColor(template.accent);
    pdf.setFont('times', 'bold');
    pdf.setFontSize(12);
    pdf.text('CERTITRUST OFFICIAL', 90, 485);
    pdf.setTextColor(template.id === 'ivory' ? '#3c2f28' : '#ffffff');
    pdf.setFont('times', 'normal');
    pdf.text('Director of Certification', 90, 503);
    const bytes = pdf.output('arraybuffer');
    if (!secondPdf) return new Blob([bytes], { type: 'application/pdf' });
    const merged = await PDFDocument.create();
    const generated = await PDFDocument.load(bytes);
    const certificatePages = await merged.copyPages(generated, generated.getPageIndices());
    certificatePages.forEach((page) => merged.addPage(page));
    const source = await PDFDocument.load(await secondPdf.arrayBuffer());
    const sourcePages = await merged.copyPages(source, source.getPageIndices());
    sourcePages.forEach((page) => merged.addPage(page));
    return new Blob([await merged.save()], { type: 'application/pdf' });
  };

  const download = async () => {
    setStatus('Preparing PDF attachment...');
    const blob = await createPdf();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${form.id}-certificate.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus(secondPdf ? 'Certificate and second PDF merged and downloaded' : 'PDF downloaded successfully');
  };

  const attachAndShare = async () => {
    setStatus('Preparing share attachment...');
    const blob = await createPdf();
    const file = new File([blob], `${form.id}-certificate.pdf`, { type: 'application/pdf' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title: 'CertiTrust certificate', text: `Certificate for ${form.name}`, files: [file] });
      setStatus('PDF shared as an attachment');
    } else {
      await download();
      setStatus('PDF downloaded. Attach the file to your email or message.');
    }
  };

  return <div className="app-shell">
    <header><div className="brand"><span className="brand-mark">✦</span><div><strong>CertiTrust</strong><small>Create. Verify. Share.</small></div></div><span className="mode">PDF ATTACHMENT MODE</span></header>
    <main>
      <section className="intro"><p className="eyebrow">CERTIFICATE STUDIO / 02</p><h1>Make recognition<br /><em>feel official.</em></h1><p>Choose a visual language, personalize the award, and deliver a complete PDF packet with one click.</p></section>
      <div className="workspace">
        <section className="panel controls"><div className="panel-heading"><div><p className="eyebrow">01 / DESIGN</p><h2>Certificate details</h2></div><button className="ghost" onClick={() => setForm({ ...defaultForm, id: `CT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` })}>New ID ↗</button></div>
          <label>Recipient name<input name="name" value={form.name} onChange={update} /></label>
          <label>Course or award<input name="award" value={form.award} onChange={update} /></label>
          <div className="two-col"><label>Issue date<input type="date" name="date" value={form.date} onChange={update} /></label><label>Certificate ID<input name="id" value={form.id} onChange={update} /></label></div>
          <label>Recipient email <span className="optional">optional</span><input type="email" name="email" placeholder="recipient@example.com" value={form.email} onChange={update} /></label>
          <div className="template-label"><span>Choose a template</span><span className="optional">{templates.length} styles</span></div><div className="templates">{templates.map((item) => <button className={`template ${templateId === item.id ? 'selected' : ''}`} key={item.id} onClick={() => setTemplateId(item.id)}><span className="swatch" style={{ background: item.background, borderColor: item.accent }} /><span><strong>{item.name}</strong><small>{item.description}</small></span></button>)}</div>
          <label className="file-drop">Add a second PDF <span className="optional">merge after certificate</span><input type="file" accept="application/pdf" onChange={(event) => setSecondPdf(event.target.files?.[0] ?? null)} />{secondPdf ? <strong>{secondPdf.name}</strong> : <span>Choose a PDF to include in the final attachment</span>}</label>
        </section>
        <section className="preview-column"><div className="preview-meta"><span>LIVE PREVIEW</span><span>{secondPdf ? '2 PDFS WILL MERGE' : '1 PAGE PDF'}</span></div><article className={`certificate ${template.id}`} style={{ '--accent': template.accent, '--paper': template.background } as React.CSSProperties}><div className="certificate-inner"><p className="cert-kicker">CERTITRUST OFFICIAL</p><h2>CERTIFICATE<br />OF ACHIEVEMENT</h2><p className="cert-label">THIS IS PROUDLY PRESENTED TO</p><h3>{form.name || 'Recipient Name'}</h3><p>For successfully demonstrating outstanding dedication and mastery in the completion of</p><strong>{form.award || 'Course or Award Title'}</strong><footer><span>ISSUED {form.date}<br />ID: {form.id}</span><span className="seal">✦<small>OFFICIAL<br />SEAL</small></span><span>Director of Certification<br /><img alt="Verification QR" src={`https://api.qrserver.com/v1/create-qr-code/?size=56x56&data=${encodeURIComponent(form.id)}`} /></span></footer></div></article><div className="actions"><button className="primary" onClick={attachAndShare}>↗ Attach & share PDF</button><button onClick={download}>↓ Download PDF</button></div><div className="status">{status}</div></section>
      </div>
    </main>
    <footer className="site-footer">CertiTrust Platform <span>Strictly PDF output · Built for clear, credible recognition</span></footer>
  </div>;
}

export default App;