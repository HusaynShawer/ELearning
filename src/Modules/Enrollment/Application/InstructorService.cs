using ELearning.Catalog.Application;
using ELearning.Catalog.Infrastructure;
using EnrollmentEntity = ELearning.Enrollment.Domain.Enrollment;
using ELearning.Enrollment.Infrastructure;
using ELearning.SharedKernel.Application.Exceptions;
using Microsoft.AspNetCore.Identity;
using ELearning.Identity.Domain;
using Microsoft.EntityFrameworkCore;

namespace ELearning.Enrollment.Application;

public class InstructorService
{
    private readonly InstructorRepository _instructorRepository;
    private readonly EnrollmentRepository _enrollmentRepository;
    private readonly CourseRepository _courseRepository;
    private readonly CourseService _courseService;
    private readonly UserManager<ApplicationUser> _userManager;

    public InstructorService(InstructorRepository instructorRepository,
                            CourseService courseService,
                            CourseRepository courseRepository,
                            EnrollmentRepository enrollmentRepository,
                            UserManager<ApplicationUser> userManager)
    {
        _instructorRepository = instructorRepository;
        _enrollmentRepository = enrollmentRepository;
        _courseRepository = courseRepository;
        _courseService = courseService;
        _userManager = userManager;
    }
    public async Task<string> GetStudenName(Guid studentId)
    {
        var student = await _userManager.FindByIdAsync(studentId.ToString());
        return student?.FullName ?? throw new NotFoundException("user not found");
    }
    public async Task<string> GetCourseName(Guid courseId)
    {
        var course = await _userManager.FindByIdAsync(courseId.ToString());
        return course?.FullName ?? throw new NotFoundException("course not found");
    }

    public async Task<IEnumerable<EnrollmentResponseDto>> GetBindingEnrollmentsAsync(Guid courseId, Guid instructorId)
    {
        var isOwner = await _courseService.IsOwnerAsync(courseId, instructorId);
        if (isOwner)
        {
            var enrollments = await _instructorRepository.GetBindingEnrollmentsAsync(courseId);
            if (enrollments.Any() || enrollments is not null)
            {
                return await Task.WhenAll(enrollments.Select(async e => new EnrollmentResponseDto
                {
                    Id = e.Id,
                    StudentName = await GetStudenName(e.StudentId),
                    CourseName =await GetCourseName(e.CourseId),
                    CourseId = e.CourseId,
                    Status = e.Status
                }));
            }
            throw new NotFoundException("No enrollments found for this course.");
        }
        throw new ForbiddenException("Only the course owner can view enrollment requests.");
    }

    public async Task<IEnumerable<EnrollmentResponseDto>> GetBindingAllEnrollmentsAsync(Guid instructorId, bool isAdmin = false)
    {
        List<EnrollmentEntity> instructorEnrollments;

        if (isAdmin)
        {
            instructorEnrollments = (await _enrollmentRepository.GetAllAsync()).ToList();
        }
        else
        {
            var courses = await _courseRepository.GetCoursesByInstructorAsync(instructorId);

            if (courses is null || !courses.Any())
            {
                throw new NotFoundException("No courses found for this instructor.");
            }

            instructorEnrollments = new List<EnrollmentEntity>();
            foreach (var course in courses)
            {
                var allEnrollment = await _enrollmentRepository.GetByCourseIdAsync(course.Id);
                if (allEnrollment is null)
                    continue;

                foreach (var item in allEnrollment)
                {
                    if (item is null)
                        continue;
                    instructorEnrollments.Add(item);
                }
            }
        }

        return instructorEnrollments.Select(ie => new EnrollmentResponseDto
        {
            Id = ie.Id,
            CourseId = ie.CourseId,
            Status = ie.Status
        });
    }

    public async Task ConfirmEnrollmentAsync(EnrollmentConfirmDto enrollmentConfirmDto, Guid ownerId, bool isAdmin = false)
    {
        var enrollment = await _enrollmentRepository.GetByIdAsync(enrollmentConfirmDto.Id);
        if (enrollment is null)
            throw new NotFoundException("Enrollment not found.");

        if (!isAdmin)
        {
            var isOwner = await _courseService.IsOwnerAsync(enrollment.CourseId, ownerId);
            if (!isOwner)
                throw new ForbiddenException("You do not have permission to confirm this enrollment.");
        }

        enrollment.Status = enrollmentConfirmDto.Status;
        await _instructorRepository.UpdateEnrollmentStatusAsync(enrollment);
    }

    public async Task<IEnumerable<InstructorStudentDto>> GetStudentIdsByInstructorIdAsync(Guid instructorId)
    {
        var courses = await _courseRepository.GetCoursesByInstructorAsync(instructorId);
        if (courses is null)
        {
            return Enumerable.Empty<InstructorStudentDto>();
        }

        var courseIds = courses.Select(c => c.Id).ToList();
        if (courseIds.Count == 0)
        {
            return Enumerable.Empty<InstructorStudentDto>();
        }

        var enrollments = await _enrollmentRepository.GetByCourseIdsAsync(courseIds);

        return enrollments
            .Select(e => new InstructorStudentDto{studentId = e.StudentId,CourseId = e.CourseId})
            .Distinct();
    }

}
