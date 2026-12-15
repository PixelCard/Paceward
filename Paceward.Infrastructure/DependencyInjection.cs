using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using UrbanStep.Application.Abstractions.AI;
using UrbanStep.Application.Abstractions.Logging;
using UrbanStep.Application.Common.User;
using UrbanStep.Application.Interface.Common.UnitOfWork;
using UrbanStep.Application.Interface.Email;
using UrbanStep.Application.Interface.Upload_File;
using UrbanStep.Application.Patterns.Observer.Abstractions;
using UrbanStep.Application.Patterns.Observer.Events;
using UrbanStep.Application.Patterns.Observer.Handlers;
using UrbanStep.Application.Patterns.Orders.Command.Context;
using UrbanStep.Application.Patterns.Orders.Command.Interface;
using UrbanStep.Application.Patterns.Orders.Command.Invoker;
using UrbanStep.Application.Patterns.Orders.Facade;
using UrbanStep.Application.Patterns.Orders.State.Abstractions;
using UrbanStep.Application.Patterns.Orders.State.States;
using UrbanStep.Application.Patterns.Price.Strategy;
using UrbanStep.Application.Patterns.Price.Strategy.Interface;
using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Abstractions;
using UrbanStep.Application.Patterns.ProductVariants.ChainOfResponsibility.Chains;
using UrbanStep.Application.Patterns.ProductVariants.Validation;
using UrbanStep.Application.Payment.Adapter.Class_Adapte.GateWay;
using UrbanStep.Application.Payment.Adapter.Client_Interface;
using UrbanStep.Application.Payment.Adapter.Sevices;
using UrbanStep.Application.Payment.Factory.Creator;
using UrbanStep.Application.Payment.Gateways.Factory;
using UrbanStep.Application.Sercurity.JWT.Enity;
using UrbanStep.Application.Sercurity.JWT.Extensions;
using UrbanStep.Application.Sercurity.JWT.Interface;
using UrbanStep.Application.Sercurity.JWT.Respository;
using UrbanStep.Application.Services.Facebook;
using UrbanStep.Application.Services.Facebook.Interfaces;
using UrbanStep.Application.Usecase.Account_UC;
using UrbanStep.Application.Usecase.Account_UC.Auth;
using UrbanStep.Application.Usecase.Account_UC.Block;
using UrbanStep.Application.Usecase.Account_UC.CRUD;
using UrbanStep.Application.Usecase.Cart_UC;
using UrbanStep.Application.Usecase.Cart_UC.AddToCart_UC;
using UrbanStep.Application.Usecase.Cart_UC.GetCart_UC;
using UrbanStep.Application.Usecase.Cart_UC.RemoveCart_UC;
using UrbanStep.Application.Usecase.Cart_UC.SelectorItemCart_UC;
using UrbanStep.Application.Usecase.Cart_UC.UpdateToCart_UC;
using UrbanStep.Application.Usecase.Category_UC;
using UrbanStep.Application.Usecase.Customer_UC;
using UrbanStep.Application.Usecase.Notification_UC;
using UrbanStep.Application.Usecase.OptionalValue_UC;
using UrbanStep.Application.Usecase.Order_UC;
using UrbanStep.Application.Usecase.OTP_UC;
using UrbanStep.Application.Usecase.Product_UC;
using UrbanStep.Application.Usecase.Question_UC;
using UrbanStep.Application.Usecase.ProductVariant_UC;
using UrbanStep.Application.Usecase.Provider_UC;
using UrbanStep.Application.Usecase.Review_UC;
using UrbanStep.Application.Usecase.Role_UC;
using UrbanStep.Application.Usecase.Statistics_UC;
using UrbanStep.Application.Usecase.VariantImage_UC;
using UrbanStep.Application.Usecase.VariantImage_UC.Querry;
using UrbanStep.Application.Usecase.VariantOptionValue_UC;
using UrbanStep.Application.Usecase.VariantOptionValue_UC.Querry;
using UrbanStep.Application.Usecase.VariantPrice_UC;
using UrbanStep.Application.Usecase.VariantPrice_UC.Querry;
using UrbanStep.Application.Usecase.Voucher_UC;
using UrbanStep.Application.UseCase.Customer_UC;
using UrbanStep.Application.UseCase.Customer_UC.Loyalty;
using UrbanStep.Application.UseCase.Order_UC;
using UrbanStep.Application.UseCaseDTO.EmailDTO;
using UrbanStep.Domain.Entity.EAccount;
using UrbanStep.Domain.Entity.EAccount.Patterns.Factory;
using UrbanStep.Infrastructure.AI;
using UrbanStep.Infrastructure.Logging;
using UrbanStep.Infrastructure.Patterns.Observer;
using UrbanStep.Infrastructure.Patterns.Singleton;
using UrbanStep.Infrastructure.Persistence;
using UrbanStep.Infrastructure.Repositories.CleanUpRefreshToken;
using UrbanStep.Infrastructure.Repositories.Email;
using UrbanStep.Infrastructure.Repositories.UnitOfWork;

