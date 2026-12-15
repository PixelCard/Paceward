namespace UrbanStep.Application.Interface.Email
{
    public interface IOTP_Verify_UC
    {
        Task RequestOtpAsync(string email, CancellationToken ct = default);
        Task VerifyOtpAsync(string email, string otp, CancellationToken ct = default);
    }
}
