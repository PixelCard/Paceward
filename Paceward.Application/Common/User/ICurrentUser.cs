using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace UrbanStep.Application.Common.User
{
    public interface ICurrentUser
    {
        int UserId { get; }
    }
}
