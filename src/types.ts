export type PassType = 'subscription' | 'hourly';
export type PassStatus = 'active' | 'expired';
export type ActionType = 'spend' | 'buy' | 'cancel_club' | 'expire';

export interface Student {
  id?: string;
  name: string;
  parentEmail: string;
  parentPhone?: string;
  createdAt: Date;
}

export interface LessonPass {
  id?: string;
  studentId: string;
  parentEmail: string;
  type: PassType;
  totalHours: number;
  remainingHours: number;
  startDate: Date;
  expiryDate: Date;
  status: PassStatus;
  price: number;
}

export interface ActivityLog {
  id?: string;
  studentId: string;
  parentEmail: string;
  passId?: string;
  actionType: ActionType;
  hoursChanged: number;
  daysAdded: number;
  timestamp: Date;
  note: string;
  performedBy: string;
}

export interface AppSettings {
  coachEmail: string;
  paymentLink: string;
  hourlyPrice: number;
}
