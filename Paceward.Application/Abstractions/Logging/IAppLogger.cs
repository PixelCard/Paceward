namespace UrbanStep.Application.Abstractions.Logging
{
   
    public interface IAppLogger<T>
    {
        void LogInformation(string messageTemplate, params object?[] args);
        void LogWarning(Exception? ex, string messageTemplate, params object?[] args);
        void LogError(Exception ex, string messageTemplate, params object?[] args);
        IDisposable BeginScope(IDictionary<string, object?> scopeData);
    }
}
/*
    * GHI CHU REFACTOR LOGGING (CLEAN ARCHITECTURE)
    *
    * 1) Muc tieu thay doi
    * - Tach Application khoi phu thuoc truc tiep vao framework logging
    *   (Microsoft.Extensions.Logging).
    * - Dam bao huong phu thuoc dung theo Clean Architecture:
    *   Application chi biet contract, Infrastructure lo phan implement.
    *
    * 2) TrÆ°á»›c khi thay doi
    * - Nhieu use case chua co logging hoac log khong dong nhat.
    * - Controller bat loi bang try/catch lap lai o nhieu noi.
    *
    * 3) Sau khi thay doi
    * - Application dung IAppLogger<T> de ghi log co cau truc:
    *   + LogInformation: bat dau/ket thuc luong xu ly.
    *   + LogWarning: loi nghiep vu du kien (validation, conflict, not found...).
    *   + LogError: loi bat ngo he thong.
    *   + BeginScope: gan metadata (module, useCase, business id...) cho moi luong.
    * - Infrastructure cung cap adapter AppLogger<T> -> ILogger<T>.
    * - API bo sung middleware toan cuc de:
    *   + map exception sang ProblemDetails thong nhat,
    *   + quan ly correlation id (X-Correlation-Id),
    *   + giam try/catch trung lap o controller.
    *
    * 4) Pham vi use case da cap nhat sang IAppLogger<T>
    * - Module Auth:
    *   + GoogleLogin_UC
    *   + FacebookLogin_UC
    *   + Logout_UC
    * - Module Product:
    *   + CreateProduct_UC
    *   + UpdateProduct_UC
    *   + DeleteProduct_UC
    *   + PermanentDeleteProduct_UC
    * - Module Order:
    *   + GetOrderDetailsUc
    *   + UpdateOrderStatus_UC
    *   + CancelOrderUC
    *   + GetOrdersUc
    *
    * 5) Quy uoc bao mat log
    * - Khong log token, refresh token, cookie va du lieu nhay cam dang raw.
    */