namespace UrbanStep.Infrastructure
{
    public static class DependencyInjection
    {
        private static IServiceCollection AddGemini(this IServiceCollection services, IConfiguration config)
        {
            services.Configure<GeminiOptions>(config.GetSection(GeminiOptions.SectionName));
            services.AddHttpClient<IAiService, GeminiAiService>();
            return services;
        }

        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
        {
            services.AddDbContext<AppDbContext>(opt =>
                opt.UseSqlServer(
                    config.GetConnectionString("Default"),
                    sql => sql.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName)
                ));

            services.AddMemoryCache();
            services.AddScoped(typeof(IAppLogger<>), typeof(AppLogger<>));

            services.Configure<JwtOptions>(config.GetSection("Jwt"));
            services.Configure<SmtpOptions>(config.GetSection("Smtp"));
            services.Configure<OtpSettings>(config.GetSection("Otp"));

            services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
            services.AddScoped<IEmailSender, SmtpEmailSender>();
            services.AddScoped<IOtpService, OtpService>();
            services.AddScoped<IPasswordHasher<Account>, PasswordHasher<Account>>();

            services.AddJwtAuth(config);
            services.AddScoped<CleanupRefreshToken>();

            services.AddScoped<IVnPayService, VnPayService>();
            services.AddScoped<IPaymentGatewayAdapter, CodPaymentGatewayAdapter>();
            services.AddScoped<IPaymentGatewayAdapter, VnPayGatewayAdapter>();
            services.AddScoped<IPaymentGatewayFactory, PaymentGatewayFactory>();

            services.AddGemini(config);

            services.AddScoped<IUnitOfWorkApplication, UnitOfWork_Infa>();
            services.AddScoped<ICurrentUser, CurrentUser>();
            services.AddScoped<IAppEventDispatcher, AppEventDispatcher>();
            services.AddSingleton<ICommandHistory, InMemoryCommandHistory>();

            services.AddHttpContextAccessor();
            return services;
        }

