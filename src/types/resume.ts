export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  github?: string;
  profileImage?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate: string; // e.g., "Present" or "May 2024"
  description: string[]; // Bullet points
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location?: string;
  startDate: string;
  endDate: string;
  gpa?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  highlights?: string[]; // Bullet points
  url?: string;
  technologies?: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  summary: string;
  workExperience: WorkExperience[];
  education: Education[];
  skills: string[]; // List of skills
  projects: Project[];
  certifications: Certification[];
}

export interface ResumeData {
  id: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
  content: ResumeContent;
}

export type JobStatus = 'WISHLIST' | 'APPLIED' | 'INTERVIEWING' | 'OFFERED' | 'REJECTED';

export interface JobApplicationData {
  id: string;
  company: string;
  title: string;
  url?: string;
  salary?: string;
  status: JobStatus;
  createdAt: Date;
  updatedAt: Date;
  resumeId?: string;
  coverLetter?: string;
  notes?: string;
  interviewDate?: Date;
}
