using UrbanStep.Domain.Entity.EAccount.Patterns.Strategies;

namespace UrbanStep.Domain.Entity.EAccount.Patterns.Factory
{
    public class AccountFactory
    {
        private readonly Dictionary<LoginMethodName, IAccountCreationStrategy> _strategies;

        public AccountFactory()
        {
            _strategies = new Dictionary<LoginMethodName, IAccountCreationStrategy>();

            RegisterStrategy(new GoogleCreationStrategy());
            RegisterStrategy(new FacebookCreationStrategy());
        }


        //Internal
        private void RegisterStrategy(IAccountCreationStrategy strategy)
        {
            _strategies[strategy.ProviderName] = strategy;
        }


        public Account Create(LoginMethodName provider, string? email, int idRole)
        {
            if (!_strategies.ContainsKey(provider))
            {
                throw new ArgumentException($"Provider '{provider}' is not supported.");
            }

            return _strategies[provider].CreateAccount(email, idRole);
        }
    }
}
