using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using UrbanStep.Application.UseCaseDTO.OrderDTO;
using UrbanStep.Domain.Entity.E_Order;

namespace UrbanStep.Application.UseCaseDTO.OrderDetailsDTO
{
    public class OrderDetailsInputDTO
    {
        public long? ProductID { get; set; }
        public int ProductVariantID { get; set; }
        public int OptionalValueID { get; set; }
        public int Quantity { get; set; }

        public decimal UnitPrice { get; set; }
        public decimal Discount { get; set; }
        public decimal TotalPrice { get; set; }

        public string SKU { get; set; } = default!;
        public string Name { get; set; } = default!;
        public string OptionSummary { get; set; } = default!;
        public string ImageUrl { get; set; } = default!;
    }
}

