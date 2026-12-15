using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.CancelOrder
{
    public class CancelOrderRequestDTO
    {
        public int OrderID { get; set; }
        public string Reason { get; set; } = default!;
    }
}

