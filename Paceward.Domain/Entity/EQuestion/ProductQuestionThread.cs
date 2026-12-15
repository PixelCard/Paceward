using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EProduct;

namespace UrbanStep.Domain.Entity.EQuestion
{
    public class ProductQuestionThread
    {
        public long ProductQuestionThreadId { get; set; }
        public long ProductId { get; set; }
        public int CustomerId { get; set; }
        public DateTime CreatedAtUtc { get; set; }
        public DateTime LastMessageAtUtc { get; set; }
        public bool Status { get; set; } = true;

        public Product? Product { get; set; }
        public Customer? Customer { get; set; }
        public ICollection<ProductQuestionMessage> Messages { get; set; } = new List<ProductQuestionMessage>();
    }
}
