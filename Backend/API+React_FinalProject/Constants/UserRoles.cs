namespace API_React_FinalProject.Constants
{
    public static class UserRoles
    {
        public const string Admin = "Admin";
        public const string HR = "HR";
        public const string Manager = "Manager";
        public const string Employee = "Employee";
        
        public const string AdminHR = "Admin,HR";
        public const string AdminHRManager = "Admin,HR,Manager";
        public const string EmployeeManager = "Employee,Manager";
        public const string ManagerHRAdmin = "Manager,HR,Admin";
        public const string ManagerAdmin = "Manager,Admin";
        public const string AllRoles = "Employee,Manager,HR,Admin";
    }
}