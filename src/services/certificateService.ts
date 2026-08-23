export type Certificate = {
  id: string;
  name: string;
  institution: string;
  course: string;
  date: string;
  type: string;
  rank: string;
  description: string;
  authorizedBy: string;
  designation: string;
  template: string;
  status: 'valid' | 'pending';
};

const storageKey = 'certitrust.certificates';

const demoCertificates: Certificate[] = [
  { id: 'CERT-2026-000001', name: 'Samantha Vance', institution: 'CertiTrust Academy', course: 'Advanced AI Architecture', date: '2026-08-22', type: 'Achievement', rank: 'Distinction', description: 'For outstanding mastery and dedication.', authorizedBy: 'Maya Chen', designation: 'Director of Certification', template: 'classic', status: 'valid' },
  { id: 'CERT-2026-000002', name: 'Rahul Mehta', institution: 'Northstar Labs', course: 'Cloud Deployment Foundations', date: '2026-07-18', type: 'Course Completion', rank: 'Completed', description: 'For successfully completing the full program.', authorizedBy: 'Maya Chen', designation: 'Program Director', template: 'modern', status: 'valid' },
  { id: 'CERT-2026-000003', name: 'Elena Rossi', institution: 'Open Skills Network', course: 'Product Design Workshop', date: '2026-06-04', type: 'Participation', rank: 'Participant', description: 'For meaningful participation and contribution.', authorizedBy: 'Maya Chen', designation: 'Community Lead', template: 'editorial', status: 'valid' }
];

export function getCertificates(): Certificate[] {
  const saved = localStorage.getItem(storageKey);
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(demoCertificates));
    return demoCertificates;
  }
  try { return JSON.parse(saved) as Certificate[]; } catch { return demoCertificates; }
}

export function saveCertificate(certificate: Certificate) {
  const certificates = getCertificates().filter((item) => item.id !== certificate.id);
  localStorage.setItem(storageKey, JSON.stringify([...certificates, certificate]));
}

export function findCertificate(id: string) {
  return getCertificates().find((certificate) => certificate.id.toLowerCase() === id.trim().toLowerCase());
}

export function makeCertificateId() {
  const year = new Date().getFullYear();
  const number = String(getCertificates().length + 1).padStart(6, '0');
  return `CERT-${year}-${number}`;
}
