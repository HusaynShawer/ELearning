using ELearning.Catalog.Application.Abstractions;
using ELearning.SharedKernel.Application.Exceptions;

namespace ELearning.Catalog.Infrastructure.Storage;

public class LocalVideoStorageService : IVideoStorageService
{
    private readonly string _storagePath;
    private readonly LessonRepository _lessonRepository;
    private readonly SectionRepository _sectionRepository;
    private readonly CourseRepository _courseRepository;

    public LocalVideoStorageService(
        IWebHostEnvironment environment,
        LessonRepository lessonRepository,
        SectionRepository sectionRepository,
        CourseRepository courseRepository)
    {
        _storagePath = Path.Combine(
            environment.ContentRootPath,
            "Storage",
            "Videos"
        );

        Directory.CreateDirectory(_storagePath);

        _lessonRepository = lessonRepository;
        _sectionRepository = sectionRepository;
        _courseRepository = courseRepository;
    }

    public async Task<string> UploadAsync(
        IFormFile video,
        Guid lessonId,
        CancellationToken cancellationToken = default)
    {
        if (video == null || video.Length == 0)
            throw new ValidationException("Invalid video file.");

        var extension = Path.GetExtension(video.FileName).ToLowerInvariant();

        var allowedExtensions = new[] { ".mp4", ".webm", ".mov" };

        if (!allowedExtensions.Contains(extension))
            throw new ValidationException("Unsupported video format.");

        var relativePath = await GetLessonSavePathAsync(lessonId, cancellationToken);

        var directoryPath = Path.Combine(_storagePath, relativePath);

        Directory.CreateDirectory(directoryPath);

        var fileName = $"{Guid.NewGuid()}{extension}";

        var filePath = Path.Combine(directoryPath, fileName);

        await using var stream = new FileStream(
            filePath,
            FileMode.CreateNew,
            FileAccess.Write,
            FileShare.None,
            81920,
            useAsync: true
        );

        await video.CopyToAsync(stream, cancellationToken);

        return Path.Combine(relativePath, fileName).Replace("\\", "/");
    }

    public async Task DeleteAsync(
        string videoKey,
        CancellationToken cancellationToken = default)
    {
        var filePath = Path.GetFullPath(
            Path.Combine(_storagePath, videoKey)
        );

        // Prevent accessing files outside storage directory
        var rootPath = Path.GetFullPath(_storagePath)
            + Path.DirectorySeparatorChar;

        if (!filePath.StartsWith(rootPath, StringComparison.OrdinalIgnoreCase))
            throw new ValidationException("Invalid video key.");

        if (File.Exists(filePath))
            File.Delete(filePath);

        await Task.CompletedTask;
    }

    public async Task<string> GetLessonSavePathAsync(
        Guid lessonId,
        CancellationToken cancellationToken = default)
    {
        var lesson = await _lessonRepository.GetByIdAsync(lessonId, cancellationToken)
            ?? throw new NotFoundException("Lesson not found.");

        var section = await _sectionRepository.GetByIdAsync(lesson.SectionId, cancellationToken)
            ?? throw new NotFoundException("Section not found.");

        var course = await _courseRepository.GetByIdAsync(section.CourseId, cancellationToken)
            ?? throw new NotFoundException("Course not found.");

        return Path.Combine(
            MakeSafeFolderName(course.Title),
            MakeSafeFolderName(section.Title)
        );
    }

    private static string MakeSafeFolderName(string name)
    {
        var invalidChars = Path.GetInvalidFileNameChars();

        return string.Join("_",
            name.Split(invalidChars, StringSplitOptions.RemoveEmptyEntries)
        ).Trim();
    }
}
