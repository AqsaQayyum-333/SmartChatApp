using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartChatApp.Data;

namespace SmartChatApp.Controllers
{
    [Authorize]
    public class HomeController : Controller
    {
        private readonly AppDbContext _context;

        public HomeController(AppDbContext context)
        {
            _context = context;
        }

        public IActionResult Index()
        {
            // 1. Get current logged-in user
            var currentUserName = User.Identity.Name;

            // 2. Get all other users (excluding myself) to show in the sidebar
            var users = _context.Users
                .Where(u => u.Username != currentUserName)
                .ToList();

            return View(users);
        }

        // 3. New Endpoint: Get conversation with a specific person
        [HttpGet]
        public async Task<IActionResult> GetChatHistory(string otherUser)
        {
            var currentUser = User.Identity.Name;

            var messages = await _context.Messages
                .Where(m => (m.SenderName == currentUser && m.ReceiverName == otherUser) ||
                            (m.SenderName == otherUser && m.ReceiverName == currentUser))
                .OrderBy(m => m.Timestamp)
                .ToListAsync();

            return Json(messages);
        }

        [HttpPost]
        public async Task<IActionResult> DeleteConversation(string otherUser)
        {
            var currentUser = User.Identity.Name;

            // Find all messages between Me and OtherUser
            var messagesToDelete = _context.Messages.Where(m =>
                (m.SenderName == currentUser && m.ReceiverName == otherUser) ||
                (m.SenderName == otherUser && m.ReceiverName == currentUser)
            ).ToList();

            if (messagesToDelete.Any())
            {
                _context.Messages.RemoveRange(messagesToDelete);
                await _context.SaveChangesAsync();
            }

            return Ok();
        }
    }
}