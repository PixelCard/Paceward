using System.ComponentModel.DataAnnotations;

namespace UrbanStep.Application.UseCaseDTO.OrderDTO.Commands
{
    public sealed class AddOrderItemCommandBodyDTO
    {
        public long? ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int ProductVariantId { get; set; }

        [Range(0, int.MaxValue)]
        public int OptionalValueId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal UnitPrice { get; set; }

        [Range(typeof(decimal), "0", "79228162514264337593543950335")]
        public decimal Discount { get; set; }

        [Required]
        [MaxLength(100)]
        public string SKU { get; set; } = string.Empty;

        [Required]
        [MaxLength(255)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(255)]
        public string? OptionSummary { get; set; }

        [MaxLength(500)]
        public string? ImageUrl { get; set; }
    }
}

