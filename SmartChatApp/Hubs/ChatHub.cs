using Microsoft.AspNetCore.SignalR;
using Microsoft.AspNetCore.Authorization;
using SmartChatApp.Data;
using SmartChatApp.Models;

namespace SmartChatApp.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly AppDbContext _context;

        public ChatHub(AppDbContext context)
        {
            _context = context;
        }

        public async Task SendPrivateMessage(string receiverName, string message)
        {
            var senderName = Context.User.Identity.Name;

            // DEBUG 1: Check if Sender is recognized
            if (string.IsNullOrEmpty(senderName))
            {
                Console.WriteLine("ERROR: Sender Name is NULL. Authentication failed.");
                throw new HubException("You are not logged in properly.");
            }

            try
            {
                var msg = new Message
                {
                    SenderName = senderName,
                    ReceiverName = receiverName,
                    Content = message,
                    Timestamp = DateTime.Now
                };

                // DEBUG 2: Attempt Save
                _context.Messages.Add(msg);
                await _context.SaveChangesAsync();

                Console.WriteLine($"SUCCESS: Message saved to DB! ID: {msg.Id}");

                // Send to clients
                await Clients.All.SendAsync("ReceiveMessage", senderName, message, DateTime.Now.ToString("HH:mm"));
            }
            catch (Exception ex)
            {
                // DEBUG 3: PRINT THE REAL DATABASE ERROR
                Console.WriteLine("DATABASE SAVE FAILED: " + ex.Message);
                if (ex.InnerException != null)
                {
                    Console.WriteLine("INNER ERROR: " + ex.InnerException.Message);
                }
                throw; // Throw so the client knows it failed
            }
        }
    }
}