using UrbanStep.Application.Payment.VNPAY.Entity;
using Microsoft.AspNetCore.Http;

namespace UrbanStep.Application.Payment.Adapter.Sevices
{
    public interface IVnPayService
    {
        string CreatePaymentUrl(PaymentInformation model, HttpContext context);
        PaymentVNPAY_Response PaymentExecute(IQueryCollection collections);
    }
}
