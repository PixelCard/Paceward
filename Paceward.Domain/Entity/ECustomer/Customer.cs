using UrbanStep.Domain.Entity.E_Order;
using UrbanStep.Domain.Entity.EAccount;

namespace UrbanStep.Domain.Entity.ECustomer
{
    public enum CustomerRank
    {
        Standard = 0,
        Silver = 1,
        Gold = 2,
        Diamond = 3
    }
    public class Customer
    {
        public int CustomerID { get; set; }
        public string? IMG { get; set; }
        public string Name { get; set; }
        public string? Description { get; set; }

        public string? sdt { get; set; }

        public string address { get; set; }
        public string? AddressLine2 { get; set; }

        public DateTime Date { get; set; } //ngày sinh


        // FK duy nhất trỏ sang Account (ràng buộc 1-1)
        public int IDAccount { get; set; }
        public Account Account { get; set; } = default!;

        public CustomerRank Rank { get; set; } = CustomerRank.Standard;
        public int MemberPoint { get; set; } = 0;
        public int AvailablePoint { get; set; } = 0;

        //1 customer có N order : 1-N
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public static Customer create(string? img, string name, string? description, string address, string? sdt, DateTime date, int idAccount, string? addressLine2 = null)
            => new Customer
            {
                IMG = img,
                Name = name,
                address = address,
                AddressLine2 = addressLine2,
                sdt = sdt,
                Description = description,
                Date = date,
                IDAccount = idAccount
                
            };
    }
}
