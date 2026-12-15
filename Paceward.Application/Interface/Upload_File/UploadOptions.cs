namespace UrbanStep.Application.Interface.Upload_File
{
    public sealed class UploadOptions
    {
        public string Root { get; set; } = "wwwroot/uploads";
        public long MaxBytes { get; set; } = 5_242_880; // 5MB
        public string[] AllowedContentTypes { get; set; } = ["image/jpeg", "image/png", "image/webp"];
    }
}
