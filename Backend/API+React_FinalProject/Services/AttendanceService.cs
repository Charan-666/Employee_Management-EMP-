using API_React_FinalProject.Constants;
using API_React_FinalProject.Dtos;
using API_React_FinalProject.Interfaces;
using API_React_FinalProject.Models;
using API_React_FinalProject.Models.Enums;
using AutoMapper;

namespace API_React_FinalProject.Services
{
    public class AttendanceService : IAttendanceService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly NotificationService _notificationService;

        public AttendanceService(IUnitOfWork unitOfWork, IMapper mapper, NotificationService notificationService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _notificationService = notificationService;
        }

        public async Task<CheckInOutResponseDto> CheckInOutAsync(int employeeId)
        {
            var today = DateTime.Now;
            var todayAttendance = await _unitOfWork.AttendanceRepository.GetTodayAttendanceAsync(employeeId, today);

            if (todayAttendance == null)
            {
                // Check In
                var attendance = new Attendance
                {
                    EmployeeId = employeeId,
                    CheckInTime = today,
                    Status = DetermineAttendanceStatus(today)
                };

                await _unitOfWork.AttendanceRepository.AddAsync(attendance);
                await _unitOfWork.SaveAsync();

                // Send notification for late attendance
                var employee = await _unitOfWork.EmployeeRepository.GetByIdAsync(employeeId);
                await _notificationService.NotifyAttendanceMarked(attendance, employee);

                return new CheckInOutResponseDto
                {
                    Action = "CheckIn",
                    Timestamp = today,
                    Message = "Successfully checked in",
                    Attendance = _mapper.Map<AttendanceDto>(attendance)
                };
            }
            else if (todayAttendance.CheckOutTime == null)
            {
                // Check Out
                todayAttendance.CheckOutTime = today;
                todayAttendance.Overtime = CalculateOvertime(todayAttendance.CheckInTime, today);
                
                _unitOfWork.AttendanceRepository.Update(todayAttendance);
                await _unitOfWork.SaveAsync();

                return new CheckInOutResponseDto
                {
                    Action = "CheckOut",
                    Timestamp = today,
                    Message = "Successfully checked out",
                    Attendance = _mapper.Map<AttendanceDto>(todayAttendance)
                };
            }
            else
            {
                throw new InvalidOperationException(ErrorMessages.AlreadyCheckedOut);
            }
        }

        public async Task<AttendanceStatsDto> GetAttendanceStatsAsync(int employeeId)
        {
            var currentMonth = DateTime.Now;
            var startOfMonth = new DateTime(currentMonth.Year, currentMonth.Month, 1);
            var endOfMonth = startOfMonth.AddMonths(1).AddDays(-1);

            var attendanceRecords = await _unitOfWork.AttendanceRepository
                .FindAsync(a => a.EmployeeId == employeeId && 
                           a.CheckInTime >= startOfMonth && 
                           a.CheckInTime <= endOfMonth);

            var totalDays = DateTime.DaysInMonth(currentMonth.Year, currentMonth.Month);
            var presentDays = attendanceRecords.Count(a => a.Status != AttendanceStatus.Absent);
            var lateDays = attendanceRecords.Count(a => a.Status == AttendanceStatus.Late);
            var absentDays = attendanceRecords.Count(a => a.Status == AttendanceStatus.Absent);

            var totalHours = attendanceRecords
                .Where(a => a.CheckOutTime.HasValue)
                .Sum(a => (a.CheckOutTime.Value - a.CheckInTime).TotalHours);

            var overtimeHours = attendanceRecords
                .Where(a => a.Overtime.HasValue)
                .Sum(a => a.Overtime.Value.TotalHours);

            var avgHours = presentDays > 0 ? totalHours / presentDays : 0;

            // Get this week's data
            var startOfWeek = currentMonth.AddDays(-(int)currentMonth.DayOfWeek);
            var weeklyRecords = attendanceRecords
                .Where(a => a.CheckInTime >= startOfWeek && a.CheckInTime < startOfWeek.AddDays(7))
                .ToList();

            var weeklyData = new List<WeeklyAttendanceDto>();
            for (int i = 0; i < 7; i++)
            {
                var day = startOfWeek.AddDays(i);
                var dayRecord = weeklyRecords.FirstOrDefault(a => a.CheckInTime.Date == day.Date);
                
                weeklyData.Add(new WeeklyAttendanceDto
                {
                    Day = day.ToString("ddd"),
                    Hours = dayRecord?.CheckOutTime.HasValue == true ? 
                           (dayRecord.CheckOutTime.Value - dayRecord.CheckInTime).TotalHours : 0,
                    Status = dayRecord?.Status.ToString() ?? "Absent"
                });
            }

            return new AttendanceStatsDto
            {
                TotalDays = totalDays,
                PresentDays = presentDays,
                LateDays = lateDays,
                AbsentDays = absentDays,
                TotalHours = totalHours,
                AvgHours = Math.Round(avgHours, 1),
                OvertimeHours = overtimeHours,
                WeeklyData = weeklyData
            };
        }

