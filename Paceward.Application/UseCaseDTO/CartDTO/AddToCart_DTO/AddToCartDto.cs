using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.CartDTO.AddToCart_DTO
{
    public record AddToCartDto(int ProductVariantId, int Quantity, int? OptionalValueId = null);
}
