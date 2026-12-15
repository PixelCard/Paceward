using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.UpdateOrder
{
    public class UpdateOrderStatusRequestDTO
    {
        public int OrderID { get; set; }
        public OrderStatus NewStatus { get; set; }
        public string? Note { get; set; }
    }
}

