using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.PaymentDTO
{
    public sealed class PaymentInitBody
    {
        public string PaymentCode { get; set; } = string.Empty;
        public string TxnRef { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public int? OrderId { get; set; }
        public string? OrderDescription { get; set; }
        public string? OrderType { get; set; }
    }
}