        public async Task<AttendanceDto?> GetTodayAttendanceAsync(int employeeId)
        {
            var today = DateTime.Now;
            var todayAttendance = await _unitOfWork.AttendanceRepository.GetTodayAttendanceAsync(employeeId, today);
            return todayAttendance != null ? _mapper.Map<AttendanceDto>(todayAttendance) : null;
        }

        private AttendanceStatus DetermineAttendanceStatus(DateTime checkInTime)
        {
            var workStartTime = new TimeSpan(9, 0, 0); // 9:00 AM
            return checkInTime.TimeOfDay > workStartTime ? AttendanceStatus.Late : AttendanceStatus.OnTime;
        }

        private TimeSpan? CalculateOvertime(DateTime checkIn, DateTime checkOut)
        {
            var workingHours = checkOut - checkIn;
            var standardWorkDay = TimeSpan.FromHours(8);
            return workingHours > standardWorkDay ? workingHours - standardWorkDay : null;
        }

        // Call this method daily via background job at end of day
        public async Task MarkAbsentEmployeesAsync(DateTime date)
        {
            var allEmployees = await _unitOfWork.EmployeeRepository.GetAllAsync();
            var activeEmployees = allEmployees.Where(e => e.Status == EmployeeStatus.Active);

            foreach (var employee in activeEmployees)
            {
                var attendance = await _unitOfWork.AttendanceRepository.GetTodayAttendanceAsync(employee.EmployeeId, date);
                if (attendance == null) // No check-in record
                {
                    // Check if employee has approved leave for this date
                    var hasApprovedLeave = await HasApprovedLeaveAsync(employee.EmployeeId, date);
                    
                    if (!hasApprovedLeave)
                    {
                        // Mark as absent only if no approved leave
                        var absentRecord = new Attendance
                        {
                            EmployeeId = employee.EmployeeId,
                            CheckInTime = date.Date.AddHours(23).AddMinutes(59), // End of day
                            Status = AttendanceStatus.Absent
                        };
                        await _unitOfWork.AttendanceRepository.AddAsync(absentRecord);
                    }
                    else
                    {
                        // Mark as on leave (for payroll tracking)
                        var leaveRecord = new Attendance
                        {
                            EmployeeId = employee.EmployeeId,
                            CheckInTime = date.Date.AddHours(9), // Standard work time
                            Status = AttendanceStatus.OnLeave
                        };
                        await _unitOfWork.AttendanceRepository.AddAsync(leaveRecord);
                    }
                }
            }
            await _unitOfWork.SaveAsync();
        }

        private async Task<bool> HasApprovedLeaveAsync(int employeeId, DateTime date)
        {
            var leaveRequests = await _unitOfWork.LeaveRequestRepository.GetByEmployeeIdAsync(employeeId);
            return leaveRequests.Any(lr => 
                lr.Status == RequestStatus.Approved &&
                date.Date >= lr.StartDate.Date &&
                date.Date <= lr.EndDate.Date);
        }
    }
}