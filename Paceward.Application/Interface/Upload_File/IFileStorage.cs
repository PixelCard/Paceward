using Microsoft.AspNetCore.Http;

namespace UrbanStep.Application.Interface.Upload_File
{
    public interface IFileStorage
    {
        Task<string> SaveVariantImageAsync(int variantId, IFormFile file, CancellationToken ct = default);
        Task DeleteAsync(string relativePath, CancellationToken ct = default);
    }
}
