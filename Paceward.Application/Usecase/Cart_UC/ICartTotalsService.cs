namespace UrbanStep.Application.Usecase.Cart_UC
{
    public interface ICartTotalsService
    {
        Task RecalculateAsync(int cartId, CancellationToken ct = default);
    }
}
