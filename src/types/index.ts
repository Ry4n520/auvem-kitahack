export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface HealthInsight {
  id: string;
  title: string;
  riskLevel: RiskLevel;
  explanation: string;
  whyItMatters: string;
  category: string;
  src: string;
  alt: string;
}

export interface HealthCategorySummary {
  id: string;
  title: string;
  score: number;
  riskLevel: RiskLevel;
  icon: string;
}

export interface BloodValue {
  name: string;
  value: number;
  unit: string;
  referenceRange?: string;
}

export interface Report {
  id: string;
  userId: string;
  createdAt: Date;
  age?: number;
  gender?: string;
  bloodValues: BloodValue[];
  fileUrl?: string;
  verified?: boolean;
}

export interface DietRecommendation {
  id: string;
  title: string;
  description: string;
  actionableSteps: string[];
  category: 'diet' | 'exercise' | 'sleep' | 'lifestyle';
}
