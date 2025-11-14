export interface User {
  userId: number;
  employeeId: number;
  username: string;
  role: string;
  token: string;
}

export interface Employee {
  employeeId: number;
  firstName: string;
  lastName: string;
  email: string;
  dateOfJoining: string;
  baseSalary?: number;
  managerId?: number;
  departmentId: number;
  designationId: number;
  status: string;
}

export interface AttendanceRecord {
  attendanceId: number;
  employeeId: number;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: string;
  hoursWorked?: number;
}

export interface LeaveRequest {
  leaveRequestId: number;
  employeeId: number;
  startDate: string;
  endDate: string;
  leaveType: string;
  status: string;
  approverId?: number;
}

export interface ProjectTeamMember {
  employeeId: number;
  employeeName: string;
  roleOnProject: string;
  assignmentDate: string;
  releaseDate?: string;
  isActive: boolean;
}

export interface Project {
  projectId: number;
  name: string;
  startDate: string;
  endDate?: string;
  status: number | string;
  statusText?: string;
  projectManagerId?: number;
  projectManagerName?: string;
  teamMembers: ProjectTeamMember[];
}



export interface Communication {
  communicationId: number;
  type: string;
  typeText: string;
  subject: string;
  content: string;
  postedDate: string;
  authorId?: number;
  authorName: string;
  hasAttachment: boolean;
  recipients: CommunicationRecipient[];
  isRead: boolean;
  dateRead?: string;
}

export interface CommunicationRecipient {
  employeeId: number;
  employeeName: string;
  isRead: boolean;
  dateRead?: string;
}

export interface CommunicationDashboard {
  announcements: Communication[];
  notifications: Communication[];
  broadcasts: Communication[];
  teamMessages: Communication[];
  directMessages: Communication[];
  hrRequests: Communication[];
  unreadCount: number;
  recentCommunications: Communication[];
}

export interface Contact {
  employeeId: number;
  name: string;
  departmentName: string;
  designationTitle: string;
}

export interface ContactsResponse {
  manager?: Contact;
  teamMembers: Contact[];
  hrTeam: Contact[];
  allEmployees: Contact[];
  managers: Contact[];
  admins: Contact[];
  departmentMembers: Contact[];
}

export interface CreateCommunicationRequest {
  type: string;
  subject: string;
  content: string;
  recipientIds?: number[];
  recipientGroup?: string;
  projectId?: number;
}

export interface ExpenseClaim {
  expenseClaimId: number;
  employeeId: number;
  employeeName: string;
  claimType: string;
  amount: number;
  dateOfExpense: string;
  status: string;
  paymentStatus: string;
  approverId?: number;
  approverName?: string;
  managerNotes?: string;
  createdAt: string;
  // Medical claim fields
  patientName?: string;
  hospitalName?: string;
  treatmentType?: string;
  // Travel claim fields
  fromLocation?: string;
  toLocation?: string;
  travelPurpose?: string;
  transportMode?: string;
  // Education claim fields
  courseName?: string;
  instituteName?: string;
  courseStartDate?: string;
  courseEndDate?: string;
  // Miscellaneous claim fields
  expenseDescription?: string;
  justification?: string;
}

export interface PayrollRecord {
  payrollRecordId: number;
  employeeId: number;
  employeeName?: string;
  payPeriod?: string;
  payPeriodStart?: string;
  payPeriodEnd?: string;
  payDate?: string;
  baseSalary: number;
  workingDaysInPeriod?: number;
  actualWorkingDays?: number;
  attendancePercentage?: number;
  overtimeHours?: number;
  overtimePay?: number;
  paidLeaveDays?: number;
  unpaidLeaveDays?: number;
  leaveDeduction?: number;
  performanceBonus?: number;
  performanceScore?: number;
  expenseReimbursements?: number;
  hraAllowance?: number;
  transportAllowance?: number;
  medicalAllowance?: number;
  taxDeduction?: number;
  pfDeduction?: number;
  esiDeduction?: number;
  otherDeductions?: number;
  grossEarnings?: number;
  grossSalary?: number;
  totalDeductions?: number;
  netPay?: number;
  netSalary?: number;
  calculatedAt?: string;
  isProcessed?: boolean;
  notes?: string;
  // Legacy fields for backward compatibility
  attendanceDeduction?: number;
  expenseReimbursement?: number;
}

export interface ResignationRequest {
  resignationRequestId: number;
  employeeId: number;
  requestedDate: string;
  lastWorkingDay: string;
  reason: string;
  notes?: string;
  status: string;
}

export interface Notification {
  notificationId: number;
  recipientId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface Department {
  departmentId: number;
  name: string;
  description: string;
  createdDate: string;
}

export interface Designation {
  designationId: number;
  title: string;
  responsibilities: string;
  isManagerial: boolean;
}

export interface CreateDepartmentRequest {
  name: string;
  description: string;
}

export interface UpdateDepartmentRequest {
  name?: string;
  description?: string;
}

export interface CreateDesignationRequest {
  title: string;
  responsibilities: string;
  isManagerial: boolean;
}

export interface UpdateDesignationRequest {
  title?: string;
  responsibilities?: string;
  isManagerial?: boolean;
}

export interface PerformanceReview {
  reviewId: number;
  employeeId: number;
  employeeName: string;
  projectId: number;
  projectName: string;
  reviewDate: string;
  technicalQualityRating: number;
  collaborationRating: number;
  overallProjectRating: number;
  keyDeliverablesAchieved: string;
  projectManagerFeedback: string;
  employeeSelfAppraisal: string;
  calculatedScore: number;
  performanceLevel: string;
}

export interface EmployeePerformanceSummary {
  employeeId: number;
  employeeName: string;
  totalReviews: number;
  averageRating: number;
  overallPerformanceLevel: string;
  projectsCompleted: number;
  onTimeCompletionRate: number;
  reviews: PerformanceReview[];
}

export interface EmployeeProjectPerformance {
  employeeId: number;
  totalProjects: number;
  completedProjects: number;
  activeProjects: number;
  onTimeCompletionRate: number;
  projectHistory: Project[];
}

export interface CreateExpenseClaimRequest {
  amount: number;
  dateOfExpense: string;
  claimDocument: File;
  // Medical
  patientName?: string;
  hospitalName?: string;
  treatmentType?: string;
  // Travel
  fromLocation?: string;
  toLocation?: string;
  travelPurpose?: string;
  transportMode?: string;
  // Education
  courseName?: string;
  instituteName?: string;
  courseStartDate?: string;
  courseEndDate?: string;
  // Miscellaneous
  expenseDescription?: string;
  justification?: string;
}