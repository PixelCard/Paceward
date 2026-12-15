namespace UrbanStep.Domain.Entity.EAccount.Patterns
{
    public interface IAccountCreationStrategy
    {
        LoginMethodName ProviderName { get; }
        Account CreateAccount(string? email, int idRole);
    }
}
