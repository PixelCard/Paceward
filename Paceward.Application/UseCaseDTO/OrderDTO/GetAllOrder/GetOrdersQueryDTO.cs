using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.GetAllOrder
{
    public class GetOrdersQueryDTO
    {
        public int Page { get; set; } = 1;       // 1-based
        public int PageSize { get; set; } = 20;  // default

        public OrderStatus? OrderStatus { get; set; }
        public bool? Status { get; set; } // true/false/all
        public int? CustomerId { get; set; }

        public DateTime? From { get; set; }
        public DateTime? To { get; set; }
    }
}

