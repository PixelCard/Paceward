namespace UrbanStep.Application.Common.Excecption
{
    public class ValidationException : Exception
    {
        public ValidationException(string message) : base(message)
        {
        }
    }
}
