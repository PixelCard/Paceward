namespace UrbanStep.Application.Common.Excecption
{
    public sealed class AccountLockedException : InvalidOperationException
    {
        public DateTime LockedUntilUtc { get; }

        public AccountLockedException(DateTime lockedUntilUtc)
            : base("Tai khoan dang bi khoa.")
        {
            LockedUntilUtc = lockedUntilUtc;
        }
    }
}
