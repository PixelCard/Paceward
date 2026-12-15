using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.UseCaseDTO.EmailDTO
{
    public sealed record EmailMessage(
        string To,
        string Subject,
        string Body,
        bool IsHtml = true,
        string? From = null
    );
}
