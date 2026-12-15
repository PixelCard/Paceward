using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.UpdateStatusOrderBody
{
    public sealed class UpdateOrderStatusBodyDTO
    {
        public OrderStatus NewStatus { get; set; }
        public string? Note { get; set; }
    }
}

