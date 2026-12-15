using UrbanStep.Application.Payment.Adapter.Client_Interface;

namespace UrbanStep.Application.Payment.Factory.Creator
{
    public interface IPaymentGatewayFactory
    {
        IPaymentGatewayAdapter Get(string paymentCode);
        IReadOnlyCollection<string> GetSupportedCodes();
    }
}
