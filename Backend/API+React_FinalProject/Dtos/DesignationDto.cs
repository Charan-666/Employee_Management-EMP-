namespace API_React_FinalProject.Dtos
{
    public class DesignationDto
    {
        public int DesignationId { get; set; }
        public string Title { get; set; }
        public string Responsibilities { get; set; }
        public bool IsManagerial { get; set; }
    }

    public class CreateDesignationDto
    {
        public string Title { get; set; }
        public string Responsibilities { get; set; }
        public bool IsManagerial { get; set; }
    }

    public class UpdateDesignationDto
    {
        public string Title { get; set; }
        public string Responsibilities { get; set; }
        public bool IsManagerial { get; set; }
    }
}