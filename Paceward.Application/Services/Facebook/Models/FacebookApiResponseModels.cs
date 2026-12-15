namespace UrbanStep.Application.Services.Facebook.Models
{
    public class FacebookUserObj
    {
        public string id { get; set; }
        public string first_name { get; set; }
        public string last_name { get; set; }
        public string email { get; set; }
        public Picture picture { get; set; }
    }

    // Class phụ cho Picture
    public class Picture
    {
        public PictureData data { get; set; }
    }

    // Class phụ cho Data của Picture
    public class PictureData
    {
        public string url { get; set; }
    }
}
