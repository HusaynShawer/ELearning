using System.ComponentModel.DataAnnotations;
using ELearning.Enrollment.Domain;
using ELearning.Identity.Domain;

public class InstructorStudentDto
{
    public Guid studentId {get;set;}
    public Guid CourseId {get;set;}
}

public class StudentInfoDto
{
    [Required]
    public Guid StudentId {get;set;}
    public string? FullName {get;set;}
    public string? Email {get;set;}
    public Guid EnrollmentId {get;set;}
    public EnrollmentStatus Status {get;set;}
    //public required Roles Roles {get;set;}

}