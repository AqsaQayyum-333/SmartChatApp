namespace SmartChatApp.Models
{
    public class Message
    {
        public int Id { get; set; }
        public string Content { get; set; }
        public DateTime Timestamp { get; set; }

        // Who sent it?
        public string SenderName { get; set; }

        // Who is it for? (NEW)
        public string ReceiverName { get; set; }
    }
}