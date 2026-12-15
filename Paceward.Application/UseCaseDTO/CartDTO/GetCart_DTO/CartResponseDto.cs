using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.CartDTO.GetCart_DTO
{
    public class CartResponseDto
    {
        public int CartId { get; set; }
        public decimal Subtotal { get; set; }
        public decimal DiscountTotal { get; set; }
        public decimal ShippingFee { get; set; }
        public decimal GrandTotal { get; set; }
        public List<CartItemResponseDto> Items { get; set; } = new();
    }
}
