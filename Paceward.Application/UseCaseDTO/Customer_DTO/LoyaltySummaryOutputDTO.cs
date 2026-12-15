namespace UrbanStep.Application.UseCaseDTO.Customer_DTO
{
    public sealed record LoyaltySummaryOutputDTO(
        int MemberPoint,
        int AvailablePoint,
        string Rank,
        string? NextRank,
        int PointsToNextRank,
        decimal ProgressPercent
    );
}
