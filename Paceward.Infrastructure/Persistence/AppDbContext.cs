using Microsoft.EntityFrameworkCore;
using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.ECart;
using UrbanStep.Domain.Entity.ECategory;
using UrbanStep.Domain.Entity.ECustomer;
using UrbanStep.Domain.Entity.EOTP;
using UrbanStep.Domain.Entity.EOptional;
using UrbanStep.Domain.Entity.ENotification;
using UrbanStep.Domain.Entity.EProduct;
using UrbanStep.Domain.Entity.EProvider;
using UrbanStep.Domain.Entity.EQuestion;
using UrbanStep.Domain.Entity.EReview;
using UrbanStep.Domain.Entity.EVariant;
using UrbanStep.Domain.Entity.EVoucher;
using UrbanStep.Domain.Entity.Token;

namespace UrbanStep.Infrastructure.Persistence
{
    public class AppDbContext : DbContext
    {
        public DbSet<Account> Accounts { get; set; }
        public DbSet<AccountLogin> AccountLogins { get; set; }
        public DbSet<AccountBlock> AccountBlocks { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Customer> Customers { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductQuestionThread> ProductQuestionThreads { get; set; }
        public DbSet<ProductQuestionMessage> ProductQuestionMessages { get; set; }
        public DbSet<ProductReview> ProductReviews { get; set; }
        public DbSet<Provider> Providers { get; set; }
        public DbSet<Cart> Carts { get; set; }
        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderDetail> OrderDetails { get; set; }
        public DbSet<VoucherCampaign> VoucherCampaigns { get; set; }
        public DbSet<CustomerVoucher> CustomerVouchers { get; set; }
        public DbSet<PointTransaction> PointTransactions { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<ProductSubscription> ProductSubscriptions { get; set; }
        public DbSet<ProductVariant> productVariants => Set<ProductVariant>();
        public DbSet<ProductOverview> productOverviews => Set<ProductOverview>();
        public DbSet<OptionalValue> optionalValues => Set<OptionalValue>();
        public DbSet<VariantImage> variantImages => Set<VariantImage>();
        public DbSet<VariantOptionValue> variantOptionValues => Set<VariantOptionValue>();
        public DbSet<VariantPrice> variantPrices => Set<VariantPrice>();
        public DbSet<Accessories> accessories => Set<Accessories>();

        public DbSet<RefreshToken> refreshTokens => Set<RefreshToken>();
        public DbSet<OtpToken> OtpTokens => Set<OtpToken>();

        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        protected override void OnModelCreating(ModelBuilder b)
        {
            // Tự áp dụng tất cả Fluent API trong thư mục Persistence/Configuration
            b.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        }
    }
}
