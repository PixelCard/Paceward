using Microsoft.AspNetCore.Http;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using UrbanStep.Application.Payment.VNPAY.Entity;

namespace UrbanStep.Application.Payment.VNPAY.Libary
{
    public class VnPayLibrary
    {
        private readonly SortedList<string, string> _requestData = new(new VnPayCompare());
        private readonly SortedList<string, string> _responseData = new(new VnPayCompare());

        public PaymentVNPAY_Response GetFullResponseData(IQueryCollection collection, string hashSecret)
        {
            var vnPay = new VnPayLibrary();
            foreach (var item in collection)
            {
                if (!string.IsNullOrWhiteSpace(item.Key) && item.Key.StartsWith("vnp_", StringComparison.Ordinal))
                {
                    vnPay.AddResponseData(item.Key, item.Value.ToString());
                }
            }

            var txnRef = vnPay.GetResponseData("vnp_TxnRef");
            var transactionNo = vnPay.GetResponseData("vnp_TransactionNo");
            var responseCode = vnPay.GetResponseData("vnp_ResponseCode");
            var orderInfo = vnPay.GetResponseData("vnp_OrderInfo");
            var secureHash = collection.TryGetValue("vnp_SecureHash", out var secureHashValue)
                ? secureHashValue.ToString()
                : string.Empty;

            var signatureValid = vnPay.ValidateSignature(secureHash, hashSecret);
            var paymentSuccessful = signatureValid && string.Equals(responseCode, "00", StringComparison.OrdinalIgnoreCase);

            return new PaymentVNPAY_Response
            {
                Success = paymentSuccessful,
                PaymentMethod = "VNPAY",
                OrderDescription = orderInfo,
                OrderId = txnRef,
                PaymentId = transactionNo,
                TransactionId = transactionNo,
                Token = secureHash,
                VnPayResponseCode = responseCode
            };
        }

        public string GetIpAddress(HttpContext context)
        {
            if (context.Request.Headers.TryGetValue("X-Forwarded-For", out var forwardedFor))
            {
                var value = forwardedFor.ToString().Split(',').FirstOrDefault()?.Trim();
                if (!string.IsNullOrWhiteSpace(value))
                    return value;
            }

            try
            {
                var remoteIpAddress = context.Connection.RemoteIpAddress;
                if (remoteIpAddress is null)
                    return "127.0.0.1";

                if (remoteIpAddress.AddressFamily == AddressFamily.InterNetworkV6)
                {
                    remoteIpAddress = Dns.GetHostEntry(remoteIpAddress).AddressList
                        .FirstOrDefault(x => x.AddressFamily == AddressFamily.InterNetwork)
                        ?? remoteIpAddress;
                }

                return remoteIpAddress.ToString();
            }
            catch
            {
                return "127.0.0.1";
            }
        }

        public void AddRequestData(string key, string value)
        {
            if (!string.IsNullOrWhiteSpace(key) && !string.IsNullOrWhiteSpace(value))
            {
                _requestData[key] = value;
            }
        }

        public void AddResponseData(string key, string? value)
        {
            if (!string.IsNullOrWhiteSpace(key) && !string.IsNullOrWhiteSpace(value))
            {
                _responseData[key] = value;
            }
        }

        public string GetResponseData(string key)
            => _responseData.TryGetValue(key, out var retValue) ? retValue : string.Empty;

        public string CreateRequestUrl(string baseUrl, string vnpHashSecret)
        {
            var pairs = _requestData
                .Where(kv => !string.IsNullOrEmpty(kv.Value))
                .Select(kv => $"{WebUtility.UrlEncode(kv.Key)}={WebUtility.UrlEncode(kv.Value)}")
                .ToList();

            var signData = string.Join("&", pairs);
            var vnpSecureHash = HmacSha512(vnpHashSecret, signData);

            return $"{baseUrl}?{signData}&vnp_SecureHash={vnpSecureHash}";
        }

        public bool ValidateSignature(string? inputHash, string secretKey)
        {
            if (string.IsNullOrWhiteSpace(inputHash))
                return false;

            var rspRaw = BuildResponseDataForHash();
            var myChecksum = HmacSha512(secretKey, rspRaw);
            return myChecksum.Equals(inputHash, StringComparison.OrdinalIgnoreCase);
        }

        private static string HmacSha512(string key, string inputData)
        {
            var hash = new StringBuilder();
            var keyBytes = Encoding.UTF8.GetBytes(key);
            var inputBytes = Encoding.UTF8.GetBytes(inputData);
            using var hmac = new HMACSHA512(keyBytes);
            var hashValue = hmac.ComputeHash(inputBytes);
            foreach (var theByte in hashValue)
            {
                hash.Append(theByte.ToString("x2"));
            }

            return hash.ToString();
        }

        private string BuildResponseDataForHash()
        {
            var pairs = _responseData
                .Where(kv => !string.IsNullOrEmpty(kv.Value))
                .Where(kv => !string.Equals(kv.Key, "vnp_SecureHash", StringComparison.OrdinalIgnoreCase))
                .Where(kv => !string.Equals(kv.Key, "vnp_SecureHashType", StringComparison.OrdinalIgnoreCase))
                .Select(kv => $"{WebUtility.UrlEncode(kv.Key)}={WebUtility.UrlEncode(kv.Value)}");

            return string.Join("&", pairs);
        }
    }
}
