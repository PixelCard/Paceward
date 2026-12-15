using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;

namespace UrbanStep.Application.Interface.Upload_File
{
    public sealed class LocalFileStorage : IFileStorage
    {
        private readonly IWebHostEnvironment _env;
        private readonly UploadOptions _opt;

        public LocalFileStorage(IWebHostEnvironment env, IOptions<UploadOptions> opt)
        {
            _env = env;
            _opt = opt.Value;
        }

        public async Task<string> SaveVariantImageAsync(int variantId, IFormFile file, CancellationToken ct = default)
        {
            if (file == null || file.Length == 0) throw new ArgumentException("File rỗng.");
            if (file.Length > _opt.MaxBytes) throw new ArgumentException($"Ảnh quá lớn. Max {_opt.MaxBytes} bytes.");

            if (_opt.AllowedContentTypes?.Length > 0 && !_opt.AllowedContentTypes.Contains(file.ContentType))
                throw new ArgumentException("Chỉ hỗ trợ jpeg/png/webp.");

            // Root absolute: <ContentRoot>/wwwroot/uploads
            var rootAbs = Path.Combine(_env.ContentRootPath, _opt.Root.Replace("/", Path.DirectorySeparatorChar.ToString()));

            // Folder theo variant
            var folderAbs = Path.Combine(rootAbs, "variants", variantId.ToString());
            Directory.CreateDirectory(folderAbs);

            var ext = GetExtension(file.ContentType, file.FileName);
            var fileName = $"{Guid.NewGuid():N}{ext}";
            var saveAbs = Path.Combine(folderAbs, fileName);

            await using var fs = new FileStream(saveAbs, FileMode.CreateNew, FileAccess.Write, FileShare.None);
            await file.CopyToAsync(fs, ct);

            // Lưu DB: relative path để FE truy cập qua static files
            return $"/uploads/variants/{variantId}/{fileName}";
        }

        public Task DeleteAsync(string relativePath, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(relativePath)) return Task.CompletedTask;

            // relative: /uploads/variants/12/abc.jpg
            var trimmed = relativePath.TrimStart('/');
            // absolute: <ContentRoot>/wwwroot/uploads/variants/...
            var abs = Path.Combine(_env.ContentRootPath, "wwwroot", trimmed.Replace("/", Path.DirectorySeparatorChar.ToString()));

            if (File.Exists(abs))
                File.Delete(abs);

            return Task.CompletedTask;
        }

        private static string GetExtension(string contentType, string originalName)
        {
            return contentType switch
            {
                "image/jpeg" => ".jpg",
                "image/png" => ".png",
                "image/webp" => ".webp",
                _ => Path.GetExtension(originalName).ToLowerInvariant()
            };
        }
    }
}
