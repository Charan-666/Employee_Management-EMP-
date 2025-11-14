// Utility functions to convert status numbers to readable text

export const getEmployeeStatusText = (status: string | number): string => {
  if (typeof status === 'string') return status;
  
  switch (status) {
    case 0: return 'Active';
    case 1: return 'Inactive';
    case 2: return 'Terminated';
    case 3: return 'OnLeave';
    default: return 'Unknown';
  }
};

export const getRequestStatusText = (status: string | number): string => {
  if (typeof status === 'string') return status;
  
  switch (status) {
    case 0: return 'Pending';
    case 1: return 'Approved';
    case 2: return 'Rejected';
    default: return 'Unknown';
  }
};

export const getLeaveTypeText = (leaveType: string | number): string => {
  if (typeof leaveType === 'string') return leaveType;
  
  switch (leaveType) {
    case 0: return 'Annual';
    case 1: return 'Sick';
    case 2: return 'Personal';
    case 3: return 'Maternity';
    case 4: return 'Paternity';
    case 5: return 'Unpaid';
    default: return 'Unknown';
  }
};

export const getProjectStatusText = (status: string | number): string => {
  if (typeof status === 'string') return status;
  
  switch (status) {
    case 0: return 'Planning';
    case 1: return 'Active';
    case 2: return 'OnHold';
    case 3: return 'Completed';
    case 4: return 'Cancelled';
    default: return 'Unknown';
  }
};

export const getAttendanceStatusText = (status: string | number): string => {
  if (typeof status === 'string') return status;
  
  switch (status) {
    case 0: return 'OnTime';
    case 1: return 'Late';
    case 2: return 'Absent';
    case 3: return 'Holiday';
    default: return 'Unknown';
  }
};

export const getClaimTypeText = (claimType: string | number): string => {
  if (typeof claimType === 'string') return claimType;
  
  switch (claimType) {
    case 0: return 'Medical';
    case 1: return 'Travel';
    case 2: return 'Education';
    case 3: return 'Miscellaneous';
    default: return 'Unknown';
  }
};

export const getPaymentStatusText = (status: string | number): string => {
  if (typeof status === 'string') return status;
  
  switch (status) {
    case 0: return 'Pending';
    case 1: return 'Approved';
    case 2: return 'Paid';
    case 3: return 'Rejected';
    default: return 'Unknown';
  }
};

export const getCommunicationTypeText = (type: string | number): string => {
  if (typeof type === 'string') return type;
  
  switch (type) {
    case 0: return 'Announcement';
    case 1: return 'Notification';
    case 2: return 'Broadcast';
    case 3: return 'TeamMessage';
    case 4: return 'DirectMessage';
    case 5: return 'HRRequest';
    default: return 'Unknown';
  }
};

// Helper function to get status color for chips
export const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'default' => {
  const normalizedStatus = status.toLowerCase();
  
  if (['active', 'approved', 'paid', 'completed', 'ontime'].includes(normalizedStatus)) {
    return 'success';
  }
  if (['pending', 'planning', 'onhold', 'late'].includes(normalizedStatus)) {
    return 'warning';
  }
  if (['rejected', 'terminated', 'cancelled', 'absent'].includes(normalizedStatus)) {
    return 'error';
  }
  
  return 'default';
};