using API_React_FinalProject.Models.Enums;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace API_React_FinalProject.Models
{
    public class Communication
    {
        public int CommunicationId { get; set; }

        [Required]
        [MaxLength(50)]
        public CommunicationType Type { get; set; }

        [Required]
        [MaxLength(255)]
        public string Subject { get; set; }

        public string Content { get; set; }

        public DateTime PostedDate { get; set; }


        [Column(TypeName = "varbinary(max)")]
        public byte[]? Attachment { get; set; }

        // Links to the user who posted/authored the communication
        public int? AuthorId { get; set; }
        [ForeignKey("AuthorId")]
        public virtual Employee Author { get; set; }

        // Navigation Property for all employees who are recipients of this communication
        public virtual ICollection<EmployeeCommunicationRecipient> Recipients { get; set; } = new List<EmployeeCommunicationRecipient>();
    }



public class EmployeeCommunicationRecipient
    {
        // Composite Primary Key: Combination of EmployeeId and CommunicationId

        public int EmployeeId { get; set; }
        [ForeignKey("EmployeeId")]
        public virtual Employee Employee { get; set; } // Navigation to the Recipient

        public int CommunicationId { get; set; }
        [ForeignKey("CommunicationId")]
        public virtual Communication Communication { get; set; } // Navigation to the Message

        // Optional: Tracking properties for recipient status
        public bool IsRead { get; set; } = false;
        public DateTime? DateRead { get; set; }
    }
}
