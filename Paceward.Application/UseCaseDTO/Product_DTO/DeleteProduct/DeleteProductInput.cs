namespace UrbanStep.Application.UseCaseDTO.Product_DTO.DeleteProduct
{
    /// <summary>
    /// Delete product input.
    /// Soft-delete currently requires RowVersionBase64.
    /// Permanent delete can accept null RowVersionBase64 (skip concurrency check).
    /// </summary>
    public sealed record DeleteProductInput(
        long ProductID,
        string? RowVersionBase64   // optional
    );
}
