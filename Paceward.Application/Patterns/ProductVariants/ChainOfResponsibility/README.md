# Chain Of Responsibility Cho ProductVariant

## Mục tiêu
- Giữ luồng kiểm tra dữ liệu rõ ràng nhưng gọn file.
- Dùng 2 class chain chính: 1 cho Create, 1 cho Update.

## Luồng Create (theo thứ tự chạy)
1. Kiểm tra dữ liệu bắt buộc.
2. Chuẩn hóa SKU/VariantName.
3. Xác nhận Product cha tồn tại.
4. Đảm bảo SKU không trùng trong cùng Product.

## Luồng Update (theo thứ tự chạy)
1. Kiểm tra input update.
2. Chuẩn hóa dữ liệu.
3. Nạp variant cần sửa vào context.
4. Xác nhận Product đích tồn tại.
5. Chặn trùng SKU với variant khác.

## Vì sao dùng Chain
- UseCase chỉ gọi 1 điểm vào (`_validator.ValidateAsync`).
- Quy tắc chạy theo thứ tự rõ ràng, dễ đọc và dễ debug.
- Khi cần mở rộng có thể thêm bước mới trong chain mà không động vào UseCase.

## SOLID
- SRP: mỗi chain chịu trách nhiệm validate đúng 1 luồng (Create hoặc Update).
- OCP: mở rộng bằng cách thêm bước kiểm tra trong chain.
- DIP: validator phụ thuộc abstraction chain (`ICreate...Chain`, `IUpdate...Chain`).
