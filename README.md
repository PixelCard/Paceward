# Paceward

Website bán giày trực tuyến từ đồ án nhóm tại HUFLIT. Ứng dụng có giỏ hàng, đặt hàng COD, thanh toán VNPay, đánh giá sản phẩm và đổi điểm lấy voucher.

| Thư mục | Nội dung |
| --- | --- |
| `Paceward-Client` | Giao diện React và Vite |
| `Paceward` | API ASP.NET Core 8 |
| `Paceward.Application` | Các nghiệp vụ của ứng dụng |
| `Paceward.Domain` | Mô hình nghiệp vụ |
| `Paceward.Infrastructure` | SQL Server, Entity Framework Core và tích hợp hạ tầng |

## Chạy cục bộ

Mở `Paceward.sln` để làm việc với backend. Cấu hình kết nối SQL Server và các tích hợp qua biến môi trường hoặc .NET User Secrets.

```sh
dotnet run --project Paceward/Paceward.csproj
```

Chạy frontend trong cửa sổ terminal riêng. Trỏ URL API trong cấu hình Vite đến backend cục bộ.

```sh
cd Paceward-Client
npm ci
npm run dev
```
