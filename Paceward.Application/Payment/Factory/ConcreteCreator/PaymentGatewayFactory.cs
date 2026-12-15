using UrbanStep.Application.Payment.Adapter.Client_Interface;
using UrbanStep.Application.Payment.Factory.Creator;

namespace UrbanStep.Application.Payment.Gateways.Factory
{
    public sealed class PaymentGatewayFactory : IPaymentGatewayFactory
    {
        private readonly Dictionary<string, IPaymentGatewayAdapter> _map;
        private readonly string[] _supportedCodes;

        public PaymentGatewayFactory(IEnumerable<IPaymentGatewayAdapter> adapters)
        {
            _supportedCodes = adapters
                .Select(x => Normalize(x.Code))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .OrderBy(x => x)
                .ToArray();

            _map = adapters.ToDictionary(
                x => Normalize(x.Code),
                x => x,
                StringComparer.OrdinalIgnoreCase);
        }

        public IPaymentGatewayAdapter Get(string paymentCode)
        {
            var key = Normalize(paymentCode);
            if (!_map.TryGetValue(key, out var adapter))
                throw new NotSupportedException($"Payment gateway '{paymentCode}' is not supported.");

            return adapter;
        }

        public IReadOnlyCollection<string> GetSupportedCodes()
            => _supportedCodes;

        private static string Normalize(string paymentCode)
            => (paymentCode ?? string.Empty).Trim().ToUpperInvariant();
    }
}