        public static IServiceCollection AddApplicationUseCase(this IServiceCollection services)
        {
            services.AddScoped<GetAccountById_UC>();
            services.AddScoped<GetAccountsByRole_UC>();
            services.AddScoped<GetAllAccounts_UC>();
            services.AddScoped<GetAccountManagementDetail_UC>();
            services.AddScoped<CreateLocalAccount_UC>();
            services.AddScoped<UpdateManagedAccount_UC>();
            services.AddScoped<LockAccountUseCase>();
            services.AddScoped<UnlockAccountUseCase>();

            services.AddScoped<GoogleLogin_UC>();
            services.AddScoped<FacebookLogin_UC>();
            services.AddScoped<LocalLogin_UC>();
            services.AddScoped<RegisterLocalAccount_UC>();
            services.AddScoped<ChangePassword_UC>();
            services.AddScoped<SetPassword_UC>();
            services.AddScoped<RequestForgotPassword_UC>();
            services.AddScoped<ResetPassword_UC>();
            services.AddScoped<Refresh_UC>();
            services.AddScoped<Logout_UC>();
            services.AddScoped<IOTP_Verify_UC, OTP_Verify_UC>();

            services.AddHttpClient();
            services.AddScoped<IFacebookAuthService, FacebookAuthService>();
            services.AddSingleton<AccountFactory>();

            services.AddScoped<CreateRole_UC>();
            services.AddScoped<GetAllRoles_UC>();
            services.AddScoped<GetRoleById_UC>();
            services.AddScoped<UpdateRole_UC>();
            services.AddScoped<DeleteRole_UC>();

            services.AddScoped<CustomerLoyaltyPolicy>();
            services.AddScoped<VoucherPolicy>();
            services.AddScoped<GetAllCustomers_UC>();
            services.AddScoped<GetCustomerById_UC>();
            services.AddScoped<GetCustomerByUserId_UC>();
            services.AddScoped<UpdateMyCustomerInfo_UC>();
            services.AddScoped<GetMyLoyaltySummary_UC>();
            services.AddScoped<BackfillCustomerLoyalty_UC>();
            services.AddScoped<GetVoucherCampaigns_UC>();
            services.AddScoped<CreateVoucherCampaign_UC>();
            services.AddScoped<UpdateVoucherCampaign_UC>();
            services.AddScoped<GetRedeemableVoucherCampaigns_UC>();
            services.AddScoped<RedeemVoucher_UC>();
            services.AddScoped<GetMyCustomerVouchers_UC>();
            services.AddScoped<ProductReviewPolicy>();
            services.AddScoped<CreateProductReview_UC>();
            services.AddScoped<GetProductReviews_UC>();
            services.AddScoped<GetMyOrderReviewStatus_UC>();

            services.AddScoped<CreateProduct_UC>();
            services.AddScoped<GetAllProducts_UC>();
            services.AddScoped<GetProductById_UC>();
            services.AddScoped<UpdateProduct_UC>();
            services.AddScoped<DeleteProduct_UC>();
            services.AddScoped<PermanentDeleteProduct_UC>();

            services.AddScoped<CreateProvider_UC>();
            services.AddScoped<GetAllProviders_UC>();
            services.AddScoped<GetProviderById_UC>();
            services.AddScoped<UpdateProvider_UC>();
            services.AddScoped<DeleteProvider_UC>();

            services.AddScoped<CreateCategory_UC>();
            services.AddScoped<GetCategoryById_UC>();
            services.AddScoped<GetAllCategories_UC>();
            services.AddScoped<DeleteCategory_UC>();
            services.AddScoped<GetPagedCategories_UC>();
            services.AddScoped<UpdateCategory_UC>();

            services.AddScoped<ICreateProductVariantValidationChain, CreateProductVariantValidationChain>();
            services.AddScoped<IUpdateProductVariantValidationChain, UpdateProductVariantValidationChain>();
            services.AddScoped<ICreateProductVariantValidator, CreateProductVariantValidator>();
            services.AddScoped<IUpdateProductVariantValidator, UpdateProductVariantValidator>();
            services.AddScoped<CreateProductVariant_UC>();
            services.AddScoped<GetAllProductVariants_UC>();
            services.AddScoped<GetByIdProductVariant_UC>();
            services.AddScoped<UpdateProductVariant_UC>();
            services.AddScoped<DeleteProductVariant_UC>();

            services.AddScoped<CreateVariantImage_UC>();
            services.AddScoped<CreateSharedVariantImage_UC>();
            services.AddScoped<GetVariantImageById_UC>();
            services.AddScoped<GetVariantImagesByVariantId_UC>();
            services.AddScoped<GetSharedVariantImagesByOptionValue_UC>();
            services.AddScoped<UpdateVariantImage_UC>();
            services.AddScoped<DeleteVariantImage_UC>();
            services.AddScoped<DeleteSharedVariantImage_UC>();
            services.AddScoped<IFileStorage, LocalFileStorage>();

            services.AddScoped<CreateVariantPrice_UC>();
            services.AddScoped<DeleteVariantPriceById_UC>();
            services.AddScoped<GetPriceByVariantId_UC>();
            services.AddScoped<GetVariantPriceById_UC>();
            services.AddScoped<UpdateVariantPrice_UC>();
            services.AddScoped<GetAllPriceByVariantId_UC>();
            services.AddScoped<IPriceStrategySelector, DefaultPriceStrategySelector>();

            services.AddScoped<CreateOptionalValue_UC>();
            services.AddScoped<GetOptionalValueById_UC>();
            services.AddScoped<GetAllOptionalValues_UC>();
            services.AddScoped<GetOptionalValuesByOptionTypeId_UC>();
            services.AddScoped<UpdateOptionalValue_UC>();
            services.AddScoped<DeleteOptionalValue_UC>();

            services.AddScoped<CreateVariantOptionValue_UC>();
            services.AddScoped<GetVariantOptionValueByCompositeKey_UC>();
            services.AddScoped<GetVariantOptionValuesByVariantId_UC>();
            services.AddScoped<UpdateVariantOptionValueById_UC>();
            services.AddScoped<DeleteVariantOptionValueById_UC>();
            services.AddScoped<DeleteVariantOptionValueByKey_UC>();

            services.AddScoped<CheckoutCodUc>();
            services.AddScoped<GetOrderDetailsUc>();
            services.AddScoped<TrackPublicOrderUc>();
            services.AddScoped<UpdateOrderStatus_UC>();
            services.AddScoped<CancelOrderUC>();
            services.AddScoped<GetOrdersUc>();
            services.AddScoped<GetMyOrdersUc>();
            services.AddScoped<GetMyOrderDetailsUc>();
            services.AddScoped<IOrderCommandContext, OrderCommandContext>();
            services.AddScoped<OrderCommandInvoker>();
            services.AddScoped<IAdminOrderFacade, AdminOrderFacade>();
            services.AddScoped<GetRevenueStatisticsUc>();
            services.AddScoped<CreateProductQuestion_UC>();
            services.AddScoped<GetProductQuestions_UC>();
            services.AddScoped<GetAdminProductQuestions_UC>();
            services.AddScoped<AnswerProductQuestion_UC>();

            services.AddScoped<CreateProductSubscription_UC>();
            services.AddScoped<GetMyProductSubscriptions_UC>();
            services.AddScoped<UnsubscribeProduct_UC>();
            services.AddScoped<GetMyNotifications_UC>();
            services.AddScoped<MarkNotificationAsRead_UC>();

            services.AddScoped<IAppEventHandler<OrderStatusChangedEvent>, OrderStatusChangedNotificationHandler>();
            services.AddScoped<IAppEventHandler<ProductRestockedEvent>, ProductRestockedNotificationHandler>();

            services.AddSingleton<IOrderState, ConfirmingState>();
            services.AddSingleton<IOrderState, PackingState>();
            services.AddSingleton<IOrderState, DeliveringState>();
            services.AddSingleton<IOrderState, DeliveredState>();
            services.AddSingleton<IOrderState, CancelledState>();
            services.AddSingleton<IOrderState, FailedDeliveryState>();

            services.AddScoped<ICartTotalsService, CartTotalsService>();
            services.AddScoped<AddToCart_UC>();
            services.AddScoped<UpdateCartItemQuantityUC>();
            services.AddScoped<RemoveCartItemUC>();
            services.AddScoped<ToggleCartItemSelectedUC>();
            services.AddScoped<GetCart_UC>();

            return services;
        }
    }
}
/* Migration notes:
 * dotnet ef migrations add <Name> -p Paceward.Infrastructure -s Paceward -o Persistence\Migrations
 * dotnet ef database update -p Paceward.Infrastructure -s Paceward
 * dotnet ef migrations remove -p Paceward.Infrastructure -s Paceward
 */
