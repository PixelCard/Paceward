using System;

namespace UrbanStep.Application.Usecase.VariantPrice_UC.Validate
{
    public static class VariantPriceValidator
    {
        public static void Validate(decimal price, decimal discountPrice, DateTime? from, DateTime? to)
        {
            var now = DateTime.UtcNow;

            if (price < 0)
                throw new ArgumentException("Giá gốc (Price) không được nhỏ hơn 0.");

            if (discountPrice < 0) 
                throw new ArgumentException("Giá giảm (Discount) không được nhỏ hơn 0.");

            if (discountPrice > price)
                throw new ArgumentException($"Giá giảm ({discountPrice:N0}) không được lớn hơn giá gốc ({price:N0}).");

            if (from.HasValue)
            {
                // Chặn tạo ngày bắt đầu trong quá khứ (Cho phép sai số 5 phút)
                if (from.Value < now.AddMinutes(-5))
                    throw new ArgumentException($"Ngày bắt đầu không được ở quá khứ ({from:dd/MM/yyyy HH:mm}).");

                if (to.HasValue)
                {
                    // Ngày bắt đầu phải nhỏ hơn ngày kết thúc
                    if (from.Value >= to.Value)
                        throw new ArgumentException("Ngày bắt đầu phải nhỏ hơn ngày kết thúc.");

                    //Kiểm tra ngày kết thúc so với hiện tại
                    if (to.Value < now)
                        throw new ArgumentException("Ngày kết thúc không được ở quá khứ.");
                }
            }
        }
    }
}