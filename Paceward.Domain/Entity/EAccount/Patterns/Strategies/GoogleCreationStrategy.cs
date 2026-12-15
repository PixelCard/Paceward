namespace UrbanStep.Domain.Entity.EAccount.Patterns.Strategies
{
    public class GoogleCreationStrategy : IAccountCreationStrategy
    {
        public LoginMethodName ProviderName => LoginMethodName.Google;

        public Account CreateAccount(string? email, int idRole)
        {
            return new Account
            {
                Email = email,
                IDRole = idRole,
                CreatedAt = DateTime.UtcNow
            };
        }
    }
}
