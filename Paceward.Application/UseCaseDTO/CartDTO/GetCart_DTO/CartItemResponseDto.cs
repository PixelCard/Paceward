using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.CartDTO.GetCart_DTO
{
    public class CartItemResponseDto
    {
        public int Id { get; set; } // ID của CartItem
        public int? ProductVariantId { get; set; }
        public int? OptionalValueId { get; set; }
        public string Name { get; set; }
        public string OptionSummary { get; set; }
        public string ImageUrl { get; set; }
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public int AvailableStock { get; set; }
        public bool IsSelected { get; set; }
    }
}
